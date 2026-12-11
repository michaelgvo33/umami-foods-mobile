import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Texto from "./Texto";

// Mensagem dentro da tela (erro, sucesso ou informação). Usada no lugar de Alert.alert, que NÃO funciona no navegador.
// Função (e não constante): as cores mudam com o tema claro/escuro.
const paletas = () => ({
  erro: { fundo: colors.errorBackground, borda: colors.errorBorder, texto: colors.errorText },
  sucesso: { fundo: colors.successBackground, borda: colors.successBorder, texto: colors.successText },
  info: { fundo: colors.infoBackground, borda: colors.infoBorder, texto: colors.infoText },
});

export default function FormMessage({ type = "erro", message, style }) {
  if (!message) return null;

  const todas = paletas();
  const paleta = todas[type] ?? todas.erro;

  return (
    <View
      style={[styles.caixa, { backgroundColor: paleta.fundo, borderColor: paleta.borda }, style]}
      accessibilityRole="alert"
    >
      <Texto variante="pequenoMedio" cor={paleta.texto}>
        {message}
      </Texto>
    </View>
  );
}

const styles = criarEstilos(() => ({
  caixa: { padding: 14, borderRadius: raio.md, borderWidth: 1, marginBottom: 12 },
}));
