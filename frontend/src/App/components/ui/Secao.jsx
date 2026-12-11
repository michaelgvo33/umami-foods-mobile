import { Pressable, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import Texto from "./Texto";

export default function Secao({ titulo, kanji, acao, onAcao, style }) {
  return (
    <View style={[styles.linha, style]}>
      <View style={styles.titulo}>
        <Texto variante="subtitulo" numberOfLines={1} style={styles.texto}>
          {titulo}
        </Texto>
        {kanji ? (
          <Texto variante="pequenoForte" cor={colors.textMuted} accessibilityElementsHidden>
            {kanji}
          </Texto>
        ) : null}
      </View>

      {acao ? (
        <Pressable onPress={onAcao} hitSlop={10} accessibilityRole="button">
          <Texto variante="pequenoForte" cor={colors.primary}>
            {acao}
          </Texto>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = criarEstilos(() => ({
  linha: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 28,
    marginBottom: 14,
  },
  titulo: { flex: 1, flexDirection: "row", alignItems: "baseline", gap: 8, minWidth: 0 },
  texto: { flexShrink: 1 },
}));
