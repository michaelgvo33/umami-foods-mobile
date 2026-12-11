import { useEffect, useRef, useState } from "react";
import { Animated, View } from "react-native";

import { INTERVALO_CARROSSEL_MS } from "../../config/loja";
import { useFotoDoProduto } from "../../context/CatalogoContext";
import { NATIVO, useMovimentoReduzido, useValor } from "../../hooks/useAnimacao";
import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, sombraFlutuante } from "../../theme/layout";
import { formatarMoeda, nomeDoMes } from "../../utils/format";
import Pressionavel from "../efeitos/Pressionavel";
import Icon from "../ui/Icon";
import Imagem from "../ui/Imagem";
import Texto from "../ui/Texto";

const ESPACO = 12;

function Oferta({ produto, indice, passo, larguraSlide, altura, rolagem, mes, onAbrir }) {
  const fotoDe = useFotoDoProduto();
  const estreito = larguraSlide < 340; // celulares até ~380 px: foto menor e título menor, para o texto caber
  const larguraFoto = Math.round(larguraSlide * (estreito ? 0.38 : 0.44)) + 40; // 40 px ficam escondidos à direita
  const inicioFoto = larguraSlide - larguraFoto + 40;
  const atual = produto.precoAtual ?? produto.preco ?? 0;
  const emPromocao = Boolean(produto.emPromocao) && produto.preco > atual;

  const centro = indice * passo;
  const faixa = [centro - passo, centro, centro + passo];
  const translateX = rolagem.interpolate({
    inputRange: faixa,
    outputRange: [-passo * 0.32, 0, passo * 0.32],
    extrapolate: "clamp",
  });

  return (
    <Pressionavel
      onPress={() => onAbrir(produto)}
      escala={0.98}
      escalaHover={1.01}
      style={[styles.slide, { width: larguraSlide, minHeight: altura }]}
      accessibilityRole="button"
      accessibilityLabel={produto.nome}
      accessibilityHint={emPromocao ? `Oferta de ${mes}. Abre o produto.` : "Novidade do mês. Abre o produto."}
    >
      <Animated.View
        style={[
          styles.foto,
          { width: larguraFoto, left: inicioFoto, borderTopLeftRadius: altura / 2, borderBottomLeftRadius: altura / 2 },
          { transform: [{ translateX }] },
        ]}
      >
        <Imagem uri={fotoDe(produto)} larguraExibida={larguraFoto} style={styles.preencher} />
      </Animated.View>

      <View style={[styles.textos, { width: inicioFoto - 4 }]} pointerEvents="none">
        <View style={styles.etiqueta}>
          <Icon name="tag" size={12} color={COR_ETIQUETA()} strokeWidth={2.6} />
          <Texto variante="legendaForte" cor={COR_ETIQUETA()} numberOfLines={1} style={styles.etiquetaTexto}>
            {emPromocao ? "OFERTA DO MÊS" : "NOVIDADES DO MÊS"}
          </Texto>
        </View>
        <Texto
          variante="subtitulo"
          cor={colors.sobrePrimario}
          numberOfLines={2}
          style={estreito ? styles.tituloMenor : styles.titulo}
        >
          {produto.nome}
        </Texto>
        <View style={styles.precos}>
          <Texto variante="preco" cor={colors.sobrePrimario} numberOfLines={1}>
            {formatarMoeda(atual)}
          </Texto>
          {emPromocao ? (
            <Texto variante="legenda" cor={colors.sobrePrimario} numberOfLines={1} style={styles.riscado}>
              {formatarMoeda(produto.preco)}
            </Texto>
          ) : null}
        </View>
        <View style={styles.chamada}>
          <Texto variante="pequenoForte" cor="#FFFFFF">
            Pedir agora
          </Texto>
        </View>
      </View>

      {emPromocao && produto.percentualDesconto ? (
        <View style={[styles.desconto, { left: inicioFoto - 30 }]} pointerEvents="none">
          <Texto variante="pequenoForte" cor="#18181B" style={styles.descontoValor}>
            {`${produto.percentualDesconto}%`}
          </Texto>
          <Texto variante="legendaForte" cor="#3F3F46" style={styles.descontoOff}>
            OFF
          </Texto>
        </View>
      ) : null}
    </Pressionavel>
  );
}

