import { Pressable, View } from "react-native";

import { MAXIMO_PARCELAS, PARCELA_MINIMA } from "../../config/loja";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { detectarBandeira, formatarNumeroCartao, formatarValidade } from "../../utils/cartao";
import { formatarMoeda } from "../../utils/format";
import { onlyDigits } from "../../utils/masks";
import Icon from "../ui/Icon";
import LabeledInput from "../ui/LabeledInput";
import Texto from "../ui/Texto";
import CartaoVisual from "./CartaoVisual";

export function opcoesDeParcelas(total) {
  const maximo = Math.max(1, Math.min(MAXIMO_PARCELAS, Math.floor(total / PARCELA_MINIMA)));
  return Array.from({ length: maximo }, (_, i) => i + 1);
}

export default function PagamentoCartao({ tipo, cartao, onChange, erro, total }) {
  const bandeira = detectarBandeira(cartao.numero);
  const credito = tipo === "CREDITO";

  return (
    <View style={styles.caixa}>
      <CartaoVisual
        numero={cartao.numero}
        nome={cartao.nome}
        validade={cartao.validade}
        bandeira={bandeira?.nome}
        tipo={credito ? "Crédito" : "Débito"}
      />

      <LabeledInput
        label="Número do cartão"
        placeholder="0000 0000 0000 0000"
        value={cartao.numero}
        onChangeText={(texto) => onChange("numero", formatarNumeroCartao(texto))}
        keyboardType="number-pad"
        maxLength={19}
        containerStyle={styles.primeiro}
      />
      <LabeledInput
        label="Nome impresso no cartão"
        placeholder="Como está no cartão"
        value={cartao.nome}
        onChangeText={(texto) => onChange("nome", texto.replace(/[^\p{L} ]/gu, ""))}
        autoCapitalize="characters"
      />

      <View style={styles.linha}>
        <LabeledInput
          label="Validade"
          placeholder="MM/AA"
          value={cartao.validade}
          onChangeText={(texto) => onChange("validade", formatarValidade(texto))}
          keyboardType="number-pad"
          maxLength={5}
          containerStyle={styles.metade}
        />
        <LabeledInput
          label="CVV"
          placeholder={bandeira?.cvv === 4 ? "0000" : "000"}
          value={cartao.cvv}
          onChangeText={(texto) => onChange("cvv", onlyDigits(texto).slice(0, 4))}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={4}
          containerStyle={styles.metade}
        />
      </View>

      {credito ? (
        <>
          <Texto variante="pequenoForte" cor={colors.label} style={styles.rotulo}>
            Parcelas
          </Texto>
          <View style={styles.parcelas}>
            {opcoesDeParcelas(total).map((n) => {
              const ativa = cartao.parcelas === n;
              return (
                <Pressable
                  key={n}
                  onPress={() => onChange("parcelas", n)}
                  style={[styles.parcela, ativa && styles.parcelaAtiva]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: ativa }}
                >
                  <Texto variante="pequenoForte" cor={ativa ? colors.sobrePrimario : colors.textPrimary}>
                    {`${n}x`}
                  </Texto>
                  <Texto variante="legenda" cor={ativa ? colors.sobrePrimario : colors.textMuted}>
                    {formatarMoeda(total / n)}
                  </Texto>
                </Pressable>
              );
            })}
          </View>
          <Texto variante="legenda" cor={colors.textMuted}>
            Sem juros.
          </Texto>
        </>
      ) : null}

      {erro ? (
        <Texto variante="pequenoMedio" cor={colors.error} style={styles.erro}>
          {erro}
        </Texto>
      ) : null}

      <View style={styles.aviso}>
        <Icon name="lock" size={14} color={colors.textMuted} />
        <Texto variante="legenda" cor={colors.textMuted} style={styles.avisoTexto}>
          Demonstração: os dados do cartão não são enviados nem guardados.
        </Texto>
      </View>
    </View>
  );
}

const styles = criarEstilos(() => ({
  caixa: { gap: 0 },
  primeiro: { marginTop: 16 },
  linha: { flexDirection: "row", gap: 12 },
  metade: { flex: 1, width: undefined },
  rotulo: { marginBottom: 8 },
  parcelas: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 6 },
  parcela: {
    minWidth: 84,
    flexGrow: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: raio.md,
    borderWidth: 1,
    borderColor: colors.campoNoCartao,
    backgroundColor: colors.campoNoCartao,
    alignItems: "center",
  },
  parcelaAtiva: { backgroundColor: colors.primaryFundo, borderColor: colors.primaryFundo },
  erro: { marginTop: 10 },
  aviso: { flexDirection: "row", alignItems: "center", gap: 6, marginTop: 12 },
  avisoTexto: { flex: 1 },
}));
