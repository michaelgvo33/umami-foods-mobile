import { Pressable, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { useDentroDoCartao } from "./Cartao";
import Icon from "./Icon";
import Texto from "./Texto";

export default function Opcao({ selecionada, titulo, descricao, icone, onPress, style }) {
  const noCartao = useDentroDoCartao();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.opcao, noCartao && styles.noCartao, selecionada && styles.ativa, style]}
      accessibilityRole="radio"
      accessibilityState={{ selected: selecionada }}
      accessibilityLabel={titulo}
    >
      {icone ? <Icon name={icone} size={20} color={selecionada ? colors.primary : colors.textSecondary} /> : null}

      <View style={styles.textos}>
        <Texto variante="corpoForte" numberOfLines={2}>
          {titulo}
        </Texto>
        {descricao ? (
          <Texto variante="pequeno" cor={colors.textSecondary}>
            {descricao}
          </Texto>
        ) : null}
      </View>

      <View style={[styles.bolinha, selecionada && styles.bolinhaAtiva]}>
        {selecionada ? <Icon name="check" size={12} color={colors.sobrePrimario} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}

const styles = criarEstilos(() => ({
  noCartao: { backgroundColor: colors.cartao, borderColor: colors.border },
  opcao: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.cartao,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 16,
  },
  ativa: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  textos: { flex: 1, minWidth: 0 },
  bolinha: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: colors.opcaoInativa,
    alignItems: "center",
    justifyContent: "center",
  },
  bolinhaAtiva: { borderColor: colors.primaryFundo, backgroundColor: colors.primaryFundo },
}));
