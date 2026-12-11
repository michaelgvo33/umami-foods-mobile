import { Pressable, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { useDentroDoCartao } from "./Cartao";
import Icon from "./Icon";
import Texto from "./Texto";

export default function Segmentado({ opcoes, selecionada, onSelecionar }) {
  const noCartao = useDentroDoCartao();

  return (
    <View style={styles.linha} accessibilityRole="radiogroup">
      {opcoes.map((opcao) => {
        const ativa = opcao.chave === selecionada;
        const cor = ativa ? colors.primary : colors.textSecondary;

        return (
          <Pressable
            key={opcao.chave}
            onPress={() => onSelecionar(opcao)}
            style={[styles.opcao, noCartao && styles.noCartao, ativa && styles.ativa]}
            accessibilityRole="radio"
            accessibilityState={{ selected: ativa }}
            accessibilityLabel={opcao.titulo}
          >
            <Icon name={opcao.icone} size={20} color={cor} />
            <Texto
              variante="pequenoForte"
              cor={ativa ? colors.primary : colors.textPrimary}
              numberOfLines={1}
              alinhamento="center"
            >
              {opcao.titulo}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = criarEstilos(() => ({
  noCartao: { backgroundColor: colors.campoNoCartao, borderColor: colors.campoNoCartao },
  linha: { flexDirection: "row", gap: 8 },
  opcao: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 6,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: colors.cartao,
    backgroundColor: colors.cartao,
  },
  ativa: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
}));
