import { Platform } from "react-native";

const FAMILIAS = {
  ui: {
    400: "PlusJakartaSans_400Regular",
    500: "PlusJakartaSans_500Medium",
    600: "PlusJakartaSans_600SemiBold",
    700: "PlusJakartaSans_700Bold",
    800: "PlusJakartaSans_800ExtraBold",
    italico: "PlusJakartaSans_400Regular_Italic",
  },
};
FAMILIAS.display = FAMILIAS.ui;

// Fontes do sistema, usadas enquanto as fontes não carregam ou se falharem.
const SISTEMA = {
  ui: undefined,
  display: Platform.select({ web: "system-ui, sans-serif", default: undefined }),
};

// Estilos de texto do app. `tamanho` e `altura` valem para a largura base (390 px) e são escalados
// em Texto.jsx conforme a largura da tela.
export const VARIANTES = {
  display: { familia: "display", peso: 800, tamanho: 28, altura: 34, espacamento: -0.6 },
  chamada: { familia: "display", peso: 800, tamanho: 34, altura: 40, espacamento: -0.9 },
  titulo: { familia: "display", peso: 800, tamanho: 22, altura: 28, espacamento: -0.4 },
  subtitulo: { familia: "display", peso: 800, tamanho: 18, altura: 24, espacamento: -0.3 },
  precoGrande: { familia: "display", peso: 800, tamanho: 26, altura: 32, espacamento: -0.4 },
  preco: { familia: "display", peso: 800, tamanho: 16, altura: 21, espacamento: -0.2 },
  marca: { familia: "display", peso: 800, tamanho: 15, altura: 20, espacamento: 1.4 },

  cartaoTitulo: { familia: "ui", peso: 700, tamanho: 14, altura: 19 },
  corpo: { familia: "ui", peso: 400, tamanho: 15, altura: 22 },
  corpoMedio: { familia: "ui", peso: 500, tamanho: 15, altura: 22 },
  corpoForte: { familia: "ui", peso: 700, tamanho: 15, altura: 22 },
  pequeno: { familia: "ui", peso: 400, tamanho: 13, altura: 19 },
  pequenoMedio: { familia: "ui", peso: 500, tamanho: 13, altura: 19 },
  pequenoForte: { familia: "ui", peso: 700, tamanho: 13, altura: 19 },
  legenda: { familia: "ui", peso: 500, tamanho: 12, altura: 16 },
  legendaForte: { familia: "ui", peso: 700, tamanho: 12, altura: 16 },
  rotulo: { familia: "ui", peso: 700, tamanho: 11, altura: 15, espacamento: 1.3, caixaAlta: true },
  botao: { familia: "ui", peso: 800, tamanho: 15, altura: 20, espacamento: 0.1 },
  italico: { familia: "ui", peso: 400, tamanho: 13, altura: 19, italico: true },
};

function pesoMaisProximo(familia, peso) {
  const pesos = Object.keys(FAMILIAS[familia])
    .map(Number)
    .filter((n) => !Number.isNaN(n));
  return pesos.reduce((melhor, atual) => (Math.abs(atual - peso) < Math.abs(melhor - peso) ? atual : melhor));
}

/**
 * Estilo de fonte de uma variante. Com as fontes carregadas usa o arquivo exato do peso (sem fontWeight,
 * que no Android deformaria fontes personalizadas); sem elas, cai nas fontes do sistema.
 */
export function estiloDeFonte({ familia, peso, italico = false }, fontesCarregadas) {
  if (!fontesCarregadas) {
    return { fontFamily: SISTEMA[familia], fontWeight: String(peso), fontStyle: italico ? "italic" : "normal" };
  }

  if (italico && FAMILIAS[familia].italico) return { fontFamily: FAMILIAS[familia].italico };

  return { fontFamily: FAMILIAS[familia][pesoMaisProximo(familia, peso)] };
}
