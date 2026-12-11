import { ActivityIndicator, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import Button from "./Button";
import Icon from "./Icon";
import Texto from "./Texto";

export function Carregando({ texto = "Carregando..." }) {
  return (
    <View style={styles.centro} accessibilityRole="progressbar">
      <ActivityIndicator color={colors.primary} />
      <Texto variante="pequeno" cor={colors.textMuted} alinhamento="center" style={styles.apoio}>
        {texto}
      </Texto>
    </View>
  );
}

function Ilustracao({ icone, grande = false }) {
  return (
    <View style={[styles.aro, grande && styles.aroGrande]}>
      <View style={[styles.miolo, grande && styles.mioloGrande]}>
        <Icon name={icone} size={grande ? 44 : 30} color={colors.primary} strokeWidth={2} />
      </View>
    </View>
  );
}

export function ErroTela({ mensagem, onTentarNovamente }) {
  return (
    <View style={styles.centro}>
      <Ilustracao icone="wifi-off" grande />
      <Texto variante="titulo" alinhamento="center" accessibilityRole="header">
        Não foi possível carregar
      </Texto>
      <Texto variante="corpo" cor={colors.textMuted} alinhamento="center" style={styles.apoio}>
        {mensagem || "Confira sua internet e tente de novo em alguns instantes."}
      </Texto>
      {onTentarNovamente ? (
        <Button
          textButton="Tentar de novo"
          iconeInicio="refresh-cw"
          onPress={onTentarNovamente}
          style={styles.botao}
        />
      ) : null}
    </View>
  );
}

export function EstadoVazio({ icone = "cart", titulo, descricao, textoBotao, onPressBotao }) {
  return (
    <View style={styles.centro}>
      <Ilustracao icone={icone} />
      <Texto variante="subtitulo" alinhamento="center">
        {titulo}
      </Texto>
      {descricao ? (
        <Texto variante="pequeno" cor={colors.textMuted} alinhamento="center" style={styles.apoio}>
          {descricao}
        </Texto>
      ) : null}
      {textoBotao ? <Button textButton={textoBotao} onPress={onPressBotao} style={styles.botao} /> : null}
    </View>
  );
}

const styles = criarEstilos(() => ({
  centro: { flexGrow: 1, alignItems: "center", justifyContent: "center", paddingVertical: 48, paddingHorizontal: 24 },
  aro: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
  },
  aroGrande: { width: 152, height: 152, borderRadius: 76, marginBottom: 22 },
  miolo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.cartao,
    alignItems: "center",
    justifyContent: "center",
  },
  mioloGrande: { width: 100, height: 100, borderRadius: 50, boxShadow: "0 10px 30px rgba(207, 35, 66, 0.18)" },
  apoio: { marginTop: 6, maxWidth: 300 },
  botao: { marginTop: 22, alignSelf: "center", width: "100%", maxWidth: 320 },
}));
