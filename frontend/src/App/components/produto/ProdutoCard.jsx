import { View } from "react-native";

import { useFotoDoProduto } from "../../context/CatalogoContext";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { resumoDoProduto } from "../../utils/catalogo";
import { formatarMoeda } from "../../utils/format";
import Cartao from "../ui/Cartao";
import Imagem from "../ui/Imagem";
import Texto from "../ui/Texto";
import BotaoAdicionarRapido from "./BotaoAdicionarRapido";
import BotaoFavorito from "./BotaoFavorito";

export default function ProdutoCard({ produto, largura, onPress }) {
  const fotoDe = useFotoDoProduto();
  const alturaFoto = Math.round(largura * 0.72);
  const atual = produto.precoAtual ?? produto.preco ?? 0;
  const emPromocao = Boolean(produto.emPromocao) && produto.preco > atual;
  const resumo = resumoDoProduto(produto);

  return (
    <Cartao onPress={onPress} style={[styles.cartao, { width: largura }]} accessibilityLabel={produto.nome}>
      <Imagem uri={fotoDe(produto)} larguraExibida={largura} style={[styles.foto, { height: alturaFoto }]}>
        <BotaoFavorito produto={produto} tamanho={32} style={styles.coracao} />
        {emPromocao && produto.percentualDesconto ? (
          <View style={styles.desconto}>
            <Texto variante="legendaForte" cor={colors.sobrePrimario} style={styles.descontoTexto}>
              {`-${produto.percentualDesconto}%`}
            </Texto>
          </View>
        ) : null}
      </Imagem>

      <View style={styles.corpo}>
        <Texto variante="cartaoTitulo" numberOfLines={2} style={styles.nome}>
          {produto.nome}
        </Texto>
        {resumo ? (
          <Texto variante="legenda" cor={colors.textMuted} numberOfLines={1}>
            {resumo}
          </Texto>
        ) : null}

        <View style={styles.rodape}>
          <View style={styles.preco}>
            <Texto variante="preco" numberOfLines={1}>
              {formatarMoeda(atual)}
            </Texto>
            {emPromocao ? (
              <Texto
                variante="legenda"
                cor={colors.textMuted}
                style={styles.riscado}
                accessibilityLabel={`antes ${formatarMoeda(produto.preco)}`}
              >
                {formatarMoeda(produto.preco)}
              </Texto>
            ) : null}
          </View>
          <BotaoAdicionarRapido produto={produto} />
        </View>
      </View>
    </Cartao>
  );
}

const styles = criarEstilos(() => ({
  cartao: { padding: 0, overflow: "hidden" },
  foto: { borderRadius: 0 },
  coracao: { position: "absolute", top: 8, right: 8 },
  desconto: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: colors.primaryFundo,
    borderRadius: raio.pilula,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  descontoTexto: { fontSize: 10.5, letterSpacing: 0.4 },
  corpo: { flex: 1, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 12, gap: 2 },
  nome: { minHeight: 38 },
  rodape: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: "auto",
    paddingTop: 6,
  },
  preco: { flex: 1, minWidth: 0 },
  riscado: { textDecorationLine: "line-through", fontSize: 11, lineHeight: 14 },
}));
