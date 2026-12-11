import { useEffect } from "react";
import { Animated, Easing } from "react-native";

import { NATIVO, useMovimentoReduzido, useValor } from "../../hooks/useAnimacao";

export default function Entrada({ atraso = 0, distancia = 22, duracao = 520, style, onLayout, children }) {
  const reduzido = useMovimentoReduzido();
  const progresso = useValor(0);

  useEffect(() => {
    const animacao = Animated.timing(progresso, {
      toValue: 1,
      duration: reduzido ? 0 : duracao,
      delay: reduzido ? 0 : atraso,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVO,
    });
    animacao.start();
    return () => animacao.stop();
  }, [progresso, atraso, duracao, reduzido]);

  return (
    <Animated.View
      onLayout={onLayout}
      style={[
        style,
        {
          opacity: progresso,
          transform: [{ translateY: progresso.interpolate({ inputRange: [0, 1], outputRange: [distancia, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}
