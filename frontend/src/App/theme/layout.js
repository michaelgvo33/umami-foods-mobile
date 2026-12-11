export const LARGURA_MAXIMA = 1200;
export const LARGURA_COLUNA = 640;

// Largura de referência do design (iPhone 13/14): a escala de textos parte dela.
export const LARGURA_BASE = 390;

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const raio = { sm: 12, md: 16, lg: 20, xl: 28, pilula: 999 };

// Área de toque mínima recomendada (Apple 44 pt, Android 48 dp): botões pequenos crescem até ela.
export const TOQUE_MINIMO = 44;

export const BARRA = { altura: 64 };

// Altura total que a barra de abas ocupa no fim da tela (as telas das abas reservam esse espaço).
export const espacoDaBarra = (respiroInferior = 0) => BARRA.altura + respiroInferior;

export const sombra = {};

export function sombraFlutuante(cor = "rgba(24, 24, 27, 0.12)", altura = 10, raioSombra = 24) {
  return { boxShadow: `0 ${altura}px ${raioSombra}px ${cor}` };
}

export const sombraTexto = {
  textShadowColor: "rgba(24, 24, 27, 0.45)",
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 6,
};

// Cartão sólido do "Delivery moderno". No claro, a separação do fundo vem da sombra; no escuro a sombra
// some no preto, então uma borda fina faz esse papel. A borda existe nos dois temas (transparente no
// claro) para que estados como "selecionado" possam só trocar a cor dela.
export function superficie(colors, fundo = colors.cartao) {
  return {
    backgroundColor: fundo,
    borderWidth: 1,
    borderColor: colors.escuro ? colors.border : "transparent",
    boxShadow: colors.sombraCartao,
  };
}
