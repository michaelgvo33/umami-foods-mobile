import { View } from "react-native";

import { useFotoDoProduto } from "../../context/CatalogoContext";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Cartao from "../ui/Cartao";
import Imagem from "../ui/Imagem";
import Texto from "../ui/Texto";
import { PrecoDoProduto } from "./Preco";

export default function ProdutoLinha({ produto, onPress, acoes }) {
  const fotoDe = useFotoDoProduto();
  return (
    <Cartao onPress={onPress} style={styles.cartao} accessibilityLabel={produto.nome}>
      <Imagem uri={fotoDe(produto)} larguraExibida={84} style={styles.foto} />

      <View style={styles.textos}>
        <Texto variante="pequenoForte" numberOfLines={2}>
          {produto.nome}
        </Texto>
        {produto.nomeCategoria ? (
          <Texto variante="legenda" cor={colors.textMuted} numberOfLines={1}>
            {produto.nomeCategoria}
          </Texto>
        ) : null}
        <PrecoDoProduto produto={produto} />
      </View>

      {acoes ? <View style={styles.acoes}>{acoes}</View> : null}
    </Cartao>
  );
}

const styles = criarEstilos(() => ({
  cartao: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10 },
  foto: { width: 84, height: 84, borderRadius: raio.md },
  textos: { flex: 1, minWidth: 0, gap: 2 },
  acoes: { alignItems: "center", gap: 8 },
}));
