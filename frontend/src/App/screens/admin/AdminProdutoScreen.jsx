import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import { Switch, View } from "react-native";

import CabecalhoAdmin from "../../components/admin/CabecalhoAdmin";
import { SeloHanko } from "../../components/oriental";
import {
  AbasHorizontais,
  Button,
  Cartao,
  Carregando,
  ErroTela,
  FormMessage,
  Imagem,
  LabeledInput,
  Secao,
  Tela,
  Texto,
} from "../../components/ui";
import { useCatalogo } from "../../context/CatalogoContext";
import { useCarregar } from "../../hooks/useCarregar";
import { atualizarProduto, criarProduto, listarTodosProdutos } from "../../services/adminService";
import { listarCategorias } from "../../services/categoriaService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { lerValor, valorParaCampo } from "../../utils/format";
import { urlValida } from "../../utils/imagens";

const VAZIO = {
  nome: "",
  descricao: "",
  preco: "",
  precoPromocional: "",
  estoque: "",
  unidade: "unidade",
  imagem: "",
  idCategoria: null,
  destaque: false,
  ativo: true,
};

const paraFormulario = (p) => ({
  nome: p.nome ?? "",
  descricao: p.descricao ?? "",
  preco: valorParaCampo(p.preco),
  precoPromocional: p.emPromocao ? valorParaCampo(p.precoPromocional) : "",
  estoque: String(p.estoque ?? ""),
  unidade: p.unidade ?? "",
  imagem: p.imagem ?? "",
  idCategoria: p.idCategoria ?? null,
  destaque: Boolean(p.destaque),
  ativo: p.ativo !== false,
});

