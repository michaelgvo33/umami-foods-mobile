import { Animated, Image, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { sombraFlutuante } from "../../theme/layout";
import { iniciais } from "../../utils/format";
import Pressionavel from "../efeitos/Pressionavel";
import Icon from "../ui/Icon";
import Texto from "../ui/Texto";

const AVATAR = 104;

export default function CabecalhoPerfil({ nome, email, foto, enviando, onAlterarFoto, rolagem }) {
  const avatar = rolagem
    ? {
        transform: [
          {
            scale: rolagem.interpolate({
              inputRange: [-200, 0, 220],
              outputRange: [1.15, 1, 0.82],
              extrapolate: "clamp",
            }),
          },
        ],
      }
    : null;

  return (
    <View style={styles.bloco}>
      <Texto variante="corpoForte" alinhamento="center" accessibilityRole="header">
        Meu perfil
      </Texto>

      <Animated.View style={[styles.avatarCaixa, avatar]}>
        <View style={styles.aro}>
          <View style={styles.avatar}>
            {foto ? (
              <Image source={{ uri: foto }} style={styles.foto} accessibilityLabel="Sua foto de perfil" />
            ) : (
              <Texto variante="display" cor={colors.white}>
                {iniciais(nome)}
              </Texto>
            )}
          </View>
        </View>
        <Pressionavel
          onPress={onAlterarFoto}
          disabled={enviando}
          escala={0.85}
          escalaHover={1.1}
          style={[styles.camera, enviando && styles.enviando]}
          accessibilityRole="button"
          accessibilityLabel={foto ? "Alterar foto de perfil" : "Adicionar foto de perfil"}
          hitSlop={8}
        >
          <Icon name="camera" size={17} color={colors.primary} strokeWidth={2.2} />
        </Pressionavel>
      </Animated.View>

      <Texto variante="titulo" alinhamento="center" numberOfLines={1} style={styles.nome}>
        {nome}
      </Texto>
      <Texto variante="pequeno" cor={colors.textMuted} alinhamento="center" numberOfLines={1} style={styles.email}>
        {email}
      </Texto>
    </View>
  );
}

const styles = criarEstilos(() => ({
  bloco: {
    paddingTop: 14,
    paddingBottom: 18,
    paddingHorizontal: 20,
    alignItems: "center",
    overflow: "hidden",
  },
  avatarCaixa: { marginTop: 20 },
  aro: {
    width: AVATAR + 8,
    height: AVATAR + 8,
    borderRadius: (AVATAR + 8) / 2,
    padding: 4,
    backgroundColor: colors.escuro ? "rgba(255, 255, 255, 0.14)" : "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.bordaVidro,
    ...sombraFlutuante(colors.sombraMarca, 12, 30),
  },
  avatar: {
    flex: 1,
    borderRadius: AVATAR / 2,
    backgroundColor: colors.primaryFundo,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  foto: { width: "100%", height: "100%" },
  camera: {
    position: "absolute",
    right: -2,
    bottom: 2,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.escuro ? "#2A2123" : "#FFFFFF",
    borderWidth: 1,
    borderColor: colors.bordaVidro,
    alignItems: "center",
    justifyContent: "center",
    ...sombraFlutuante("rgba(22, 17, 15, 0.25)", 4, 10),
  },
  enviando: { opacity: 0.6 },
  nome: { marginTop: 14 },
  email: {},
}));
