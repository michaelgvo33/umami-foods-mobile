import { useEffect } from "react";
import { Animated, View } from "react-native";

import { Entrada } from "../../components/efeitos";
import Logo from "../../components/marca/Logo";
import Texto from "../../components/ui/Texto";
import { NATIVO, useMovimentoReduzido, useValor } from "../../hooks/useAnimacao";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";

export default function SplashScreen() {
  const surgir = useValor(0);
  const reduzido = useMovimentoReduzido();

  useEffect(() => {
    Animated.timing(surgir, { toValue: 1, duration: reduzido ? 0 : 1100, useNativeDriver: NATIVO }).start();
  }, [surgir, reduzido]);

  const kanji = {
    opacity: surgir,
    transform: [{ scale: surgir.interpolate({ inputRange: [0, 1], outputRange: [1.25, 1] }) }],
  };

  return (
    <View style={styles.tela}>
      <Animated.Text style={[styles.kanji, kanji]} allowFontScaling={false} accessibilityElementsHidden>
        旨
      </Animated.Text>

      <View style={styles.centro} pointerEvents="none">
        <Entrada distancia={24} duracao={700}>
          <Logo tamanho={76} vertical />
        </Entrada>
        <Entrada atraso={350} duracao={600} style={styles.rodape}>
          <Texto variante="pequenoMedio" cor={colors.textSecondary} alinhamento="center" style={styles.frase}>
            Distribuidora de produtos orientais
          </Texto>
        </Entrada>
      </View>
    </View>
  );
}

const styles = criarEstilos(() => ({
  tela: {
    flex: 1,
    backgroundColor: colors.appBackground,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  kanji: {
    position: "absolute",
    fontSize: 340,
    lineHeight: 400,
    fontWeight: "800",
    color: colors.primarySoft,
  },
  centro: { alignItems: "center", justifyContent: "center", padding: 32 },
  rodape: { marginTop: 18 },
  frase: {},
}));
