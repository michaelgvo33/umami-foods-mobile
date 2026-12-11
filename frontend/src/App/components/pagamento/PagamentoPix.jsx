import * as Clipboard from "expo-clipboard";
import { useMemo, useState } from "react";
import { Pressable, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { formatarMoeda } from "../../utils/format";
import { detectarTipoChave, gerarCodigoPixDemonstracao } from "../../utils/pix";
import Icon from "../ui/Icon";
import LabeledInput from "../ui/LabeledInput";
import Texto from "../ui/Texto";
import QrCodeDemonstracao from "./QrCodeDemonstracao";

// Área do PIX (demonstração): a pessoa digita a chave PIX dela (para identificação e devolução) e vê
// o QR Code e o código "copia e cola" do valor do pedido. Nenhum pagamento real é gerado.
export default function PagamentoPix({ chave, onChangeChave, erro, valor }) {
  const [copiado, setCopiado] = useState(false);
  const tipo = detectarTipoChave(chave);
  const codigo = useMemo(() => gerarCodigoPixDemonstracao(valor), [valor]);

  async function copiar() {
    try {
      await Clipboard.setStringAsync(codigo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch {
      setCopiado(false);
    }
  }

  return (
    <View style={styles.caixa}>
      <LabeledInput
        label="Sua chave PIX"
        placeholder="CPF, e-mail ou celular"
        value={chave}
        onChangeText={onChangeChave}
        autoCapitalize="none"
        error={erro}
        ajuda={tipo ? `Chave identificada: ${tipo}` : "Usada para identificar o pagamento e para devoluções."}
      />

      <View style={styles.qr}>
        <QrCodeDemonstracao codigo={codigo} />
        <View style={styles.qrTextos}>
          <Texto variante="corpoForte">{`Pague ${formatarMoeda(valor)}`}</Texto>
          <Texto variante="pequeno" cor={colors.textSecondary}>
            Escaneie o QR Code ou copie o código no app do seu banco.
          </Texto>
        </View>
      </View>

      <Pressable
        style={styles.copiaECola}
        onPress={copiar}
        accessibilityRole="button"
        accessibilityLabel="Copiar código PIX"
      >
        <Texto variante="legenda" cor={colors.textSecondary} numberOfLines={1} style={styles.codigo}>
          {codigo}
        </Texto>
        <Icon name={copiado ? "check" : "copy"} size={16} color={copiado ? colors.success : colors.primary} />
        <Texto variante="pequenoForte" cor={copiado ? colors.success : colors.primary}>
          {copiado ? "Copiado" : "Copiar"}
        </Texto>
      </Pressable>

      <View style={styles.aviso}>
        <Icon name="info" size={14} color={colors.textMuted} />
        <Texto variante="legenda" cor={colors.textMuted} style={styles.avisoTexto}>
          Ambiente de demonstração: este código não gera cobrança.
        </Texto>
      </View>
    </View>
  );
}

const styles = criarEstilos(() => ({
  caixa: { gap: 4 },
  qr: { alignItems: "center", gap: 12, padding: 16, borderRadius: raio.md, backgroundColor: colors.appBackground },
  qrTextos: { alignItems: "center", gap: 2 },
  copiaECola: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 10,
    padding: 12,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: colors.campoNoCartao,
    backgroundColor: colors.campoNoCartao,
  },
  codigo: { flex: 1, minWidth: 0 },
  aviso: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 10 },
  avisoTexto: { flex: 1 },
}));
