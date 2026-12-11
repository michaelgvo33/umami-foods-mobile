import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import Texto from "./Texto";

export default function LinhaValor({ rotulo, valor, destaque = false, style }) {
  return (
    <View style={[styles.linha, destaque && styles.destaque, style]}>
      <Texto
        variante={destaque ? "corpoForte" : "pequeno"}
        cor={destaque ? colors.textPrimary : colors.textSecondary}
        style={styles.rotulo}
      >
        {rotulo}
      </Texto>
      <Texto variante={destaque ? "precoGrande" : "pequenoForte"} cor={destaque ? colors.primary : colors.textPrimary}>
        {valor}
      </Texto>
    </View>
  );
}

const styles = criarEstilos(() => ({
  linha: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12, paddingVertical: 4 },
  destaque: { borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12, marginTop: 6 },
  rotulo: { flex: 1 },
}));
