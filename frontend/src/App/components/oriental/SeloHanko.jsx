import { Text, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import Texto from "../ui/Texto";

// Selo hanko (carimbo japonês) com o desconto: "特価" (tokka = preço especial) e "-13%".
// Os kanji usam a fonte do próprio aparelho (não pesa no app).
export default function SeloHanko({ percentual, tamanho = 58, style }) {
  if (!percentual) return null;

  return (
    <View
      style={[
        styles.selo,
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2, borderWidth: tamanho > 64 ? 3 : 2 },
        style,
      ]}
      accessibilityLabel={`${percentual}% de desconto`}
    >
      <Text style={[styles.kanji, { fontSize: Math.round(tamanho * 0.19) }]} allowFontScaling={false}>
        特価
      </Text>
      <Texto
        variante="pequenoForte"
        cor={colors.white}
        style={{ fontSize: Math.round(tamanho * 0.28), lineHeight: Math.round(tamanho * 0.32) }}
        allowFontScaling={false}
      >
        {`-${percentual}%`}
      </Texto>
    </View>
  );
}

const styles = criarEstilos(() => ({
  selo: {
    backgroundColor: colors.primaryFundo,
    borderColor: colors.white,
    alignItems: "center",
    justifyContent: "center",
    transform: [{ rotate: "-10deg" }],
  },
  kanji: { color: colors.white, fontWeight: "600" },
}));
