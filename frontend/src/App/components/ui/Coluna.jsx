import { View } from "react-native";

import { ColunaContext, useLayout } from "../../hooks/useLayout";
import { criarEstilos } from "../../theme/estilos";
import { LARGURA_COLUNA } from "../../theme/layout";

// Telas de formulário e leitura (produto, carrinho, checkout, perfil, login...): em telas grandes
// ficam numa coluna central de até 640 px, para não esticar campos e textos. No celular nada muda.
// Tudo dentro da tela que usa useLayout() passa a medir a largura da coluna, não a da janela.
export function emColuna(Componente) {
  function TelaEmColuna(props) {
    const { larguraJanela } = useLayout();
    const coluna = Math.min(larguraJanela, LARGURA_COLUNA);

    return (
      <ColunaContext.Provider value={coluna}>
        <View style={[styles.coluna, { maxWidth: coluna }]}>
          <Componente {...props} />
        </View>
      </ColunaContext.Provider>
    );
  }
  TelaEmColuna.displayName = `EmColuna(${Componente.displayName || Componente.name || "Tela"})`;
  return TelaEmColuna;
}

const styles = criarEstilos(() => ({
  coluna: { flex: 1, width: "100%", alignSelf: "center" },
}));
