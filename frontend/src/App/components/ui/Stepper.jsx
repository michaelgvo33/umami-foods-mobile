import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, TOQUE_MINIMO } from "../../theme/layout";
import Pressionavel from "../efeitos/Pressionavel";
import Icon from "./Icon";
import Texto from "./Texto";

function BotaoPasso({ icone, onPress, bloqueado, label, tamanho }) {
  // O hitSlop completa a área de toque até o mínimo quando o botão desenhado é menor (versão compacta).
  const folga = Math.max(0, Math.ceil((TOQUE_MINIMO - tamanho) / 2));

  return (
    <Pressionavel
      onPress={onPress}
      disabled={bloqueado}
      escala={0.85}
      style={[styles.botao, { width: tamanho, height: tamanho }, bloqueado && styles.off]}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={folga}
    >
      <Icon name={icone} size={Math.round(tamanho * 0.4)} color={colors.textPrimary} strokeWidth={2.8} />
    </Pressionavel>
  );
}

export default function Stepper({ valor, onMudar, minimo = 1, maximo, desabilitado = false, compacto = false }) {
  const noMinimo = valor <= minimo;
  const noMaximo = typeof maximo === "number" && valor >= maximo;
  const tamanho = compacto ? 38 : TOQUE_MINIMO;

  return (
    <View style={[styles.caixa, compacto && styles.caixaCompacta]}>
      <BotaoPasso
        icone="minus"
        tamanho={tamanho}
        onPress={() => onMudar(valor - 1)}
        bloqueado={desabilitado || noMinimo}
        label="Diminuir quantidade"
      />
      <Texto
        variante={compacto ? "pequenoForte" : "corpoForte"}
        alinhamento="center"
        style={[styles.valor, compacto && styles.valorCompacto]}
        accessibilityLabel={`Quantidade ${valor}`}
        accessibilityLiveRegion="polite"
      >
        {valor}
      </Texto>
      <BotaoPasso
        icone="plus"
        tamanho={tamanho}
        onPress={() => onMudar(valor + 1)}
        bloqueado={desabilitado || noMaximo}
        label="Aumentar quantidade"
      />
    </View>
  );
}

const styles = criarEstilos(() => ({
  caixa: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 5,
    borderRadius: raio.md,
    backgroundColor: colors.escuro ? colors.cartaoForte : colors.background,
  },
  caixaCompacta: { padding: 3, gap: 2, borderRadius: 14 },
  botao: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: raio.sm,
    backgroundColor: colors.cartao,
  },
  off: { opacity: 0.35 },
  valor: { minWidth: 30, fontSize: 17 },
  valorCompacto: { minWidth: 24, fontSize: 15 },
}));
