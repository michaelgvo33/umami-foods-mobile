import { claro, escuro } from "../theme/paletas";

// Contraste pela fórmula da WCAG 2.1. Cores com transparência são misturadas sobre o fundo de baixo,
// que é como aparecem na tela.
function rgb(cor, fundo = [255, 255, 255]) {
  if (cor.startsWith("#")) return [1, 3, 5].map((i) => parseInt(cor.slice(i, i + 2), 16));
  const [r, g, b, a = 1] = cor.match(/[\d.]+/g).map(Number);
  return [r, g, b].map((v, i) => v * a + fundo[i] * (1 - a));
}

function luminancia([r, g, b]) {
  const canal = (v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * canal(r) + 0.7152 * canal(g) + 0.0722 * canal(b);
}

function contraste(frente, fundo, base) {
  const corFundo = rgb(fundo, base ? rgb(base) : undefined);
  const [a, b] = [luminancia(rgb(frente, corFundo)), luminancia(corFundo)];
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// [descrição, cor do texto/elemento, cor do fundo, mínimo]. Texto comum pede 4,5; bordas e ícones, 3.
const PARES = (p) => [
  ["texto do botão coral", p.sobrePrimario, p.primaryFundo, 4.5],
  ["link coral no fundo", p.primary, p.background, 4.5],
  ["link coral no cartão", p.primary, p.cartao, 4.5],
  ["texto principal no fundo", p.textPrimary, p.background, 4.5],
  ["texto de apoio no fundo", p.textMuted, p.background, 4.5],
  ["texto de apoio no cartão", p.textMuted, p.cartao, 4.5],
  ["texto no botão claro", p.textoSobreSoft, p.primarySoft, 4.5],
  ["placeholder no campo", p.placeholder, p.inputBackground, 4.5],
  ["aba inativa", p.navInativo, p.nav, 4.5],
  ["aba ativa", p.primary, p.nav, 4.5],
  ["selo pendente", p.douradoTexto, p.douradoFundo, 4.5],
  ["selo de sucesso", p.successText, p.successBackground, 4.5, p.cartao],
  ["borda do campo", p.inputBorder, p.cartao, 3],
  ["opção não marcada", p.opcaoInativa, p.cartao, 3],
  ["ícone coral na pílula", p.primary, p.primarySoft, 3],
];

describe.each([
  ["claro", claro],
  ["escuro", escuro],
])("contraste do tema %s (WCAG 2.1 AA)", (_nome, paleta) => {
  // Todas as linhas com 5 itens: se faltasse o último, o Jest passaria um callback no lugar de `base`.
  const pares = PARES(paleta).map(([descricao, frente, fundo, minimo, base = null]) => [
    descricao,
    frente,
    fundo,
    minimo,
    base,
  ]);

  test.each(pares)("%s", (_descricao, frente, fundo, minimo, base) => {
    expect(contraste(frente, fundo, base)).toBeGreaterThanOrEqual(minimo);
  });
});

test("as duas paletas têm as mesmas chaves", () => {
  expect(Object.keys(escuro).sort()).toEqual(Object.keys(claro).sort());
});
