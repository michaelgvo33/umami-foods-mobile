import { View } from "react-native";

import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import BotaoIcone from "./BotaoIcone";
import Texto from "./Texto";

export default function Cabecalho({ titulo, subtitulo, onVoltar, acoes }) {
  const { margem } = useLayout();

  return (
    <View style={[styles.faixa, { paddingHorizontal: margem }]}>
      {onVoltar ? <BotaoIcone icone="chevron-left" onPress={onVoltar} label="Voltar" /> : null}

      <View style={styles.textos}>
        {subtitulo ? (
          <Texto variante="pequeno" cor={colors.textMuted} numberOfLines={1}>
            {subtitulo}
          </Texto>
        ) : null}
        <Texto variante="titulo" numberOfLines={2} accessibilityRole="header">
          {titulo}
        </Texto>
      </View>

      {acoes ? <View style={styles.acoes}>{acoes}</View> : null}
    </View>
  );
}

const styles = criarEstilos(() => ({
  faixa: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingTop: 10,
    paddingBottom: 12,
  },
  textos: { flex: 1, minWidth: 0 },
  acoes: { flexDirection: "row", gap: 10 },
}));
