import { useNavigation, useRoute } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, Platform, Pressable, View } from "react-native";

import { AlternadorTema, Entrada } from "../../components/efeitos";
import FormEndereco from "../../components/endereco/FormEndereco";
import CabecalhoPerfil from "../../components/perfil/CabecalhoPerfil";
import RecorteFoto from "../../components/perfil/RecorteFoto";
import { Button, Cartao, FormMessage, Icon, LabeledInput, Secao, Tela, Texto } from "../../components/ui";
import AjudaCartao from "../../components/ui/AjudaCartao";
import { useAuth } from "../../context/AuthContext";
import { useFavoritos } from "../../context/FavoritosContext";
import { useTema } from "../../context/TemaContext";
import { useValor } from "../../hooks/useAnimacao";
import { useCarregar } from "../../hooks/useCarregar";
import { useLayout } from "../../hooks/useLayout";
import { cadastrarEndereco, excluirEndereco, listarEnderecos } from "../../services/enderecoService";
import { escolherImagem, recortarFoto } from "../../services/fotoService";
import {
  alterarSenha,
  atualizarFoto,
  atualizarPerfil,
  buscarPerfil,
  desativarConta,
  removerFoto,
} from "../../services/perfilService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { onlyDigits } from "../../utils/masks";
import { ENDERECO_VAZIO, enderecoParaApi, validarEndereco, validarNovaSenha } from "../../utils/validators";

const SENHA_VAZIA = { senhaAtual: "", novaSenha: "", confirmarSenha: "" };

function perguntarOrigem(temFoto) {
  if (Platform.OS === "web") return Promise.resolve("galeria");
  return new Promise((resolve) =>
    Alert.alert("Foto de perfil", "Ela aparece no seu perfil para identificar você.", [
      { text: "Tirar foto", onPress: () => resolve("camera") },
      { text: "Escolher da galeria", onPress: () => resolve("galeria") },
      ...(temFoto ? [{ text: "Remover foto", style: "destructive", onPress: () => resolve("remover") }] : []),
      { text: "Cancelar", style: "cancel", onPress: () => resolve(null) },
    ]),
  );
}

function Atalho({ icone, titulo, detalhe, onPress, largura }) {
  return (
    <Cartao onPress={onPress} style={[styles.atalho, { width: largura }]} accessibilityLabel={titulo}>
      <View style={styles.atalhoIcone}>
        <Icon name={icone} size={20} color={colors.primary} />
      </View>
      <Texto variante="pequenoForte" numberOfLines={1}>
        {titulo}
      </Texto>
      <Texto variante="legenda" cor={colors.textMuted} numberOfLines={1}>
        {detalhe}
      </Texto>
    </Cartao>
  );
}

