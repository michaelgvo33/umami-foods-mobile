import { Modal, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Button from "./Button";
import Icon from "./Icon";
import Texto from "./Texto";

// Confirmação para ações que não têm volta (ex.: cancelar pedido), em folha que sobe do rodapé.
// Substitui o Alert do React Native, que no navegador vira a caixa "confirm" do sistema.
export default function ConfirmarAcao({
  visivel,
  titulo,
  mensagem,
  textoConfirmar = "Confirmar",
  textoVoltar = "Voltar",
  ocupado = false,
  onConfirmar,
  onVoltar,
}) {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visivel} transparent animationType="slide" onRequestClose={onVoltar} statusBarTranslucent>
      <View style={styles.fundo}>
        <Pressable style={styles.fora} onPress={onVoltar} accessibilityLabel={textoVoltar} />
        <View
          style={[styles.folha, { paddingBottom: 24 + insets.bottom }]}
          accessibilityViewIsModal
          accessibilityRole="alert"
        >
          <View style={styles.icone}>
            <Icon name="alert-triangle" size={28} color={colors.primary} strokeWidth={2.2} />
          </View>
          <Texto variante="titulo" accessibilityRole="header">
            {titulo}
          </Texto>
          {mensagem ? (
            <Texto variante="corpo" cor={colors.textMuted}>
              {mensagem}
            </Texto>
          ) : null}
          <View style={styles.botoes}>
            <Button
              textButton={textoVoltar}
              variant="outline"
              onPress={onVoltar}
              disabled={ocupado}
              style={styles.flex}
            />
            <Button textButton={textoConfirmar} onPress={onConfirmar} loading={ocupado} style={styles.flex} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = criarEstilos(() => ({
  fundo: { flex: 1, justifyContent: "flex-end", backgroundColor: colors.overlay },
  fora: { flex: 1 },
  folha: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    gap: 10,
    paddingTop: 24,
    paddingHorizontal: 20,
    borderTopLeftRadius: raio.xl,
    borderTopRightRadius: raio.xl,
    backgroundColor: colors.cartao,
  },
  icone: {
    width: 56,
    height: 56,
    borderRadius: 28,
    marginBottom: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  botoes: { flexDirection: "row", gap: 10, marginTop: 10 },
  flex: { flex: 1 },
}));
