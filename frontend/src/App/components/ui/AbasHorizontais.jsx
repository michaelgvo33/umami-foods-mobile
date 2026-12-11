import { useEffect, useRef } from "react";
import { ScrollView, View } from "react-native";

import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Pressionavel from "../efeitos/Pressionavel";
import Texto from "./Texto";

export default function AbasHorizontais({ abas, selecionada, onSelecionar, semMargem = false }) {
  const { margem: margemDaTela } = useLayout();
  const margem = semMargem ? 0 : margemDaTela;
  const faixa = useRef(null);
  const posicoes = useRef({});

  useEffect(() => {
    const x = posicoes.current[String(selecionada)];
    if (typeof x === "number") faixa.current?.scrollTo({ x: Math.max(x - margem, 0), animated: true });
  }, [selecionada, margem]);

  return (
    <View style={semMargem ? null : styles.faixa}>
      <ScrollView
        ref={faixa}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.conteudo, { paddingHorizontal: margem }]}
      >
        {abas.map((aba) => {
          const ativa = aba.chave === selecionada;

          return (
            <Pressionavel
              key={String(aba.chave)}
              escala={0.92}
              onPress={() => onSelecionar(aba.chave)}
              onLayout={(evento) => {
                posicoes.current[String(aba.chave)] = evento.nativeEvent.layout.x;
                if (ativa)
                  faixa.current?.scrollTo({ x: Math.max(evento.nativeEvent.layout.x - margem, 0), animated: false });
              }}
              style={[styles.aba, ativa && styles.abaAtiva]}
              accessibilityRole="tab"
              accessibilityState={{ selected: ativa }}
            >
              <Texto variante="pequenoForte" cor={ativa ? colors.sobrePrimario : colors.textPrimary} numberOfLines={1}>
                {typeof aba.contador === "number" ? `${aba.titulo} · ${aba.contador}` : aba.titulo}
              </Texto>
            </Pressionavel>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = criarEstilos(() => ({
  faixa: { backgroundColor: colors.appBackground },
  conteudo: { gap: 8, paddingVertical: 10 },
  aba: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: raio.pilula,
    backgroundColor: colors.cartao,
  },
  abaAtiva: { backgroundColor: colors.primaryFundo },
}));