function validar(form) {
  if (!form.nome.trim()) return "Informe o nome do produto.";
  if (!form.idCategoria) return "Escolha a categoria.";
  const preco = lerValor(form.preco);
  if (!(preco > 0)) return "Informe um preço maior que zero.";
  const promocional = lerValor(form.precoPromocional);
  if (form.precoPromocional.trim() && !(promocional > 0 && promocional < preco))
    return "O preço promocional precisa ser menor que o preço normal.";
  if (!/^\d+$/.test(form.estoque.trim())) return "Informe o estoque (número inteiro).";
  if (form.imagem.trim() && !/^https:\/\//i.test(form.imagem.trim())) return "A foto precisa ser um link https://.";
  return null;
}

function Interruptor({ rotulo, ajuda, valor, onMudar }) {
  return (
    <View style={styles.interruptor}>
      <View style={styles.flex}>
        <Texto variante="pequenoForte">{rotulo}</Texto>
        <Texto variante="legenda" cor={colors.textSecondary}>
          {ajuda}
        </Texto>
      </View>
      <Switch
        value={valor}
        onValueChange={onMudar}
        trackColor={{ true: colors.primary, false: colors.inputBorder }}
        thumbColor={colors.white}
        activeThumbColor={colors.white}
        activeTrackColor={colors.primary}
        accessibilityLabel={rotulo}
      />
    </View>
  );
}

export default function AdminProdutoScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { recarregar: recarregarCatalogo } = useCatalogo();
  const idProduto = params?.idProduto ?? null;
  const novo = idProduto === null;

  const categorias = useCarregar(listarCategorias, []);
  const produto = useCarregar(
    () => (novo ? Promise.resolve(null) : listarTodosProdutos().then((l) => l.find((p) => p.idProduto === idProduto))),
    [idProduto],
  );
  const [form, setForm] = useState(VAZIO);
  const [carregado, setCarregado] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState(null);

  if (!carregado && produto.dados) {
    setCarregado(true);
    setForm(paraFormulario(produto.dados));
  }

  const mudar = (campo) => (valor) => {
    setForm((atual) => ({ ...atual, [campo]: valor }));
    setFeedback(null);
  };

  const preco = lerValor(form.preco);
  const promocional = lerValor(form.precoPromocional);
  const percentual =
    preco > 0 && promocional > 0 && promocional < preco ? Math.round((1 - promocional / preco) * 100) : 0;

  async function salvar() {
    if (salvando) return;
    const problema = validar(form);
    if (problema) return setFeedback({ type: "erro", message: problema });

    const dados = {
      nome: form.nome.trim(),
      descricao: form.descricao.trim(),
      idCategoria: form.idCategoria,
      preco,
      precoPromocional: form.precoPromocional.trim() ? promocional : 0,
      estoque: Number(form.estoque.trim()),
      unidade: form.unidade.trim(),
      imagem: form.imagem.trim(),
      destaque: form.destaque,
      ativo: form.ativo,
    };
    try {
      setSalvando(true);
      setFeedback(null);
      if (novo) await criarProduto(dados);
      else await atualizarProduto(idProduto, dados);
      recarregarCatalogo();
      navigation.goBack();
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível salvar o produto." });
      setSalvando(false);
    }
  }

  const carregando = !categorias.dados || (!novo && !carregado && !produto.erro);

  return (
    <Tela
      corTopo={colors.nanquim}
      cabecalho={
        <CabecalhoAdmin
          titulo={novo ? "Novo produto" : "Editar produto"}
          onVoltar={() => navigation.goBack()}
          rotuloVoltar="Voltar"
        />
      }
      rodape={
        carregando ? null : (
          <>
            <FormMessage type={feedback?.type} message={feedback?.message} style={styles.mensagem} />
            <Button textButton={novo ? "Cadastrar produto" : "Salvar alterações"} onPress={salvar} loading={salvando} />
          </>
        )
      }
    >
      {produto.erro ? <ErroTela mensagem={produto.erro} onTentarNovamente={produto.recarregar} /> : null}
      {carregando && !produto.erro ? <Carregando /> : null}

      {!carregando ? (
        <View style={styles.coluna}>
          <Cartao style={styles.previa}>
            <Imagem uri={urlValida(form.imagem) ? form.imagem.trim() : null} larguraExibida={96} style={styles.foto}>
              {percentual ? <SeloHanko percentual={percentual} tamanho={44} style={styles.selo} /> : null}
            </Imagem>
            <View style={styles.flex}>
              <Texto variante="pequenoForte" numberOfLines={2}>
                {form.nome || "Nome do produto"}
              </Texto>
              <Texto variante="legenda" cor={colors.textSecondary}>
                {percentual ? `Em promoção: ${percentual}% de desconto` : "Sem promoção"}
              </Texto>
            </View>
          </Cartao>

          <Secao titulo="Dados do produto" />
          <LabeledInput label="Nome" value={form.nome} onChangeText={mudar("nome")} maxLength={120} />
          <Texto variante="pequenoForte">Categoria</Texto>
          <AbasHorizontais
            semMargem
            abas={(categorias.dados ?? []).map((c) => ({ chave: c.idCategoria, titulo: c.nome }))}
            selecionada={form.idCategoria}
            onSelecionar={mudar("idCategoria")}
          />
          <LabeledInput
            label="Descrição"
            value={form.descricao}
            onChangeText={mudar("descricao")}
            multiline
            maxLength={500}
          />
          <View style={styles.linha}>
            <View style={styles.flex}>
              <LabeledInput
                label="Preço (R$)"
                placeholder="45,90"
                value={form.preco}
                onChangeText={mudar("preco")}
                keyboardType="decimal-pad"
              />
            </View>
            <View style={styles.flex}>
              <LabeledInput
                label="Unidade"
                placeholder="saco"
                value={form.unidade}
                onChangeText={mudar("unidade")}
                maxLength={20}
              />
            </View>
          </View>
          <LabeledInput
            label="Estoque"
            placeholder="100"
            value={form.estoque}
            onChangeText={mudar("estoque")}
            keyboardType="number-pad"
          />
          <LabeledInput
            label="Foto (link https)"
            placeholder="https://images.unsplash.com/photo-..."
            ajuda="Cole o link de uma foto do Unsplash. Cada produto deve ter a sua."
            value={form.imagem}
            onChangeText={mudar("imagem")}
            autoCapitalize="none"
            keyboardType="url"
          />

          <Secao titulo="Promoção do mês" />
          <LabeledInput
            label="Preço promocional (R$)"
            placeholder="Vazio = sem promoção"
            ajuda="Precisa ser menor que o preço normal."
            value={form.precoPromocional}
            onChangeText={mudar("precoPromocional")}
            keyboardType="decimal-pad"
          />
          <Cartao style={styles.coluna}>
            <Interruptor
              rotulo="Novidade do mês"
              ajuda="Aparece no carrossel de promoções da tela inicial."
              valor={form.destaque}
              onMudar={mudar("destaque")}
            />
            <Interruptor
              rotulo="Produto ativo"
              ajuda="Desligado, some do catálogo (os pedidos antigos continuam)."
              valor={form.ativo}
              onMudar={mudar("ativo")}
            />
          </Cartao>
        </View>
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  coluna: { gap: 12 },
  flex: { flex: 1, minWidth: 0 },
  linha: { flexDirection: "row", gap: 10 },
  previa: { flexDirection: "row", alignItems: "center", gap: 12 },
  foto: { width: 96, height: 96, borderRadius: raio.md },
  selo: { position: "absolute", right: 4, bottom: 4 },
  interruptor: { flexDirection: "row", alignItems: "center", gap: 12 },
  mensagem: { marginBottom: 10 },
}));
