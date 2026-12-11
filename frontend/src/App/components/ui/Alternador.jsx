import { Pressable, View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Texto from "./Texto";

export default function Alternador({ opcoes, selecionada, onSelecionar, rotulo, style }) {
  return (
    <View style={[styles.trilho, style]} accessibilityRole="tablist" accessibilityLabel={rotulo}>
      {opcoes.map((opcao) => {
        const ativa = opcao.chave === selecionada;
        return (
          <Pressable
            key={opcao.chave}
            onPress={() => onSelecionar(opcao.chave)}
            style={[styles.opcao, ativa && styles.ativa]}
            accessibilityRole="tab"
            accessibilityState={{ selected: ativa }}
          >
            <Texto variante="pequenoForte" cor={ativa ? colors.primary : colors.textSecondary} numberOfLines={1}>
              {opcao.titulo}
            </Texto>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = criarEstilos(() => ({
  trilho: { flexDirection: "row", gap: 4, padding: 4, borderRadius: raio.md, backgroundColor: colors.bordaSuave },
  opcao: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: raio.sm,
    paddingHorizontal: 8,
  },
  ativa: {
    backgroundColor: colors.escuro ? "rgba(255, 255, 255, 0.14)" : "#FFFFFF",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
    elevation: 1,
  },
}));
