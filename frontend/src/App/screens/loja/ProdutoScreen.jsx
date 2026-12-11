import { useNavigation, useRoute } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, Animated, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Entrada, Pressionavel } from "../../components/efeitos";
import BotaoFavorito from "../../components/produto/BotaoFavorito";
import { Aviso, BotaoIcone, Button, ErroTela, Imagem, Stepper, Tela, Texto } from "../../components/ui";
import { MAXIMO_POR_PRODUTO } from "../../config/loja";
import { useCarrinho } from "../../context/CarrinhoContext";
import { useCatalogo, useFotoDoProduto } from "../../context/CatalogoContext";
import { useValor } from "../../hooks/useAnimacao";
import { useCarregar } from "../../hooks/useCarregar";
import { useLayout } from "../../hooks/useLayout";
import { buscarProduto, precoAtualDe } from "../../services/produtoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { produtosRelacionados } from "../../utils/catalogo";
import { formatarMoeda, nomeDoMes } from "../../utils/format";

const ALTURA_BARRA = 64;
// O painel branco sobe por cima da foto, como no design.
const SOBREPOSICAO = 28;

const unidadeLegivel = (unidade) => {
  const texto = String(unidade ?? "").trim();
  if (!texto) return "Unidade";
  return texto.length <= 3 ? texto.toUpperCase() : texto[0].toUpperCase() + texto.slice(1);
};

function Info({ rotulo, valor }) {
  return (
    <View style={styles.info}>
      <Texto variante="legenda" cor={colors.textMuted} numberOfLines={1}>
        {rotulo}
      </Texto>
      <Texto variante="corpoForte" numberOfLines={1}>
        {valor}
      </Texto>
    </View>
  );
}

function Combinacao({ produto, onPress }) {
  const fotoDe = useFotoDoProduto();

  return (
    <Pressionavel
      onPress={onPress}
      escala={0.97}
      style={styles.combo}
      accessibilityRole="button"
      accessibilityLabel={`${produto.nome}, ${formatarMoeda(precoAtualDe(produto))}`}
    >
      <Imagem uri={fotoDe(produto)} larguraExibida={44} style={styles.comboFoto} />
      <View style={styles.flex}>
        <Texto variante="pequenoForte" numberOfLines={2}>
          {produto.nome}
        </Texto>
        <Texto variante="legendaForte" cor={colors.textMuted}>
          {formatarMoeda(precoAtualDe(produto))}
        </Texto>
      </View>
    </Pressionavel>
  );
}

function BarraDoTopo({ produto, rolagem, alturaBloco, onVoltar }) {
  const insets = useSafeAreaInsets();
  const { margem } = useLayout();
  const inicio = alturaBloco - ALTURA_BARRA - 70;
  const fundo = rolagem.interpolate({ inputRange: [inicio, inicio + 50], outputRange: [0, 1], extrapolate: "clamp" });

  return (
    <View style={[styles.barra, { top: insets.top, paddingHorizontal: margem }]} pointerEvents="box-none">
      <Animated.View style={[styles.barraFundo, { opacity: fundo }]} pointerEvents="none" />
      <BotaoIcone icone="chevron-left" variante="branco" label="Voltar" onPress={onVoltar} />
      <View style={styles.barraTitulo} pointerEvents="none">
        {produto ? (
          <Animated.View style={{ opacity: fundo }}>
            <Texto variante="corpoForte" alinhamento="center" numberOfLines={1}>
              {produto.nome}
            </Texto>
          </Animated.View>
        ) : null}
      </View>
      {produto ? <BotaoFavorito produto={produto} variante="branco" /> : <View style={styles.vaga} />}
    </View>
  );
}