export default function PerfilScreen() {
  const navigation = useNavigation();
  const { userId, user, signOut, isAdmin } = useAuth();
  const { favoritos } = useFavoritos();
  const { larguraCartao, margem } = useLayout();

  const perfil = useCarregar(() => buscarPerfil(userId), [userId]);
  const enderecos = useCarregar(() => listarEnderecos(userId), [userId]);

  // Dados pessoais: preenchidos pelo servidor, mas nunca por cima do que a pessoa já digitou.
  const { escuro } = useTema();
  const rolagem = useValor(0);
  const [recorte, setRecorte] = useState(null);
  const [dados, setDados] = useState({ nome: "", telefone: "" });
  const editou = useRef(false);
  const [salvando, setSalvando] = useState(false);
  const [msgDados, setMsgDados] = useState(null);

  const [novoEndereco, setNovoEndereco] = useState(null);
  const [salvandoEndereco, setSalvandoEndereco] = useState(false);

  // "Entregar em" da Início abre o Perfil já nos endereços: navigate("Perfil", { secao, pedidoEm }).
  // pedidoEm muda a cada toque, para rolar de novo mesmo se o Perfil já estiver aberto.
  const { params } = useRoute();
  const refRolagem = useRef(null);
  const [posicoes, setPosicoes] = useState({ bloco: null, enderecos: null });
  const pedidoAtendido = useRef(null);
  const pedidoEnderecos = params?.secao === "enderecos" ? params.pedidoEm : null;

  // Sem endereço cadastrado, o formulário já abre (ajuste durante a renderização, sem efeito extra).
  const [pedidoDoFormulario, setPedidoDoFormulario] = useState(null);
  if (pedidoEnderecos && pedidoDoFormulario !== pedidoEnderecos && enderecos.dados?.length === 0) {
    setPedidoDoFormulario(pedidoEnderecos);
    setNovoEndereco((atual) => atual ?? ENDERECO_VAZIO);
  }

  useEffect(() => {
    if (!pedidoEnderecos || pedidoAtendido.current === pedidoEnderecos) return;
    if (posicoes.bloco == null || posicoes.enderecos == null || !enderecos.dados) return;
    pedidoAtendido.current = pedidoEnderecos;
    refRolagem.current?.scrollTo({ y: Math.max(0, posicoes.bloco + posicoes.enderecos - 16), animated: true });
  }, [pedidoEnderecos, posicoes, enderecos.dados]);

  const [msgEndereco, setMsgEndereco] = useState(null);

  const [enviandoFoto, setEnviandoFoto] = useState(false);
  const [msgFoto, setMsgFoto] = useState(null);

  const [senha, setSenha] = useState(null);
  const [salvandoSenha, setSalvandoSenha] = useState(false);
  const [msgSenha, setMsgSenha] = useState(null);

  const [confirmandoDesativar, setConfirmandoDesativar] = useState(false);
  const [desativando, setDesativando] = useState(false);
  const [msgConta, setMsgConta] = useState(null);

  useEffect(() => {
    if (perfil.dados && !editou.current)
      setDados({ nome: perfil.dados.nome ?? "", telefone: perfil.dados.telefone ?? "" });
  }, [perfil.dados]);

  const alterarDados = (campo, valor) => {
    editou.current = true;
    setDados((atual) => ({ ...atual, [campo]: valor }));
  };
  const alterarEndereco = useCallback((campo, valor) => setNovoEndereco((atual) => ({ ...atual, [campo]: valor })), []);

  async function salvarDados() {
    if (!dados.nome.trim()) return setMsgDados({ type: "erro", message: "O nome não pode ficar vazio." });

    try {
      setSalvando(true);
      setMsgDados(null);
      await atualizarPerfil(userId, { nome: dados.nome.trim(), telefone: onlyDigits(dados.telefone) });
      editou.current = false;
      setMsgDados({ type: "sucesso", message: "Dados atualizados." });
      perfil.recarregar();
    } catch (erro) {
      setMsgDados({ type: "erro", message: erro?.message ?? "Não foi possível salvar." });
    } finally {
      setSalvando(false);
    }
  }

  async function salvarEndereco() {
    const problema = validarEndereco(novoEndereco);
    if (problema) return setMsgEndereco({ type: "erro", message: problema });

    try {
      setSalvandoEndereco(true);
      setMsgEndereco(null);
      await cadastrarEndereco(userId, { ...enderecoParaApi(novoEndereco), principal: false });
      setNovoEndereco(null);
      setMsgEndereco({ type: "sucesso", message: "Endereço cadastrado." });
      enderecos.recarregar();
    } catch (erro) {
      setMsgEndereco({ type: "erro", message: erro?.message ?? "Não foi possível cadastrar o endereço." });
    } finally {
      setSalvandoEndereco(false);
    }
  }

  async function alterarFoto() {
    if (enviandoFoto) return;
    try {
      const origem = await perguntarOrigem(Boolean(perfil.dados?.foto));
      if (!origem) return;
      setMsgFoto(null);
      if (origem === "remover") {
        setEnviandoFoto(true);
        await removerFoto(userId);
      } else {
        const imagem = await escolherImagem(origem);
        if (!imagem) return;
        const area = await new Promise((resolver) => setRecorte({ imagem, resolver }));
        setRecorte(null);
        if (!area) return;
        setEnviandoFoto(true);
        await atualizarFoto(userId, await recortarFoto(imagem, area));
      }
      await perfil.recarregar();
      setMsgFoto({ type: "sucesso", message: origem === "remover" ? "Foto removida." : "Foto atualizada!" });
    } catch (erro) {
      setMsgFoto({ type: "erro", message: erro?.message ?? "Não foi possível atualizar a foto." });
    } finally {
      setEnviandoFoto(false);
    }
  }

  async function salvarSenha() {
    const problema = validarNovaSenha(senha.novaSenha, senha.confirmarSenha);
    if (!senha.senhaAtual) return setMsgSenha({ type: "erro", message: "Digite a senha atual." });
    if (problema) return setMsgSenha({ type: "erro", message: problema });
    try {
      setSalvandoSenha(true);
      setMsgSenha(null);
      await alterarSenha(userId, senha);
      setSenha(null);
      setMsgSenha({ type: "sucesso", message: "Senha alterada." });
    } catch (erro) {
      setMsgSenha({ type: "erro", message: erro?.message ?? "Não foi possível alterar a senha." });
    } finally {
      setSalvandoSenha(false);
    }
  }

  async function apagarEndereco(endereco) {
    try {
      setMsgEndereco(null);
      await excluirEndereco(endereco.idEndereco);
      setMsgEndereco({ type: "sucesso", message: "Endereço excluído." });
      enderecos.recarregar();
    } catch (erro) {
      setMsgEndereco({ type: "erro", message: erro?.message ?? "Não foi possível excluir o endereço." });
    }
  }

  async function desativar() {
    try {
      setDesativando(true);
      await desativarConta(userId);
      await signOut();
    } catch (erro) {
      setMsgConta({ type: "erro", message: erro?.message ?? "Não foi possível desativar a conta." });
      setDesativando(false);
    }
  }

  const nome = perfil.dados?.nome ?? user?.nome ?? "";
  const email = perfil.dados?.email ?? user?.email ?? "";

  return (
    <Tela dentroDasAbas semMargem topoColado rolagem={rolagem} refRolagem={refRolagem}>
      <CabecalhoPerfil
        rolagem={rolagem}
        nome={nome}
        email={email}
        foto={perfil.dados?.foto}
        enviando={enviandoFoto}
        onAlterarFoto={alterarFoto}
      />

      <Entrada
        atraso={80}
        style={{ paddingHorizontal: margem }}
        onLayout={(e) => {
          const bloco = e.nativeEvent.layout.y;
          setPosicoes((atual) => (atual.bloco === bloco ? atual : { ...atual, bloco }));
        }}
      >
        <FormMessage type={msgFoto?.type} message={msgFoto?.message} style={styles.espaco} />

        {isAdmin ? (
          <Pressable
            onPress={() => navigation.navigate("Admin")}
            style={styles.admin}
            accessibilityRole="button"
            accessibilityLabel="Área do administrador"
          >
            <Icon name="shield" size={20} color={colors.dourado} />
            <View style={styles.flex}>
              <Texto variante="pequenoForte" cor={colors.white}>
                Área do administrador
              </Texto>
              <Texto variante="legenda" cor={colors.textoSobreVinho}>
                Pedidos, produtos, promoções e clientes
              </Texto>
            </View>
            <Icon name="chevron-right" size={18} color={colors.white} />
          </Pressable>
        ) : null}

        <Cartao style={styles.tema}>
          <View style={styles.atalhoIcone}>
            <Icon name={escuro ? "moon" : "sun"} size={20} color={colors.primary} />
          </View>
          <View style={styles.flex}>
            <Texto variante="pequenoForte">Tema {escuro ? "escuro" : "claro"}</Texto>
            <Texto variante="legenda" cor={colors.textMuted}>
              Use o botão ao lado para trocar
            </Texto>
          </View>
          <AlternadorTema />
        </Cartao>

        <View style={styles.atalhos}>
          <Atalho
            icone="heart"
            titulo="Meus favoritos"
            detalhe={`${favoritos.length} ${favoritos.length === 1 ? "produto" : "produtos"}`}
            largura={larguraCartao}
            onPress={() => navigation.navigate("Favoritos")}
          />
          <Atalho
            icone="clock"
            titulo="Histórico"
            detalhe="Todos os pedidos"
            largura={larguraCartao}
            onPress={() => navigation.navigate("Pedidos", { aba: "historico" })}
          />
        </View>
        <AjudaCartao style={styles.ajuda} onPress={() => navigation.navigate("Contato")} />
        <AjudaCartao
          titulo="Sobre nós"
          texto="Conheça a Umami Foods"
          icone="info"
          style={styles.sobre}
          onPress={() => navigation.navigate("Sobre")}
        />

        <Secao titulo="Dados pessoais" />
        <Cartao>
          <LabeledInput
            label="Nome"
            value={dados.nome}
            onChangeText={(t) => alterarDados("nome", t)}
            autoCapitalize="words"
          />
          <LabeledInput
            label="Celular"
            placeholder="DDD + número"
            value={dados.telefone}
            onChangeText={(t) => alterarDados("telefone", onlyDigits(t).slice(0, 11))}
            keyboardType="phone-pad"
          />
          <FormMessage type={msgDados?.type} message={msgDados?.message} />
          <Button textButton="Salvar alterações" onPress={salvarDados} loading={salvando} />
        </Cartao>

        <View
          onLayout={(e) => {
            const y = e.nativeEvent.layout.y;
            setPosicoes((atual) => (atual.enderecos === y ? atual : { ...atual, enderecos: y }));
          }}
        >
          <Secao
            titulo="Endereços"
            acao={novoEndereco ? null : "Adicionar"}
            onAcao={() => setNovoEndereco(ENDERECO_VAZIO)}
          />
        </View>
        <View style={styles.lista}>
          {(enderecos.dados ?? []).map((e) => (
            <Cartao key={e.idEndereco} style={styles.endereco}>
              <Icon name="map-pin" size={18} color={colors.primary} />
              <View style={styles.flex}>
                <Texto variante="pequenoForte">{`${e.logradouro}, ${e.numero}${e.complemento ? ` – ${e.complemento}` : ""}`}</Texto>
                <Texto
                  variante="legenda"
                  cor={colors.textMuted}
                >{`${e.bairro} · ${e.cidade}/${e.estado} · CEP ${e.cep}`}</Texto>
              </View>
              {e.principal ? (
                <View style={styles.selo}>
                  <Texto variante="legendaForte" cor={colors.primary}>
                    Principal
                  </Texto>
                </View>
              ) : null}
              <Pressable
                onPress={() => apagarEndereco(e)}
                hitSlop={10}
                accessibilityRole="button"
                accessibilityLabel={`Excluir endereço ${e.logradouro}, ${e.numero}`}
              >
                <Icon name="trash" size={18} color={colors.textMuted} />
              </Pressable>
            </Cartao>
          ))}
          <FormMessage type={msgEndereco?.type} message={msgEndereco?.message} />

          {novoEndereco ? (
            <Cartao>
              <FormEndereco valor={novoEndereco} onChange={alterarEndereco} desabilitado={salvandoEndereco} />
              <Button textButton="Salvar endereço" onPress={salvarEndereco} loading={salvandoEndereco} />
              <Button
                textButton="Cancelar"
                variant="ghost"
                onPress={() => setNovoEndereco(null)}
                disabled={salvandoEndereco}
              />
            </Cartao>
          ) : null}
        </View>

        <Secao titulo="Segurança" acao={senha ? null : "Trocar senha"} onAcao={() => setSenha(SENHA_VAZIA)} />
        {senha ? (
          <Cartao>
            <LabeledInput
              label="Senha atual"
              value={senha.senhaAtual}
              onChangeText={(t) => setSenha((a) => ({ ...a, senhaAtual: t }))}
              secureTextEntry
              alternarSenha
              autoCapitalize="none"
            />
            <LabeledInput
              label="Nova senha"
              ajuda="8 ou mais caracteres, com letras e números."
              value={senha.novaSenha}
              onChangeText={(t) => setSenha((a) => ({ ...a, novaSenha: t }))}
              secureTextEntry
              alternarSenha
              autoCapitalize="none"
            />
            <LabeledInput
              label="Confirmar nova senha"
              value={senha.confirmarSenha}
              onChangeText={(t) => setSenha((a) => ({ ...a, confirmarSenha: t }))}
              secureTextEntry
              alternarSenha
              autoCapitalize="none"
            />
            <FormMessage type={msgSenha?.type} message={msgSenha?.message} />
            <Button textButton="Salvar nova senha" onPress={salvarSenha} loading={salvandoSenha} />
            <Button textButton="Cancelar" variant="ghost" onPress={() => setSenha(null)} disabled={salvandoSenha} />
          </Cartao>
        ) : (
          <FormMessage type={msgSenha?.type} message={msgSenha?.message} />
        )}

        <Secao titulo="Conta" />
        <Button textButton="Sair da conta" variant="outline" onPress={() => signOut()} />
        <FormMessage type={msgConta?.type} message={msgConta?.message} style={styles.espaco} />

        {confirmandoDesativar ? (
          <View style={styles.perigo}>
            <Texto variante="pequeno" cor={colors.errorText}>
              Sua conta será desativada e você não conseguirá mais entrar com ela. Deseja continuar?
            </Texto>
            <Button textButton="Sim, desativar minha conta" onPress={desativar} loading={desativando} />
            <Button
              textButton="Cancelar"
              variant="ghost"
              onPress={() => setConfirmandoDesativar(false)}
              disabled={desativando}
            />
          </View>
        ) : (
          <Pressable onPress={() => setConfirmandoDesativar(true)} style={styles.desativar} accessibilityRole="button">
            <Texto variante="pequenoForte" cor={colors.primary}>
              Desativar minha conta
            </Texto>
          </Pressable>
        )}
      </Entrada>
      <RecorteFoto
        imagem={recorte?.imagem}
        aoConfirmar={(area) => recorte?.resolver(area)}
        aoCancelar={() => recorte?.resolver(null)}
      />
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  flex: { flex: 1, minWidth: 0 },
  admin: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 12,
    padding: 14,
    borderRadius: raio.lg,
    backgroundColor: colors.nanquim,
  },
  atalhos: { flexDirection: "row", flexWrap: "wrap", gap: 12, marginTop: 12 },
  ajuda: { marginTop: 12 },
  sobre: { marginTop: 10 },
  tema: { flexDirection: "row", alignItems: "center", gap: 12, marginTop: 12, padding: 14 },
  atalho: { gap: 4, padding: 14 },
  atalhoIcone: {
    width: 38,
    height: 38,
    borderRadius: raio.md,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 6,
  },
  lista: { gap: 12 },
  endereco: { flexDirection: "row", alignItems: "center", gap: 12 },
  selo: { backgroundColor: colors.primarySoft, borderRadius: raio.pilula, paddingHorizontal: 8, paddingVertical: 3 },
  espaco: { marginTop: 12 },
  perigo: {
    gap: 10,
    padding: 14,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: colors.errorBorder,
    backgroundColor: colors.errorBackground,
  },
  desativar: { alignSelf: "center", paddingVertical: 12 },
}));
