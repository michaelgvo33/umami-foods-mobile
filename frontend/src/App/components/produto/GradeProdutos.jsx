import { View } from "react-native";

import { useLayout } from "../../hooks/useLayout";
import Entrada from "../efeitos/Entrada";
import ProdutoCard from "./ProdutoCard";
import { criarEstilos } from "../../theme/estilos";

export default function GradeProdutos({ produtos, onAbrir }) {
  const { larguraCartao, espacamento } = useLayout();

  return (
    <View style={[styles.grade, { gap: espacamento }]}>
      {produtos.map((produto, indice) => (
        <Entrada key={produto.idProduto} atraso={Math.min(indice, 8) * 55}>
          <ProdutoCard produto={produto} largura={larguraCartao} onPress={() => onAbrir(produto)} />
        </Entrada>
      ))}
    </View>
  );
}

const styles = criarEstilos(() => ({
  grade: { flexDirection: "row", flexWrap: "wrap" },
}));
