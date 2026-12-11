import { LinearGradient } from "expo-linear-gradient";
import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Texto from "../ui/Texto";

export default function CartaoVisual({ numero, nome, validade, bandeira, tipo }) {
  return (
    <LinearGradient
      colors={["#2B0A12", colors.primaryDark, colors.primaryFundo]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.cartao}
    >
      <View style={styles.topo}>
        <Texto variante="rotulo" cor="rgba(255,255,255,0.85)">
          {tipo}
        </Texto>
        <Texto variante="corpoForte" cor={colors.white}>
          {bandeira ?? ""}
        </Texto>
      </View>

      <View style={styles.chip} />

      <Texto variante="subtitulo" cor={colors.white} style={styles.numero} numberOfLines={1} adjustsFontSizeToFit>
        {numero || "•••• •••• •••• ••••"}
      </Texto>

      <View style={styles.rodape}>
        <View style={styles.nome}>
          <Texto variante="legenda" cor="rgba(255,255,255,0.7)">
            Nome
          </Texto>
          <Texto variante="pequenoForte" cor={colors.white} numberOfLines={1}>
            {(nome || "Nome impresso").toUpperCase()}
          </Texto>
        </View>
        <View>
          <Texto variante="legenda" cor="rgba(255,255,255,0.7)">
            Validade
          </Texto>
          <Texto variante="pequenoForte" cor={colors.white}>
            {validade || "MM/AA"}
          </Texto>
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = criarEstilos(() => ({
  cartao: {
    borderRadius: raio.lg,
    padding: 18,
    aspectRatio: 1.6,
    justifyContent: "space-between",
    maxWidth: 380,
    width: "100%",
    alignSelf: "center",
  },
  topo: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  chip: { width: 38, height: 28, borderRadius: 6, backgroundColor: "#E9C46A", opacity: 0.9 },
  numero: { letterSpacing: 2 },
  rodape: { flexDirection: "row", justifyContent: "space-between", gap: 16 },
  nome: { flex: 1, minWidth: 0 },
}));
