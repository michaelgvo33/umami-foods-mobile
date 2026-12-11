import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import {
  Button,
  Cabecalho,
  Cartao,
  Carregando,
  EstadoVazio,
  FormMessage,
  Icon,
  Imagem,
  LinhaValor,
  Stepper,
  Tela,
  Texto,
} from "../../components/ui";
import { Entrada, Pressionavel } from "../../components/efeitos";
import BotaoAdicionarRapido from "../../components/produto/BotaoAdicionarRapido";
import { FRETE_ESTIMADO, MAXIMO_POR_PRODUTO } from "../../config/loja";
import { useCarrinho } from "../../context/CarrinhoContext";
import { useCatalogo, useFotoDoProduto } from "../../context/CatalogoContext";
import { precoAtualDe } from "../../services/produtoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, superficie, TOQUE_MINIMO } from "../../theme/layout";
import { sugestoesParaCarrinho } from "../../utils/catalogo";
import { formatarMoeda, textoItens } from "../../utils/format";

const LARGURA_SUGESTAO = 180;
const QUANTIDADE_SUGESTOES = 4;

function ItemDoCarrinho({ item, ocupado, onAbrir, onQuantidade, onRemover }) {
  const fotoDe = useFotoDoProduto();
  const antes =
    item.emPromocao && item.precoOriginal > item.preco ? ` · antes ${formatarMoeda(item.precoOriginal)}` : "";

  return (
    <Cartao style={styles.item}>
      <Pressable onPress={onAbrir} accessibilityRole="button" accessibilityLabel={`Abrir ${item.nome}`}>
        <Imagem uri={fotoDe(item)} larguraExibida={80} style={styles.foto} />
      </Pressable>

      <View style={styles.itemCorpo}>
        <View style={styles.itemTopo}>
          <Texto variante="corpoForte" numberOfLines={2} style={styles.itemNome}>
            {item.nome}
          </Texto>
          <Pressable
            onPress={onRemover}
            disabled={ocupado}
            style={styles.lixeira}
            accessibilityRole="button"
            accessibilityLabel={`Remover ${item.nome}`}
          >
            <Icon name="trash" size={18} color={colors.textMuted} />
          </Pressable>
        </View>
        <Texto variante="legenda" cor={colors.textMuted}>
          {`${formatarMoeda(item.preco)}${item.unidade ? ` · ${item.unidade}` : " cada"}${antes}`}
        </Texto>

        <View style={styles.itemRodape}>
          <Stepper
            compacto
            valor={item.quantidade}
            maximo={Math.min(typeof item.estoque === "number" ? item.estoque : MAXIMO_POR_PRODUTO, MAXIMO_POR_PRODUTO)}
            desabilitado={ocupado}
            onMudar={onQuantidade}
          />
          <Texto variante="preco">{formatarMoeda(item.subtotal)}</Texto>
        </View>
      </View>
    </Cartao>
  );
}

function Sugestao({ produto, onAbrir }) {
  const fotoDe = useFotoDoProduto();

  return (
    <Pressionavel
      onPress={onAbrir}
      escala={0.97}
      style={styles.sugestao}
      accessibilityRole="button"
      accessibilityLabel={`${produto.nome}, ${formatarMoeda(precoAtualDe(produto))}`}
    >
      <Imagem uri={fotoDe(produto)} larguraExibida={LARGURA_SUGESTAO} style={styles.sugestaoFoto} />
      <View style={styles.sugestaoCorpo}>
        <Texto variante="pequenoForte" numberOfLines={2} style={styles.sugestaoNome}>
          {produto.nome}
        </Texto>
        <View style={styles.sugestaoRodape}>
          <Texto variante="pequenoForte" cor={colors.primary}>
            {formatarMoeda(precoAtualDe(produto))}
          </Texto>
          <BotaoAdicionarRapido produto={produto} />
        </View>
      </View>
    </Pressionavel>
  );
}

