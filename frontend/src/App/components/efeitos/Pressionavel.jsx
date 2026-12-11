import { Animated, Pressable } from "react-native";

import { NATIVO, useValor } from "../../hooks/useAnimacao";

const PressableAnimado = Animated.createAnimatedComponent(Pressable);

export default function Pressionavel({
  escala = 0.96,
  escalaHover = 1.02,
  style,
  children,
  disabled,
  onPressIn,
  onPressOut,
  onHoverIn,
  onHoverOut,
  ...resto
}) {
  const tamanho = useValor(1);

  const mola = (para, quique) =>
    Animated.spring(tamanho, {
      toValue: para,
      useNativeDriver: NATIVO,
      speed: 28,
      bounciness: quique,
    }).start();

  return (
    <PressableAnimado
      {...resto}
      disabled={disabled}
      onPressIn={(e) => {
        mola(escala, 0);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        mola(1, 12);
        onPressOut?.(e);
      }}
      onHoverIn={(e) => {
        if (!disabled) mola(escalaHover, 6);
        onHoverIn?.(e);
      }}
      onHoverOut={(e) => {
        mola(1, 6);
        onHoverOut?.(e);
      }}
      style={[style, { transform: [{ scale: tamanho }] }]}
    >
      {children}
    </PressableAnimado>
  );
}
