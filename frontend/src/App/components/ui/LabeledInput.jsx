import { useState } from "react";
import { ActivityIndicator, Pressable, TextInput, View } from "react-native";

import { useFontesCarregadas } from "../../context/FontesContext";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, TOQUE_MINIMO } from "../../theme/layout";
import { estiloDeFonte, VARIANTES } from "../../theme/typography";
import { useDentroDoCartao } from "./Cartao";
import Icon from "./Icon";
import Texto from "./Texto";

export default function LabeledInput({
  label,
  error,
  ajuda,
  carregando = false,
  inputRef,
  containerStyle,
  labelStyle,
  style,
  alternarSenha = false,
  secureTextEntry,
  multiline,
  onFocus,
  onBlur,
  ...inputProps
}) {
  const [oculta, setOculta] = useState(true);
  const [focado, setFocado] = useState(false);
  const noCartao = useDentroDoCartao();
  const fontesCarregadas = useFontesCarregadas();
  const comAlternancia = alternarSenha && secureTextEntry;
  const comIcone = comAlternancia || carregando;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <Texto variante="pequenoForte" cor={colors.label} style={[styles.rotulo, labelStyle]}>
          {label}
        </Texto>
      ) : null}

      <View>
        <TextInput
          ref={inputRef}
          style={[
            styles.campo,
            noCartao && styles.campoNoCartao,
            estiloDeFonte(VARIANTES.corpo, fontesCarregadas),
            multiline && styles.multilinha,
            comIcone && styles.campoComIcone,
            focado && styles.campoFocado,
            error && styles.campoComErro,
            style,
          ]}
          onFocus={(e) => {
            setFocado(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocado(false);
            onBlur?.(e);
          }}
          placeholderTextColor={colors.placeholder}
          autoCorrect={false}
          maxFontSizeMultiplier={1.25}
          multiline={multiline}
          secureTextEntry={comAlternancia ? oculta : secureTextEntry}
          accessibilityLabel={inputProps.accessibilityLabel ?? label}
          {...inputProps}
        />

        {carregando ? <ActivityIndicator style={styles.carregando} color={colors.primary} /> : null}

        {comAlternancia ? (
          <Pressable
            style={styles.olho}
            onPress={() => setOculta((valor) => !valor)}
            accessibilityRole="button"
            accessibilityLabel={oculta ? "Mostrar senha" : "Ocultar senha"}
          >
            <Icon name={oculta ? "eye" : "eye-off"} size={20} color={colors.textSecondary} />
          </Pressable>
        ) : null}
      </View>

      {error ? (
        <Texto variante="legenda" cor={colors.error} style={styles.mensagem}>
          {error}
        </Texto>
      ) : ajuda ? (
        <Texto variante="legenda" cor={colors.textMuted} style={styles.mensagem}>
          {ajuda}
        </Texto>
      ) : null}
    </View>
  );
}

const styles = criarEstilos(() => ({
  wrapper: { width: "100%", marginBottom: 16 },
  rotulo: { marginBottom: 8 },
  campo: {
    minHeight: 54,
    backgroundColor: colors.inputBackground,
    borderRadius: raio.md,
    borderColor: colors.inputBorder,
    borderWidth: 1.5,
    color: colors.textPrimary,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  multilinha: { minHeight: 120, textAlignVertical: "top" },
  campoComIcone: { paddingRight: 56 },
  campoNoCartao: { backgroundColor: colors.campoNoCartao },
  campoFocado: { borderColor: colors.primary, backgroundColor: colors.superficie },
  campoComErro: { borderColor: colors.error },
  carregando: { position: "absolute", right: 16, top: 18 },
  olho: {
    position: "absolute",
    right: 5,
    top: 5,
    width: TOQUE_MINIMO,
    height: TOQUE_MINIMO,
    borderRadius: raio.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  mensagem: { marginTop: 4 },
}));
