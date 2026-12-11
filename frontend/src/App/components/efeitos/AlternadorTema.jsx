import { useEffect } from "react";
import { Animated } from "react-native";

import { useTema } from "../../context/TemaContext";
import { NATIVO, useValor } from "../../hooks/useAnimacao";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { superficie } from "../../theme/layout";
import { useDentroDoCartao } from "../ui/Cartao";
import Icon from "../ui/Icon";
import Pressionavel from "./Pressionavel";

export default function AlternadorTema({ variante = "padrao", style }) {
  const { escuro, alternar } = useTema();
  const noCartao = useDentroDoCartao();
  const giro = useValor(0);

  useEffect(() => {
    Animated.spring(giro, { toValue: 1, useNativeDriver: NATIVO, bounciness: 10, speed: 10 }).start();
  }, [giro]);

  const rotate = giro.interpolate({ inputRange: [0, 1], outputRange: ["-120deg", "0deg"] });
  const sobreCor = variante === "sobreCor";

  return (
    <Pressionavel
      onPress={alternar}
      escala={0.86}
      escalaHover={1.08}
      style={[styles.botao, sobreCor ? styles.sobreCor : noCartao ? styles.noCartao : styles.padrao, style]}
      accessibilityRole="switch"
      accessibilityState={{ checked: escuro }}
      accessibilityLabel="Tema escuro"
      hitSlop={6}
    >
      <Animated.View style={{ transform: [{ rotate }] }}>
        <Icon
          name={escuro ? "moon" : "sun"}
          size={19}
          strokeWidth={2.2}
          color={sobreCor ? colors.white : colors.textPrimary}
          fill={escuro ? (sobreCor ? colors.white : colors.textPrimary) : "none"}
        />
      </Animated.View>
    </Pressionavel>
  );
}

const styles = criarEstilos(() => ({
  botao: { width: 46, height: 46, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  padrao: superficie(colors),
  noCartao: { backgroundColor: colors.campoNoCartao },
  sobreCor: { backgroundColor: colors.sobreCorFundo },
}));
