import { Text } from "react-native";

import { useFontesCarregadas } from "../../context/FontesContext";
import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { estiloDeFonte, VARIANTES } from "../../theme/typography";

// Quanto a fonte do sistema (acessibilidade) pode aumentar o texto antes de quebrar o layout.
const ESCALA_MAXIMA_DO_SISTEMA = 1.25;

export default function Texto({
  variante = "corpo",
  cor = colors.textPrimary,
  alinhamento,
  style,
  children,
  ...resto
}) {
  const fontesCarregadas = useFontesCarregadas();
  const { fator } = useLayout();
  const definicao = VARIANTES[variante] ?? VARIANTES.corpo;

  const estilo = {
    ...estiloDeFonte(definicao, fontesCarregadas),
    fontSize: Math.round(definicao.tamanho * fator * 10) / 10,
    lineHeight: Math.round(definicao.altura * fator),
    letterSpacing: definicao.espacamento,
    textTransform: definicao.caixaAlta ? "uppercase" : undefined,
    color: cor,
    textAlign: alinhamento,
  };

  return (
    <Text maxFontSizeMultiplier={ESCALA_MAXIMA_DO_SISTEMA} {...resto} style={[estilo, style]}>
      {children}
    </Text>
  );
}