export default function BannerOfertas({ produtos, onAbrir }) {
  const { largura, margem } = useLayout();
  const reduzido = useMovimentoReduzido();
  const [atual, setAtual] = useState(0);
  const lista = useRef(null);
  const interagindo = useRef(false);
  const rolagem = useValor(0);

  const larguraSlide = largura - margem * 2;
  const passo = larguraSlide + ESPACO;
  const altura = Math.round(Math.max(170, Math.min(larguraSlide * 0.48, 196)));
  const mes = nomeDoMes();

  useEffect(() => {
    if (produtos.length < 2 || reduzido) return undefined;

    const timer = setInterval(() => {
      if (interagindo.current) return;
      setAtual((indice) => {
        const proximo = (indice + 1) % produtos.length;
        lista.current?.scrollTo({ x: proximo * passo, animated: true });
        return proximo;
      });
    }, INTERVALO_CARROSSEL_MS);

    return () => clearInterval(timer);
  }, [produtos.length, passo, reduzido]);

  if (produtos.length === 0) return null;

  return (
    <View>
      <Animated.ScrollView
        ref={lista}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={passo}
        decelerationRate="fast"
        disableIntervalMomentum
        contentContainerStyle={{ paddingHorizontal: margem, gap: ESPACO }}
        style={{ marginHorizontal: -margem }}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { x: rolagem } } }], { useNativeDriver: NATIVO })}
        onScrollBeginDrag={() => {
          interagindo.current = true;
        }}
        onMomentumScrollEnd={(evento) => {
          interagindo.current = false;
          setAtual(Math.round(evento.nativeEvent.contentOffset.x / passo));
        }}
        accessibilityLabel={`Ofertas de ${mes}`}
      >
        {produtos.map((produto, indice) => (
          <Oferta
            key={produto.idProduto}
            produto={produto}
            indice={indice}
            passo={passo}
            larguraSlide={larguraSlide}
            altura={altura}
            rolagem={rolagem}
            mes={mes}
            onAbrir={onAbrir}
          />
        ))}
      </Animated.ScrollView>

      {produtos.length > 1 ? (
        <View style={styles.pontos} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {produtos.map((produto, indice) => (
            <View key={produto.idProduto} style={[styles.ponto, indice === atual && styles.pontoAtivo]} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

// Selo do banner: no claro fica branco com texto vinho; no escuro, preto com texto coral claro
// (o banner é coral nos dois temas, então o selo precisa contrastar com o coral, não com o fundo).
const COR_ETIQUETA = () => (colors.escuro ? "#FF8A99" : colors.primaryDark);

const styles = criarEstilos(() => ({
  slide: { borderRadius: 24, backgroundColor: colors.primaryFundo, overflow: "hidden" },
  foto: { position: "absolute", top: 0, bottom: 0, overflow: "hidden", backgroundColor: colors.placeholderImagem },
  preencher: { flex: 1 },
  textos: { flex: 1, justifyContent: "center", paddingLeft: 20, paddingRight: 12, paddingVertical: 16, gap: 4 },
  etiqueta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    marginBottom: 4,
    borderRadius: raio.pilula,
    backgroundColor: colors.escuro ? "#18181B" : "#FFFFFF",
  },
  etiquetaTexto: { fontSize: 11, lineHeight: 14, letterSpacing: 0.3 },
  titulo: { fontSize: 20, lineHeight: 24 },
  tituloMenor: { fontSize: 17, lineHeight: 21 },
  precos: { flexDirection: "row", alignItems: "baseline", gap: 6 },
  riscado: { textDecorationLine: "line-through", opacity: 0.85 },
  chamada: {
    alignSelf: "flex-start",
    marginTop: 10,
    borderRadius: raio.sm,
    paddingHorizontal: 16,
    paddingVertical: 9,
    backgroundColor: "#18181B",
  },
  desconto: {
    position: "absolute",
    bottom: 14,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    ...sombraFlutuante("rgba(0, 0, 0, 0.18)", 4, 12),
  },
  descontoValor: { fontSize: 14, lineHeight: 16 },
  descontoOff: { fontSize: 9.5, lineHeight: 11 },
  pontos: { flexDirection: "row", justifyContent: "center", gap: 6, marginTop: 12 },
  ponto: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.cartaoForte },
  pontoAtivo: { width: 18, backgroundColor: colors.primary },
}));
