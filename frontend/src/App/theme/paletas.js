// Paletas "Delivery moderno" (v5.0): fundo cinza bem claro, cartões sólidos com sombra suave e o coral
// da marca para chamar a ação. As duas paletas têm exatamente as mesmas chaves; colors.js entrega a do
// tema ativo. Os contrastes (WCAG 2.1 AA) são conferidos em __tests__/contraste.test.js:
//   - claro: botão coral forte #CF2342 com texto branco (5,3:1) e como link no fundo cinza (4,9:1);
//   - escuro: o coral #FF5A6E só passa com texto escuro por cima (5,9:1), por isso `sobrePrimario`.

const fixas = {
  white: "#FFFFFF",
  textOnDark: "#FFFFFF",
  ouro: "#FFB703",
  dourado: "#FFB703",
  textoSobreOuro: "#3B2600",
  overlay: "rgba(24, 24, 27, 0.45)",
  sobreCorFundo: "rgba(255, 255, 255, 0.22)",
  marcaDagua: "rgba(255, 255, 255, 0.13)",
  coral: "#FF5A6E",
  moldura: "#0B0B0D",
};

export const claro = {
  ...fixas,
  nome: "claro",
  escuro: false,

  primary: "#CF2342",
  primaryFundo: "#CF2342",
  primaryDark: "#A61B36",
  primarySoft: "#FFEEF0",
  textoSobreSoft: "#A61B36",
  sobrePrimario: "#FFFFFF",
  accent: "#FF5A6E",
  blocoMarca: "#CF2342",

  textPrimary: "#18181B",
  textSecondary: "#3F3F46",
  textMuted: "#6B6B76",
  label: "#18181B",

  inputBackground: "#F5F5F7",
  inputBorder: "#8E8E96",
  campoNoCartao: "#F5F5F7",
  placeholder: "#6B6B76",

  superficie: "#FFFFFF",
  superficieSolida: "#FFFFFF",
  superficieElevada: "#FFFFFF",
  cartao: "#FFFFFF",
  cartaoForte: "#F1F1F4",
  background: "#F5F5F7",
  appBackground: "#F5F5F7",
  placeholderImagem: "#ECECEF",
  border: "#E4E4E7",
  bordaVidro: "#FFFFFF",
  bordaSuave: "#F1F1F4",
  opcaoInativa: "#71717A",
  sombraCartao: "0 6px 20px rgba(24, 24, 27, 0.06)",

  tinta: "#CF2342",
  textoSobreTinta: "#FFFFFF",
  nav: "#FFFFFF",
  navInativo: "#6B6B76",

  vinho: "#18181B",
  textoSobreVinho: "#F4F4F5",
  douradoTexto: "#92400E",
  douradoFundo: "#FEF3C7",
  nanquim: "#18181B",
  tabInactive: "#6B6B76",

  error: "#C81E1E",
  success: "#16A34A",
  errorText: "#A11B1B",
  errorBackground: "#FDECEC",
  errorBorder: "#F2B8B8",
  successText: "#166534",
  sucessoFundo: "#166534",
  successBackground: "#DCFCE7",
  successBorder: "#A8DDB8",
  infoText: "#3F3F46",
  infoBackground: "#FFFFFF",
  infoBorder: "#E4E4E7",

  // Cores lisas: o design novo não usa degradê, mas os componentes ainda recebem três paradas.
  gradientePrimario: ["#CF2342", "#CF2342", "#CF2342"],
  gradienteHero: ["#CF2342", "#CF2342", "#CF2342"],
  gradienteOuro: ["#FFD166", "#FFB703", "#FF8C00"],
  gradienteFundo: ["#F5F5F7", "#F5F5F7", "#F5F5F7"],
  sombra: "rgba(24, 24, 27, 0.08)",
  sombraMarca: "rgba(207, 35, 66, 0.25)",
};

export const escuro = {
  ...fixas,
  nome: "escuro",
  escuro: true,

  primary: "#FF5A6E",
  primaryFundo: "#FF5A6E",
  primaryDark: "#FF8A99",
  primarySoft: "#3A1E24",
  textoSobreSoft: "#FF8A99",
  sobrePrimario: "#18181B",
  accent: "#FF5A6E",
  blocoMarca: "#FF5A6E",

  textPrimary: "#F4F4F5",
  textSecondary: "#D4D4D8",
  textMuted: "#A1A1AA",
  label: "#F4F4F5",

  inputBackground: "#26262C",
  inputBorder: "#71717A",
  campoNoCartao: "#26262C",
  placeholder: "#A1A1AA",

  superficie: "#1C1C21",
  superficieSolida: "#1C1C21",
  superficieElevada: "#232329",
  cartao: "#1C1C21",
  cartaoForte: "#26262C",
  background: "#0F0F12",
  appBackground: "#0F0F12",
  placeholderImagem: "#26262C",
  border: "#2A2A31",
  bordaVidro: "#2A2A31",
  bordaSuave: "#222228",
  opcaoInativa: "#A1A1AA",
  sombraCartao: "none",

  tinta: "#FF5A6E",
  textoSobreTinta: "#18181B",
  nav: "#16161A",
  navInativo: "#A1A1AA",

  vinho: "#1C1C21",
  textoSobreVinho: "#F4F4F5",
  douradoTexto: "#FCD34D",
  douradoFundo: "#3A2E0A",
  nanquim: "#26262C",
  tabInactive: "#A1A1AA",

  error: "#FF6B6B",
  success: "#4ADE80",
  errorText: "#FFB4B4",
  errorBackground: "rgba(255, 80, 80, 0.12)",
  errorBorder: "rgba(255, 107, 107, 0.4)",
  successText: "#4ADE80",
  sucessoFundo: "#1F8A4C",
  successBackground: "rgba(74, 222, 128, 0.12)",
  successBorder: "rgba(74, 222, 128, 0.35)",
  infoText: "#E4E4E7",
  infoBackground: "#1C1C21",
  infoBorder: "#2A2A31",

  gradientePrimario: ["#FF5A6E", "#FF5A6E", "#FF5A6E"],
  gradienteHero: ["#FF5A6E", "#FF5A6E", "#FF5A6E"],
  gradienteOuro: ["#FFD166", "#FFB703", "#FF8C00"],
  gradienteFundo: ["#0F0F12", "#0F0F12", "#0F0F12"],
  sombra: "rgba(0, 0, 0, 0.5)",
  sombraMarca: "rgba(0, 0, 0, 0.4)",
};

export const PALETAS = { claro, escuro };
