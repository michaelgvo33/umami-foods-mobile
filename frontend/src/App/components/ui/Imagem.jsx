import { useState } from "react";
import { Animated, Easing, PixelRatio, StyleSheet, View } from "react-native";

import { NATIVO, useValor } from "../../hooks/useAnimacao";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { fotoLocal, urlNoTamanho, urlValida } from "../../utils/imagens";
import Icon from "./Icon";

const LARGURA_MAXIMA_PX = 1600;
// Arredonda a medida da caixa: pequenas variações de layout não baixam a foto de novo.
const arredondar = (valor) => Math.max(10, Math.round(valor / 10) * 10);

export default function Imagem({ uri, larguraExibida = 400, style, resizeMode = "cover", children }) {
  // Guarda QUAL endereço falhou: ao trocar de foto, a nova tenta carregar normalmente.
  const [uriComFalha, setUriComFalha] = useState(null);
  const [caixa, setCaixa] = useState(null);
  const surgir = useValor(0);

  const local = fotoLocal(uri);
  const temFoto = (Boolean(local) || urlValida(uri)) && uriComFalha !== uri;
  const densidade = PixelRatio.get();
  const largura = Math.min((caixa?.largura ?? Math.max(larguraExibida, 120)) * densidade, LARGURA_MAXIMA_PX);
  const altura = caixa ? Math.round((largura / caixa.largura) * caixa.altura) : undefined;

  const aoMedir = (e) => {
    const { width, height } = e.nativeEvent.layout;
    if (width <= 0 || height <= 0) return;
    const nova = { largura: arredondar(width), altura: arredondar(height) };
    setCaixa((atual) => (atual?.largura === nova.largura && atual?.altura === nova.altura ? atual : nova));
  };

  const aoCarregar = () =>
    Animated.timing(surgir, {
      toValue: 1,
      duration: local ? 260 : 420,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: NATIVO,
    }).start();

  return (
    <View style={[styles.caixa, style]} onLayout={aoMedir}>
      {temFoto && (local || caixa) ? (
        <Animated.Image
          source={local ?? { uri: urlNoTamanho(uri, largura, altura) }}
          style={[
            StyleSheet.absoluteFill,
            // Tamanho explícito: a foto embutida traz 560×560 e, sem isto, sairia nesse tamanho (cortada).
            styles.encher,
            {
              opacity: surgir,
              transform: [{ scale: surgir.interpolate({ inputRange: [0, 1], outputRange: [1.06, 1] }) }],
            },
          ]}
          resizeMode={resizeMode}
          onLoad={aoCarregar}
          onError={() => setUriComFalha(uri)}
          accessibilityIgnoresInvertColors
        />
      ) : null}
      {!temFoto ? (
        <View style={styles.reservado}>
          <Icon name="camera" size={22} color={colors.textMuted} strokeWidth={1.5} />
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = criarEstilos(() => ({
  caixa: { backgroundColor: colors.placeholderImagem, overflow: "hidden" },
  reservado: { ...StyleSheet.absoluteFillObject, alignItems: "center", justifyContent: "center" },
  encher: { width: "100%", height: "100%" },
}));