export default function ProdutoScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { largura, margem } = useLayout();
  const insets = useSafeAreaInsets();
  const { adicionar } = useCarrinho();
  const { produtos } = useCatalogo();
  const fotoDe = useFotoDoProduto();
  const rolagem = useValor(0);

  const produto = useCarregar(() => buscarProduto(params?.idProduto), [params?.idProduto]);
  const [quantidade, setQuantidade] = useState(1);
  const [enviando, setEnviando] = useState(false);
  const [aviso, setAviso] = useState(null);
  const [alturaControles, setAlturaControles] = useState(56);
  const fecharAviso = useCallback(() => setAviso(null), []);

  // Ao abrir outro produto nesta mesma tela, recomeça com 1 unidade e sem aviso.
  const [produtoExibido, setProdutoExibido] = useState(params?.idProduto);
  if (produtoExibido !== params?.idProduto) {
    setProdutoExibido(params?.idProduto);
    setQuantidade(1);
    setAviso(null);
  }

  const p = produto.dados;
  const relacionados = useMemo(() => produtosRelacionados(produtos, p), [produtos, p]);
  const estoque = typeof p?.estoque === "number" ? p.estoque : null;
  const esgotado = estoque !== null && estoque <= 0;
  const alturaBloco = Math.min(Math.round(largura * 0.85), 420);

  async function adicionarAoCarrinho() {
    if (enviando || !p) return;

    try {
      setEnviando(true);
      setAviso(null);
      await adicionar(p.idProduto, quantidade);
      setAviso({
        id: Date.now(),
        tipo: "sucesso",
        mensagem: quantidade === 1 ? "Adicionado ao carrinho" : `${quantidade} unidades no carrinho`,
        acao: "Ver carrinho",
        onAcao: () => navigation.navigate("MainTabs", { screen: "Carrinho" }),
      });
    } catch (erro) {
      setAviso({ id: Date.now(), tipo: "erro", mensagem: erro?.message ?? "Não foi possível adicionar ao carrinho." });
    } finally {
      setEnviando(false);
    }
  }

  const barra = (
    <BarraDoTopo produto={p} rolagem={rolagem} alturaBloco={alturaBloco} onVoltar={() => navigation.goBack()} />
  );

  if (!p) {
    return (
      <View style={styles.raiz}>
        <Tela semMargem topoColado fundo={colors.cartao}>
          <View style={[styles.bloco, styles.blocoCarregando, { height: alturaBloco }]}>
            {produto.erro ? null : <ActivityIndicator color={colors.primary} size="large" />}
          </View>
          {produto.erro ? (
            <View style={{ paddingHorizontal: margem }}>
              <ErroTela mensagem={produto.erro} onTentarNovamente={produto.recarregar} />
            </View>
          ) : null}
        </Tela>
        {barra}
      </View>
    );
  }

  const atual = precoAtualDe(p);
  const emPromocao = Boolean(p.emPromocao) && p.preco > atual;

  // A foto acompanha a rolagem mais devagar (efeito de profundidade) e cresce ao puxar para baixo.
  const fotoParallax = {
    transform: [
      {
        translateY: rolagem.interpolate({
          inputRange: [-200, 0, alturaBloco],
          outputRange: [-100, 0, alturaBloco * 0.4],
          extrapolate: "clamp",
        }),
      },
      { scale: rolagem.interpolate({ inputRange: [-200, 0], outputRange: [1.5, 1], extrapolate: "clamp" }) },
    ],
  };

  return (
    <View style={styles.raiz}>
      <Tela
        semMargem
        topoColado
        fundo={colors.cartao}
        rolagem={rolagem}
        rodape={
          <View
            style={styles.rodape}
            onLayout={(evento) => setAlturaControles(Math.round(evento.nativeEvent.layout.height))}
          >
            {!esgotado ? (
              <Stepper
                valor={quantidade}
                onMudar={setQuantidade}
                maximo={Math.min(estoque ?? MAXIMO_POR_PRODUTO, MAXIMO_POR_PRODUTO)}
                desabilitado={enviando}
              />
            ) : null}
            <Button
              textButton={esgotado ? "Indisponível" : `Adicionar · ${formatarMoeda(atual * quantidade)}`}
              onPress={adicionarAoCarrinho}
              loading={enviando}
              disabled={esgotado}
              style={styles.botao}
            />
          </View>
        }
      >
        <View style={[styles.bloco, { height: alturaBloco }]}>
          <Animated.View style={[styles.preencher, fotoParallax]}>
            <Imagem uri={fotoDe(p)} larguraExibida={largura} style={styles.preencher} />
          </Animated.View>
          {emPromocao && p.percentualDesconto ? (
            <View style={[styles.selo, { left: margem, bottom: SOBREPOSICAO + 14 }]}>
              <Texto variante="pequenoForte" cor={colors.sobrePrimario}>
                {`-${p.percentualDesconto}% · oferta de ${nomeDoMes()}`}
              </Texto>
            </View>
          ) : null}
        </View>

        <Entrada atraso={60} distancia={14} style={[styles.corpo, { paddingHorizontal: margem }]}>
          <View style={styles.cabecalho}>
            <View style={styles.flex}>
              {p.nomeCategoria ? (
                <Texto variante="pequenoForte" cor={colors.primary} numberOfLines={1}>
                  {p.nomeCategoria}
                </Texto>
              ) : null}
              <Texto variante="display" accessibilityRole="header">
                {p.nome}
              </Texto>
            </View>
            <View style={[styles.estoque, esgotado && styles.estoqueEsgotado]}>
              <Texto variante="legendaForte" cor={esgotado ? colors.errorText : colors.successText}>
                {esgotado ? "Esgotado" : "Em estoque"}
              </Texto>
            </View>
          </View>

          {p.descricao ? (
            <Texto variante="corpo" cor={colors.textSecondary}>
              {p.descricao}
            </Texto>
          ) : null}

          <View style={styles.infos}>
            <Info rotulo="Embalagem" valor={unidadeLegivel(p.unidade)} />
            <Info rotulo="Preço" valor={formatarMoeda(atual)} />
            <Info
              rotulo={emPromocao ? "Antes" : "Estoque"}
              valor={emPromocao ? formatarMoeda(p.preco) : estoque !== null ? String(estoque) : "—"}
            />
          </View>

          {relacionados.length > 0 ? (
            <View style={styles.combina}>
              <Texto variante="subtitulo">Combina com</Texto>
              <View style={styles.combos}>
                {relacionados.map((outro) => (
                  <Combinacao
                    key={outro.idProduto}
                    produto={outro}
                    onPress={() => navigation.push("Produto", { idProduto: outro.idProduto })}
                  />
                ))}
              </View>
            </View>
          ) : null}
        </Entrada>
      </Tela>

      {barra}

      <Aviso
        aviso={aviso}
        onFechar={fecharAviso}
        style={[styles.aviso, { left: margem, right: margem, bottom: alturaControles + insets.bottom + 36 }]}
      />
    </View>
  );
}