export default function CarrinhoScreen() {
  const navigation = useNavigation();
  const { itens, total, quantidadeTotal, recarregar, definir, remover } = useCarrinho();
  const { produtos } = useCatalogo();
  const [carregando, setCarregando] = useState(true);
  const [ocupado, setOcupado] = useState(false);
  const [erro, setErro] = useState(null);

  const sugestoes = useMemo(() => sugestoesParaCarrinho(produtos, itens, QUANTIDADE_SUGESTOES), [produtos, itens]);

  // Sempre que a aba abre, busca o carrinho no servidor (pode ter mudado em outro aparelho).
  useFocusEffect(
    useCallback(() => {
      setErro(null);
      recarregar()
        .catch((e) => setErro(e?.message ?? "Não foi possível carregar o carrinho."))
        .finally(() => setCarregando(false));
    }, [recarregar]),
  );

  async function executar(acao) {
    try {
      setOcupado(true);
      setErro(null);
      await acao();
    } catch (e) {
      setErro(e?.message ?? "Não foi possível atualizar o carrinho.");
    } finally {
      setOcupado(false);
    }
  }

  const vazio = itens.length === 0;
  const abrirProduto = (idProduto) => navigation.navigate("Produto", { idProduto });

  return (
    <Tela
      dentroDasAbas
      cabecalho={<Cabecalho titulo="Meu carrinho" subtitulo={vazio ? null : textoItens(quantidadeTotal)} />}
      rodape={
        vazio ? null : (
          <View style={styles.rodape}>
            <LinhaValor rotulo="Subtotal" valor={formatarMoeda(total)} />
            <LinhaValor rotulo="Frete" valor={formatarMoeda(FRETE_ESTIMADO)} />
            <View style={styles.divisor} />
            <LinhaValor rotulo="Total" valor={formatarMoeda(total + FRETE_ESTIMADO)} destaque />
            <Button
              textButton="Ir para o pagamento"
              onPress={() => navigation.navigate("Checkout")}
              disabled={ocupado}
              style={styles.botao}
            />
          </View>
        )
      }
    >
      {carregando && vazio ? <Carregando /> : null}

      {!carregando && vazio ? (
        <EstadoVazio
          icone="cart"
          titulo="Seu carrinho está vazio"
          descricao="Explore o catálogo e adicione produtos ao seu pedido."
          textoBotao="Explorar catálogo"
          onPressBotao={() => navigation.navigate("Catalogo")}
        />
      ) : null}

      {!vazio ? (
        <View style={styles.lista}>
          {itens.map((item, indice) => (
            <Entrada key={item.idProduto} atraso={Math.min(indice, 6) * 60}>
              <ItemDoCarrinho
                item={item}
                ocupado={ocupado}
                onAbrir={() => abrirProduto(item.idProduto)}
                onQuantidade={(nova) => executar(() => definir(item.idProduto, nova))}
                onRemover={() => executar(() => remover(item.idProduto))}
              />
            </Entrada>
          ))}

          <FormMessage type="erro" message={erro} />

          {sugestoes.length > 0 ? (
            <View style={styles.sugestoes}>
              <Texto variante="subtitulo">Aproveite e leve também</Texto>
              <View style={styles.grade}>
                {sugestoes.map((produto) => (
                  <Sugestao key={produto.idProduto} produto={produto} onAbrir={() => abrirProduto(produto.idProduto)} />
                ))}
              </View>
            </View>
          ) : null}
        </View>
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  lista: { gap: 12 },
  item: { flexDirection: "row", gap: 12, padding: 10 },
  foto: { width: 80, height: 80, borderRadius: raio.md },
  itemCorpo: { flex: 1, minWidth: 0, gap: 2 },
  itemTopo: { flexDirection: "row", alignItems: "flex-start", gap: 4 },
  itemNome: { flex: 1 },
  // Área de toque de 44 px sem empurrar o nome: a margem negativa devolve o espaço extra.
  lixeira: {
    width: TOQUE_MINIMO,
    height: TOQUE_MINIMO,
    margin: -12,
    alignItems: "center",
    justifyContent: "center",
  },
  itemRodape: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 8,
    flexWrap: "wrap",
  },
  sugestoes: { gap: 12, marginTop: 8 },
  // Grade de 2 colunas: numa faixa que rola para o lado, o último card aparecia cortado na borda.
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  sugestao: {
    flexGrow: 1,
    flexBasis: "45%",
    borderRadius: raio.lg,
    overflow: "hidden",
    ...superficie(colors),
  },
  sugestaoFoto: { width: "100%", height: 96 },
  sugestaoCorpo: { flex: 1, padding: 10, gap: 6 },
  sugestaoNome: { minHeight: 38 },
  sugestaoRodape: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    marginTop: "auto",
  },
  rodape: { gap: 6 },
  divisor: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  botao: { marginTop: 8 },
}));
