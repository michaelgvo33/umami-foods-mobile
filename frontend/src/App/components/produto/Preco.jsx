import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { formatarMoeda } from "../../utils/format";
import Texto from "../ui/Texto";

export default function Preco({
  valor,
  unidade,
  de,
  grande = false,
  cor = colors.primary,
  corUnidade = colors.textMuted,
  corDe = colors.textMuted,
}) {
  const temDesconto = typeof de === "number" && de > valor;

  return (
    <View style={styles.linha}>
      <Texto variante={grande ? "precoGrande" : "preco"} cor={cor}>
        {formatarMoeda(valor)}
      </Texto>
      {temDesconto ? (
        <Texto
          variante={grande ? "pequeno" : "legenda"}
          cor={corDe}
          style={styles.riscado}
          accessibilityLabel={`antes ${formatarMoeda(de)}`}
        >
          {formatarMoeda(de)}
        </Texto>
      ) : null}
      {unidade ? (
        <Texto variante={grande ? "pequeno" : "legenda"} cor={corUnidade}>
          {`/${unidade}`}
        </Texto>
      ) : null}
    </View>
  );
}

export function PrecoDoProduto({ produto, ...props }) {
  const atual = produto?.precoAtual ?? produto?.preco ?? 0;
  return (
    <Preco valor={atual} de={produto?.emPromocao ? produto.preco : undefined} unidade={produto?.unidade} {...props} />
  );
}

const styles = criarEstilos(() => ({
  linha: { flexDirection: "row", flexWrap: "wrap", alignItems: "baseline", columnGap: 6 },
  riscado: { textDecorationLine: "line-through" },
}));