const styles = criarEstilos(() => ({
  raiz: { flex: 1, backgroundColor: colors.cartao },
  flex: { flex: 1, minWidth: 0 },
  bloco: { overflow: "hidden", backgroundColor: colors.placeholderImagem },
  blocoCarregando: { alignItems: "center", justifyContent: "center" },
  preencher: { flex: 1 },
  selo: {
    position: "absolute",
    backgroundColor: colors.primaryFundo,
    borderRadius: raio.pilula,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  barra: {
    position: "absolute",
    left: 0,
    right: 0,
    height: ALTURA_BARRA,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  barraFundo: {
    position: "absolute",
    left: 0,
    right: 0,
    top: -100,
    bottom: 0,
    backgroundColor: colors.cartao,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  barraTitulo: { flex: 1, minWidth: 0, justifyContent: "center" },
  vaga: { width: 44, height: 44 },
  corpo: {
    marginTop: -SOBREPOSICAO,
    paddingTop: 22,
    gap: 16,
    borderTopLeftRadius: raio.xl,
    borderTopRightRadius: raio.xl,
    backgroundColor: colors.cartao,
  },
  cabecalho: { flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: 12 },
  estoque: {
    backgroundColor: colors.successBackground,
    borderRadius: raio.pilula,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 4,
  },
  estoqueEsgotado: { backgroundColor: colors.errorBackground },
  infos: { flexDirection: "row", gap: 10 },
  info: { flex: 1, minWidth: 0, backgroundColor: colors.campoNoCartao, borderRadius: raio.md, padding: 12, gap: 2 },
  combina: { gap: 10, marginTop: 4 },
  combos: { flexDirection: "row", gap: 10 },
  combo: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 8,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cartao,
  },
  comboFoto: { width: 44, height: 44, borderRadius: 12 },
  rodape: { flexDirection: "row", alignItems: "center", gap: 12 },
  botao: { flex: 1 },
  aviso: { position: "absolute" },
}));
