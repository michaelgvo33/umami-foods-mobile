import { Pressable, ScrollView, View } from "react-native";

import { useBarraDeStatusClara } from "../../hooks/useBarraDeStatus";
import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Icon from "../ui/Icon";
import Texto from "../ui/Texto";

export default function CabecalhoAdmin({
  titulo,
  abas,
  selecionada,
  onSelecionar,
  onVoltar,
  rotuloVoltar = "Ver loja",
}) {
  const { margem } = useLayout();
  useBarraDeStatusClara();

  return (
    <View style={[styles.topo, { paddingHorizontal: margem }]}>
      <View style={styles.linha}>
        <View style={styles.textos}>
          <Texto variante="rotulo" cor={colors.dourado}>
            ADMINISTRAÇÃO
          </Texto>
          <Texto variante="titulo" cor={colors.white} numberOfLines={1}>
            {titulo}
          </Texto>
        </View>
        {onVoltar ? (
          <Pressable onPress={onVoltar} style={styles.voltar} accessibilityRole="button" hitSlop={6}>
            {rotuloVoltar === "Voltar" ? <Icon name="chevron-left" size={16} color={colors.white} /> : null}
            <Texto variante="pequenoForte" cor={colors.white}>
              {rotuloVoltar}
            </Texto>
          </Pressable>
        ) : null}
      </View>

      {abas ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.abas}>
          {abas.map((aba) => {
            const ativa = aba.chave === selecionada;
            return (
              <Pressable
                key={aba.chave}
                onPress={() => onSelecionar(aba.chave)}
                style={[styles.aba, ativa && styles.abaAtiva]}
                accessibilityRole="tab"
                accessibilityState={{ selected: ativa }}
              >
                <Texto variante="pequenoForte" cor={ativa ? colors.white : colors.textoSobreVinho}>
                  {aba.titulo}
                </Texto>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = criarEstilos(() => ({
  topo: {
    backgroundColor: colors.nanquim,
    paddingTop: 12,
    paddingBottom: 16,
    gap: 14,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  linha: { flexDirection: "row", alignItems: "center", gap: 12 },
  textos: { flex: 1, minWidth: 0, gap: 2 },
  voltar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: raio.pilula,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  abas: { gap: 6 },
  aba: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: raio.pilula,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  abaAtiva: { backgroundColor: colors.primaryFundo },
}));
