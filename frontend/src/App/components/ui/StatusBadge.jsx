import { View } from "react-native";

import colors from "../../theme/colors";
import { raio } from "../../theme/layout";
import { semAcentos } from "../../utils/texto";
import Texto from "./Texto";
import { criarEstilos } from "../../theme/estilos";

const PALETAS = {
  pendente: { fundo: "#FEF3C7", texto: "#92400E" },
  confirmado: { fundo: "#DBEAFE", texto: "#1E40AF" },
  "em preparo": { fundo: "#EDE9FE", texto: "#5B21B6" },
  enviado: { fundo: "#CFFAFE", texto: "#155E75" },
  entregue: { fundo: "#DCFCE7", texto: "#166534" },
  cancelado: { fundo: "#FDECEC", texto: "#A11B1B" },
};
const PADRAO = { fundo: "#F1F1F4", texto: "#3F3F46" };

const ESCURO = {
  pendente: { fundo: "rgba(255, 183, 3, 0.16)", texto: "#FFD166" },
  confirmado: { fundo: "rgba(96, 165, 250, 0.16)", texto: "#93C5FD" },
  "em preparo": { fundo: "rgba(167, 139, 250, 0.18)", texto: "#C4B5FD" },
  enviado: { fundo: "rgba(34, 211, 238, 0.16)", texto: "#67E8F9" },
  entregue: { fundo: "rgba(61, 220, 132, 0.16)", texto: "#86EFAC" },
  cancelado: { fundo: "rgba(255, 90, 95, 0.16)", texto: "#FCA5A5" },
};
const PADRAO_ESCURO = { fundo: "rgba(255, 255, 255, 0.10)", texto: "#E0C6BE" };

export default function StatusBadge({ status }) {
  const chave = semAcentos(status).trim();
  const paleta = colors.escuro ? (ESCURO[chave] ?? PADRAO_ESCURO) : (PALETAS[chave] ?? PADRAO);

  return (
    <View style={[styles.selo, { backgroundColor: paleta.fundo }]}>
      <Texto variante="legendaForte" cor={paleta.texto} numberOfLines={1}>
        {status}
      </Texto>
    </View>
  );
}

const styles = criarEstilos(() => ({
  selo: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: raio.pilula, alignSelf: "flex-start" },
}));
