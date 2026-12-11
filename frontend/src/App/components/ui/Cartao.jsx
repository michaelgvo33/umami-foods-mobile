import { createContext, useContext } from "react";
import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, superficie } from "../../theme/layout";
import Pressionavel from "../efeitos/Pressionavel";

const DentroDoCartao = createContext(false);
export const useDentroDoCartao = () => useContext(DentroDoCartao);

export default function Cartao({ children, onPress, style, accessibilityLabel }) {
  if (!onPress) {
    return (
      <View style={[styles.cartao, style]}>
        <DentroDoCartao.Provider value>{children}</DentroDoCartao.Provider>
      </View>
    );
  }

  return (
    <Pressionavel
      onPress={onPress}
      escala={0.97}
      style={[styles.cartao, style]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
    >
      <DentroDoCartao.Provider value>{children}</DentroDoCartao.Provider>
    </Pressionavel>
  );
}

const styles = criarEstilos(() => ({
  cartao: {
    ...superficie(colors),
    borderRadius: raio.lg,
    padding: 16,
  },
}));
