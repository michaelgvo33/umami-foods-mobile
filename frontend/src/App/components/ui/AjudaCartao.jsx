import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, superficie } from "../../theme/layout";
import Pressionavel from "../efeitos/Pressionavel";
import Icon from "./Icon";
import Texto from "./Texto";

export default function AjudaCartao({
  onPress,
  titulo = "Dúvidas e suporte",
  texto,
  icone = "headphones",
  compacto = false,
  style,
}) {
  const descricao = texto ?? "Algum problema com um pedido? Fale com a nossa equipe.";

  return (
    <Pressionavel
      onPress={onPress}
      escala={0.98}
      style={[styles.cartao, compacto && styles.compacto, style]}
      accessibilityRole="button"
      accessibilityLabel={titulo}
    >
      <View style={styles.icone}>
        <Icon name={icone} size={20} color={colors.primary} strokeWidth={2.2} />
      </View>
      <View style={styles.textos}>
        <Texto variante="pequenoForte" numberOfLines={2}>
          {titulo}
        </Texto>
        {compacto ? null : (
          <Texto variante="legenda" cor={colors.textMuted} numberOfLines={2}>
            {descricao}
          </Texto>
        )}
      </View>
      <Icon name="chevron-right" size={18} color={colors.textMuted} />
    </Pressionavel>
  );
}

const styles = criarEstilos(() => ({
  cartao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 16,
    borderRadius: raio.lg,
    ...superficie(colors),
  },
  compacto: { paddingVertical: 12 },
  icone: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  textos: { flex: 1, minWidth: 0, gap: 2 },
}));
