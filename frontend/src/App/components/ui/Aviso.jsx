import { useEffect } from "react";
import { Animated, Pressable, View } from "react-native";

import { NATIVO, useValor } from "../../hooks/useAnimacao";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, sombraFlutuante } from "../../theme/layout";
import Icon from "./Icon";
import Texto from "./Texto";

const DURACAO = 3800;

export default function Aviso({ aviso, onFechar, style }) {
  const entrada = useValor(0);
  const id = aviso?.id;

  useEffect(() => {
    if (!id) return undefined;
    entrada.setValue(0);
    Animated.spring(entrada, { toValue: 1, useNativeDriver: NATIVO, bounciness: 8, speed: 14 }).start();
    const timer = setTimeout(() => {
      Animated.timing(entrada, { toValue: 0, duration: 220, useNativeDriver: NATIVO }).start(() => onFechar?.());
    }, DURACAO);
    return () => clearTimeout(timer);
  }, [id, entrada, onFechar]);

  if (!aviso) return null;

  const erro = aviso.tipo === "erro";
  const translateY = entrada.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });

  return (
    <Animated.View
      style={[styles.aviso, erro && styles.avisoErro, { opacity: entrada, transform: [{ translateY }] }, style]}
      accessibilityLiveRegion="polite"
      accessibilityRole={erro ? "alert" : "text"}
    >
      <View style={[styles.icone, erro && styles.iconeErro]}>
        <Icon name={erro ? "info" : "check"} size={15} color={colors.white} strokeWidth={2.8} />
      </View>
      <Texto variante="pequenoForte" cor={colors.textoSobreTinta} numberOfLines={2} style={styles.texto}>
        {aviso.mensagem}
      </Texto>
      {aviso.acao ? (
        <Pressable onPress={aviso.onAcao} hitSlop={10} accessibilityRole="button">
          <Texto variante="pequenoForte" cor={colors.escuro ? colors.primaryFundo : colors.white} style={styles.acao}>
            {aviso.acao}
          </Texto>
        </Pressable>
      ) : null}
    </Animated.View>
  );
}

const styles = criarEstilos(() => ({
  aviso: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingLeft: 12,
    paddingRight: 16,
    borderRadius: raio.lg,
    backgroundColor: colors.tinta,
    ...sombraFlutuante("rgba(22, 17, 15, 0.3)", 10, 24),
  },
  avisoErro: { backgroundColor: colors.escuro ? colors.errorBackground : colors.errorText },
  icone: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.sucessoFundo,
    alignItems: "center",
    justifyContent: "center",
  },
  iconeErro: { backgroundColor: colors.primaryFundo },
  texto: { flex: 1 },
  acao: { textDecorationLine: "underline" },
}));
