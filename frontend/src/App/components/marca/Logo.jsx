import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import Texto from "../ui/Texto";
import LogoMarca from "./LogoMarca";

export default function Logo({ tamanho = 44, vertical = false, sobreCor = false, style }) {
  return (
    <View
      style={[vertical ? styles.vertical : styles.horizontal, style]}
      accessibilityRole="header"
      accessibilityLabel="Umami Foods"
    >
      <LogoMarca size={tamanho} />
      <View style={vertical && styles.textosCentro}>
        <Texto variante="marca" cor={sobreCor ? colors.white : colors.textPrimary}>
          UMAMI FOODS
        </Texto>
        <Texto variante="legenda" cor={sobreCor ? colors.textoSobreVinho : colors.textMuted} style={styles.japones}>
          うまみフーズ
        </Texto>
      </View>
    </View>
  );
}

const styles = criarEstilos(() => ({
  horizontal: { flexDirection: "row", alignItems: "center", gap: 12 },
  vertical: { alignItems: "center", gap: 14 },
  textosCentro: { alignItems: "center" },
  japones: { letterSpacing: 2, marginTop: 2 },
}));
