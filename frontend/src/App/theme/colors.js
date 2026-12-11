import { PALETAS } from "./paletas";

// Cores do app. Continua sendo usado como na aula: `colors.primary`, `colors.textPrimary`...
// A diferença: agora existem dois temas (claro e escuro, em theme/paletas.js) e `colors` sempre devolve
// a cor do tema ativo. Quem troca o tema é o TemaContext (definirTema), antes de redesenhar as telas.
let paletaAtual = PALETAS.claro;

export function definirTema(nome) {
  paletaAtual = PALETAS[nome] ?? PALETAS.claro;
}

export const nomeDoTema = () => paletaAtual.nome;

const colors = new Proxy(
  {},
  {
    get: (_alvo, chave) => paletaAtual[chave],
    has: (_alvo, chave) => chave in paletaAtual,
    ownKeys: () => Reflect.ownKeys(paletaAtual),
    getOwnPropertyDescriptor: (_alvo, chave) =>
      chave in paletaAtual ? { enumerable: true, configurable: true, value: paletaAtual[chave] } : undefined,
  },
);

export default colors;
