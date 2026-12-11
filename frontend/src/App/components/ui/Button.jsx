import { ActivityIndicator, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, superficie } from "../../theme/layout";
import Pressionavel from "../efeitos/Pressionavel";
import Icon from "./Icon";
import Texto from "./Texto";

const CORES = () => ({
  primary: { fundo: colors.primaryFundo, texto: colors.sobrePrimario },
  tinta: { fundo: colors.tinta, texto: colors.textoSobreTinta },
  suave: { fundo: colors.primarySoft, texto: colors.textoSobreSoft },
  outline: { fundo: colors.cartao, texto: colors.textPrimary },
  ghost: { fundo: "transparent", texto: colors.primary },
});

export default function Button({
  textButton,
  onPress,
  loading = false,
  disabled = false,
  variant = "primary",
  icone,
  iconeInicio,
  detalhe,
  style,
}) {
  const bloqueado = disabled || loading;
  const cores = CORES()[variant] ?? CORES().primary;

  return (
    <Pressionavel
      style={[
        styles.botao,
        { backgroundColor: cores.fundo },
        variant === "outline" && styles.outline,
        variant === "ghost" && styles.ghost,
        bloqueado && styles.bloqueado,
        style,
      ]}
      onPress={onPress}
      disabled={bloqueado}
      accessibilityRole="button"
      accessibilityLabel={detalhe ? `${textButton}, ${detalhe}` : undefined}
      accessibilityState={{ disabled: bloqueado, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={cores.texto} />
      ) : (
        <View style={styles.conteudo}>
          {iconeInicio ? <Icon name={iconeInicio} size={18} color={cores.texto} strokeWidth={2.4} /> : null}
          <View style={styles.textos}>
            <Texto variante="botao" cor={cores.texto} alinhamento="center" numberOfLines={1}>
              {textButton || "Enviar"}
            </Texto>
            {detalhe ? (
              <Texto
                variante="legendaForte"
                cor={cores.texto}
                alinhamento="center"
                numberOfLines={1}
                style={styles.detalhe}
              >
                {detalhe}
              </Texto>
            ) : null}
          </View>
          {icone ? <Icon name={icone} size={17} color={cores.texto} strokeWidth={2.4} /> : null}
        </View>
      )}
    </Pressionavel>
  );
}

const styles = criarEstilos(() => ({
  botao: {
    minHeight: 54,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: raio.md,
    borderCurve: "continuous",
    alignItems: "center",
    justifyContent: "center",
  },
  conteudo: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8, maxWidth: "100%" },
  outline: { ...superficie(colors, colors.cartao), borderColor: colors.border },
  ghost: { minHeight: 44, paddingVertical: 10 },
  bloqueado: { opacity: 0.5 },
  textos: { flexShrink: 1 },
  detalhe: { opacity: 0.85 },
}));
