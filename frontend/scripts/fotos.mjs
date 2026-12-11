// Fotos do catálogo embutidas no app (funcionam sem internet, inclusive na faculdade).
//
//   npm run fotos
//
// 1. Lê src/App/data/imagens.json (fotos dos produtos, das categorias e da reserva).
// 2. Baixa do Unsplash as que ainda não estão em assets/fotos (560×560, webp, recortadas no produto).
// 3. Gera src/App/data/fotosLocais.js, o mapa "id da foto -> require(arquivo)" que o app usa.
//
// Para trocar a foto de um produto: mude o link em imagens.json e rode `npm run fotos` de novo.
// Sem internet ele só refaz o mapa com as fotos que já estão na pasta.
import { Buffer } from "node:buffer";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const PASTA = join(RAIZ, "assets", "fotos");
const DADOS = join(RAIZ, "src", "App", "data", "imagens.json");
const MAPA = join(RAIZ, "src", "App", "data", "fotosLocais.js");
const SERVIDOR = process.env.UNSPLASH_IMAGENS ?? "https://images.unsplash.com";
const PARAMETROS = "fm=webp&q=52&w=560&h=560&fit=crop&crop=entropy";

const idDaFoto = (url) => /photo-([0-9a-f]+-[0-9a-f]+)/i.exec(url ?? "")?.[1] ?? null;

function idsDoCatalogo() {
  const dados = JSON.parse(readFileSync(DADOS, "utf8"));
  const todas = [...dados.produtos, ...dados.categorias, ...dados.categorias.flatMap((c) => c.reserva ?? [])];
  return [...new Set(todas.map((item) => idDaFoto(item.foto)).filter(Boolean))].sort();
}

async function baixar(id) {
  const resposta = await fetch(`${SERVIDOR}/photo-${id}?${PARAMETROS}`);
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  const bytes = Buffer.from(await resposta.arrayBuffer());
  if (bytes.length < 1000) throw new Error("arquivo vazio");
  writeFileSync(join(PASTA, `${id}.webp`), bytes);
  return bytes.length;
}

function gravarMapa(ids) {
  const linhas = ids.map((id) => `  "${id}": require("../../../assets/fotos/${id}.webp"),`);
  const conteudo = [
    "// Gerado por `npm run fotos` (scripts/fotos.mjs). Não edite à mão.",
    "// Fotos do catálogo dentro do app: id da foto no Unsplash -> arquivo em assets/fotos.",
    "const FOTOS_LOCAIS = {",
    ...linhas,
    "};",
    "",
    "export default FOTOS_LOCAIS;",
    "",
  ].join("\n");
  writeFileSync(MAPA, conteudo);
}

async function main() {
  mkdirSync(PASTA, { recursive: true });
  const ids = idsDoCatalogo();
  const faltando = ids.filter((id) => !existsSync(join(PASTA, `${id}.webp`)));
  const falhas = [];

  for (const id of faltando) {
    try {
      const tamanho = await baixar(id);
      console.log(`baixada  ${id}  (${Math.round(tamanho / 1024)} KB)`);
    } catch (erro) {
      falhas.push(id);
      console.warn(`FALHOU   ${id}  (${erro.message}) - o app usa o link da internet para esta foto`);
    }
  }

  const presentes = ids.filter((id) => existsSync(join(PASTA, `${id}.webp`)));
  gravarMapa(presentes);

  const sobrando = readdirSync(PASTA)
    .filter((arquivo) => arquivo.endsWith(".webp"))
    .map((arquivo) => arquivo.replace(/\.webp$/, ""))
    .filter((id) => !ids.includes(id));

  console.log(`\n${presentes.length} de ${ids.length} fotos dentro do app. Mapa: src/App/data/fotosLocais.js`);
  if (sobrando.length) console.log(`Fotos na pasta que o catálogo não usa mais (pode apagar): ${sobrando.join(", ")}`);
  if (falhas.length) process.exitCode = 1;
}

main();
