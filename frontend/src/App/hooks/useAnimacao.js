import { useEffect, useState } from "react";
import { AccessibilityInfo, Animated, Platform } from "react-native";

// No celular as animações rodam na thread nativa (mais suaves); no navegador o React Native Web não tem
// essa thread, então rodam em JavaScript.
export const NATIVO = Platform.OS !== "web";

export function useValor(inicial = 0) {
  const [valor] = useState(() => new Animated.Value(inicial));
  return valor;
}

export function useMovimentoReduzido() {
  const [reduzido, setReduzido] = useState(false);

  useEffect(() => {
    let ativo = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((valor) => ativo && setReduzido(Boolean(valor)))
      .catch(() => {});
    const inscricao = AccessibilityInfo.addEventListener?.("reduceMotionChanged", (valor) =>
      setReduzido(Boolean(valor)),
    );
    return () => {
      ativo = false;
      inscricao?.remove?.();
    };
  }, []);

  return reduzido;
}
