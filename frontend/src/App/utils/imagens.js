import FOTOS_LOCAIS from "../data/fotosLocais";
import dados from "../data/imagens.json";
import { semAcentos } from "./texto";

// Fotos do catálogo: UMA foto diferente para cada produto.
// atribuirFotos(produtos) decide a foto de todos de uma vez, nesta ordem:
//   1. produto.imagem vinda do banco, quando é uma URL e nenhum outro produto usa a mesma;
//   2. data/imagens.json pelo termo no nome ("koshihikari", "wasabi"...), se a foto ainda estiver livre;
//   3. uma foto livre da "reserva" da categoria;
//   4. qualquer foto livre do arquivo (nunca repete enquanto houver foto livre).
// fotoDoProduto(item) é o atalho para quando não temos o catálogo (cai nos passos 1-3 sem checar repetição).
//
// As fotos do catálogo ficam DENTRO do app (assets/fotos, mapa em data/fotosLocais.js): abrem na hora e
// funcionam sem internet. O link do Unsplash continua sendo a "identidade" da foto (créditos, banco de dados)
// e só é baixado quando a foto não está no app (ex.: uma foto nova cadastrada pelo administrador).
const HOST_UNSPLASH = "images.unsplash.com";

// Fotos que o banco ainda pode ter e que foram trocadas no app por mostrarem mal o produto.
const SUBSTITUIDAS = {
  "1778048840964-d221d23b86ee": "https://images.unsplash.com/photo-1644131447497-8723db691320",
  "1788997295075-69d15c0b6772": "https://images.unsplash.com/photo-1548907368-35e5ea8cbc8a",
};

export const urlValida = (url) => typeof url === "string" && /^https?:\/\//i.test(url.trim());

export function idDaFoto(url) {
  if (!urlValida(url) || !url.includes(HOST_UNSPLASH)) return null;
  return /photo-([0-9a-f]+-[0-9a-f]+)/i.exec(url)?.[1] ?? null;
}

export const fotoLocal = (url) => FOTOS_LOCAIS[idDaFoto(url)] ?? null;

function linkDoBanco(url) {
  if (!urlValida(url)) return null;
  return SUBSTITUIDAS[idDaFoto(url)] ?? url.trim();
}

// Termo vale no início de uma palavra: "soba" não casa com "yakisoba", "cha" não casa com "bolacha".
function posicaoDoTermo(nome, termo) {
  const indice = nome.indexOf(termo);
  if (indice < 0) return -1;
  if (indice === 0 || nome[indice - 1] === " ") return indice;
  const proximo = nome.indexOf(` ${termo}`, indice);
  return proximo < 0 ? -1 : proximo + 1;
}

// Termo mais longo vence ("shoyu light" > "shoyu"); empate: o que aparece primeiro ("Ramen Shoyu" -> ramen).
function procurar(lista, nome) {
  const alvo = semAcentos(nome);
  if (!alvo) return undefined;

  let melhor;
  let melhorPosicao = Infinity;
  for (const item of lista) {
    const posicao = posicaoDoTermo(alvo, item.termo);
    if (posicao < 0) continue;
    const maisLongo = !melhor || item.termo.length > melhor.termo.length;
    const empateAntes = melhor && item.termo.length === melhor.termo.length && posicao < melhorPosicao;
    if (maisLongo || empateAntes) {
      melhor = item;
      melhorPosicao = posicao;
    }
  }
  return melhor;
}

// Pede ao Unsplash a foto no tamanho exibido (multiplicado pela densidade da tela): nítida e leve.
// Com `altura`, o próprio Unsplash recorta no formato da caixa escolhendo a parte com mais detalhe
// (crop=entropy): o produto fica no centro do recorte em vez de ser cortado pelo meio.
export function urlNoTamanho(url, largura = 600, altura) {
  if (!urlValida(url) || !url.includes(HOST_UNSPLASH)) return url;

  const base = url.split("?")[0];
  const larguraSegura = Number.isFinite(largura) && largura > 0 ? largura : 600;
  if (Number.isFinite(altura) && altura > 0) {
    return `${base}?auto=format&fit=crop&crop=entropy&q=82&w=${Math.round(larguraSegura)}&h=${Math.round(altura)}`;
  }
  return `${base}?auto=format&fit=crop&q=75&w=${Math.round(larguraSegura)}`;
}

const categoriaDe = (nome) => procurar(dados.categorias, nome);

export const fotoDaCategoria = (nome) => categoriaDe(nome)?.foto ?? null;

const nomeDe = (item) => item?.nome ?? item?.nomeProduto ?? "";
const chaveDe = (item) => item?.idProduto ?? semAcentos(nomeDe(item));
const semConsulta = (url) => url.trim().split("?")[0];

export function fotoDoProduto(item = {}) {
  const doBanco = linkDoBanco(item.imagem);
  if (doBanco) return doBanco;

  return procurar(dados.produtos, nomeDe(item))?.foto ?? fotoDaCategoria(item.nomeCategoria);
}

export function atribuirFotos(produtos = []) {
  const ordenados = [...produtos].sort((a, b) => (a.idProduto ?? 0) - (b.idProduto ?? 0));
  const usadas = new Set(dados.categorias.map((c) => c.foto));
  const fotos = new Map();
  const usar = (produto, url) => {
    fotos.set(chaveDe(produto), url);
    usadas.add(semConsulta(url));
  };

  const doBanco = new Map(ordenados.map((p) => [p, linkDoBanco(p.imagem)]));
  const contagem = new Map();
  for (const url of doBanco.values()) {
    if (url) contagem.set(semConsulta(url), (contagem.get(semConsulta(url)) ?? 0) + 1);
  }
  for (const p of ordenados) {
    const url = doBanco.get(p);
    if (url && contagem.get(semConsulta(url)) === 1 && !usadas.has(semConsulta(url))) usar(p, url);
  }

  // 2. Termo no nome (primeiro quem tem termo, para a foto específica não ser "roubada" por um genérico)
  const pendentes = ordenados.filter((p) => !fotos.has(chaveDe(p)));
  for (const p of pendentes) {
    const encontrada = procurar(dados.produtos, nomeDe(p));
    if (encontrada && !usadas.has(encontrada.foto)) usar(p, encontrada.foto);
  }

  const livres = [
    ...dados.produtos.map((x) => x.foto),
    ...dados.categorias.flatMap((c) => c.reserva.map((x) => x.foto)),
  ];
  for (const p of ordenados) {
    if (fotos.has(chaveDe(p))) continue;
    const reserva = categoriaDe(p.nomeCategoria)?.reserva.map((x) => x.foto) ?? [];
    const escolhida = [...reserva, ...livres].find((url) => !usadas.has(url));
    if (escolhida) usar(p, escolhida);
  }
  return fotos;
}
