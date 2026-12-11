import { Animated, KeyboardAvoidingView, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { espacoDaBarra } from "../../theme/layout";

export default function Tela({
  children,
  cabecalho,
  rodape,
  rolavel = true,
  dentroDasAbas = false,
  corTopo = "transparent",
  fundo = colors.appBackground,
  semMargem = false,
  refreshControl,
  conteudoStyle,
  rolagem,
  refRolagem,
  topoColado = false,
  stickyHeaderIndices,
}) {
  const insets = useSafeAreaInsets();
  const { margem } = useLayout();
  const barra = dentroDasAbas ? espacoDaBarra(insets.bottom) : 0;
  const respiroInferior = rodape ? 24 : dentroDasAbas ? barra + 20 : 24 + insets.bottom;

  const conteudo = rolavel ? (
    <Animated.ScrollView
      ref={refRolagem}
      style={styles.flex}
      onScroll={
        rolagem
          ? Animated.event([{ nativeEvent: { contentOffset: { y: rolagem } } }], {
              useNativeDriver: Platform.OS !== "web",
            })
          : undefined
      }
      scrollEventThrottle={16}
      stickyHeaderIndices={stickyHeaderIndices}
      contentContainerStyle={[
        { paddingHorizontal: semMargem ? 0 : margem, paddingTop: topoColado ? 0 : 16, paddingBottom: respiroInferior },
        styles.crescer,
        conteudoStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={refreshControl}
    >
      {children}
    </Animated.ScrollView>
  ) : (
    <View style={[styles.flex, conteudoStyle]}>{children}</View>
  );

  return (
    <View style={[styles.raiz, { backgroundColor: fundo }]}>
      <View style={{ height: insets.top, backgroundColor: corTopo }} />
      {cabecalho}

      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {conteudo}

        {rodape ? (
          <View
            style={[
              styles.rodape,
              { paddingHorizontal: margem, paddingBottom: (dentroDasAbas ? barra : insets.bottom) + 12 },
            ]}
          >
            {rodape}
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = criarEstilos(() => ({
  raiz: { flex: 1 },
  flex: { flex: 1 },
  crescer: { flexGrow: 1 },
  rodape: { paddingTop: 12 },
}));
