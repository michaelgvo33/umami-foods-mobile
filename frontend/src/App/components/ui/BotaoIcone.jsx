import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { superficie } from "../../theme/layout";
import Pressionavel from "../efeitos/Pressionavel";
import Icon from "./Icon";
import Texto from "./Texto";

export default function BotaoIcone({
  icone,
  onPress,
  badge = 0,
  label,
  ativo = false,
  flutuante = false,
  variante,
  tamanho = 44,
  style,
}) {
  const tipo = variante ?? (flutuante ? "branco" : "padrao");
  const corIcone = ativo ? colors.primary : tipo === "sobreCor" ? colors.white : colors.textPrimary;
  const tamanhoIcone = Math.round(tamanho * 0.43);

  return (
    <Pressionavel
      onPress={onPress}
      escala={0.86}
      escalaHover={1.08}
      style={[
        styles.botao,
        styles[tipo],
        // Sobre fotos o botão é redondo; no fundo da tela, quadrado arredondado como no design.
        { width: tamanho, height: tamanho, borderRadius: tipo === "branco" ? tamanho / 2 : Math.round(tamanho * 0.35) },
        style,
      ]}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
    >
      <Icon
        name={icone}
        size={tamanhoIcone}
        color={corIcone}
        fill={ativo ? colors.primary : "none"}
        strokeWidth={2.2}
      />

      {badge > 0 ? (
        <View style={styles.badge}>
          <Texto variante="legendaForte" cor={colors.sobrePrimario} style={styles.badgeTexto}>
            {badge > 99 ? "99+" : badge}
          </Texto>
        </View>
      ) : null}
    </Pressionavel>
  );
}

const styles = criarEstilos(() => ({
  botao: { alignItems: "center", justifyContent: "center" },
  padrao: superficie(colors, colors.cartao),
  sobreCor: { backgroundColor: colors.sobreCorFundo },
  branco: {
    backgroundColor: colors.escuro ? "rgba(28, 28, 33, 0.92)" : "#FFFFFF",
    boxShadow: "0 6px 18px rgba(0, 0, 0, 0.18)",
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -3,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: colors.background,
    backgroundColor: colors.primaryFundo,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeTexto: { fontSize: 10, lineHeight: 13 },
}));
