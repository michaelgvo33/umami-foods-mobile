import { fotoDoProduto } from "./imagens";
import { semAcentos } from "./texto";

const temEstoque = (produto) => typeof produto.estoque !== "number" || produto.estoque > 0;

// Vitrine da Home sem repetir produto: "Produtos do mês" (carrossel) e "Em destaque".
// A seleção gira a cada mês, então a Home muda sozinha sem precisar de um campo no banco.
export function selecionarVitrine(produtos, { quantidadeDoMes, quantidadeDestaque, data = new Date() }) {
  const disponiveis = produtos.filter(temEstoque).sort((a, b) => a.idProduto - b.idProduto);
  const comFoto = disponiveis.filter((produto) => fotoDoProduto(produto));
  const base = comFoto.length >= quantidadeDoMes ? comFoto : disponiveis;

  if (base.length === 0) return { doMes: [], destaques: [] };

  const inicio = ((data.getFullYear() * 12 + data.getMonth()) * quantidadeDoMes) % base.length;
  const girados = [...base.slice(inicio), ...base.slice(0, inicio)];

  return {
    doMes: girados.slice(0, quantidadeDoMes),
    destaques: girados.slice(quantidadeDoMes, quantidadeDoMes + quantidadeDestaque),
  };
}

// "Combina com" (tela do produto): outros produtos da mesma categoria, com estoque.
export function produtosRelacionados(produtos, produto, quantidade = 2) {
  if (!produto) return [];
  return (produtos ?? [])
    .filter((outro) => outro.idProduto !== produto.idProduto && outro.idCategoria === produto.idCategoria)
    .filter(temEstoque)
    .slice(0, quantidade);
}

// "Aproveite e leve também" (carrinho): produtos que ainda não estão no carrinho, primeiro os das
// categorias que o cliente já escolheu. Sem histórico de vendas no app, a categoria é o melhor sinal.
export function sugestoesParaCarrinho(produtos, itensDoCarrinho, quantidade = 6) {
  const noCarrinho = new Set((itensDoCarrinho ?? []).map((item) => item.idProduto));
  const lista = (produtos ?? []).filter((produto) => !noCarrinho.has(produto.idProduto)).filter(temEstoque);
  const categorias = new Set(
    (produtos ?? []).filter((produto) => noCarrinho.has(produto.idProduto)).map((produto) => produto.idCategoria),
  );
  const daMesmaCategoria = lista.filter((produto) => categorias.has(produto.idCategoria));
  const outras = lista.filter((produto) => !categorias.has(produto.idCategoria));
  return [...daMesmaCategoria, ...outras].slice(0, quantidade);
}

export function nomeCurtoDaCategoria(nome) {
  const texto = String(nome ?? "").trim();
  return texto.split(/\s+e\s+/i)[0] || texto;
}

export function resumoDoProduto(produto) {
  return [nomeCurtoDaCategoria(produto?.nomeCategoria), produto?.unidade].filter(Boolean).join(" · ");
}

// Busca pelo nome, como numa agenda: só aparece produto cujo nome COMEÇA com o que foi digitado
// ("ar" -> Arroz...). Com 4 letras ou mais vale também o começo de outra palavra importante do nome
// ("sushi" -> Arroz para Sushi; "para", "de", "e"... não contam), mas quem começa com o termo vem primeiro.
// Sem acentos e sem maiúsculas. A descrição não entra na busca.
const LETRAS_PARA_BUSCAR_NO_MEIO = 4;
const PALAVRAS_LIGACAO = new Set(["a", "o", "e", "de", "da", "do", "das", "dos", "para", "com", "em", "no", "na"]);
const comecaAlgumaPalavra = (nome, termo) =>
  nome
    .split(/[\s\-/(]+/)
    .some((palavra, i, palavras) => !PALAVRAS_LIGACAO.has(palavra) && palavras.slice(i).join(" ").startsWith(termo));

export function buscarPorNome(produtos, texto) {
  const termo = semAcentos(texto).replace(/\s+/g, " ").trim();
  if (!termo) return [];

  const comeca = [];
  const naPalavra = [];
  for (const produto of produtos ?? []) {
    const nome = semAcentos(produto?.nome).replace(/\s+/g, " ").trim();
    if (nome.startsWith(termo)) comeca.push(produto);
    else if (termo.length >= LETRAS_PARA_BUSCAR_NO_MEIO && comecaAlgumaPalavra(nome, termo)) naPalavra.push(produto);
  }
  const porNome = (a, b) => String(a.nome).localeCompare(String(b.nome), "pt-BR");
  return [...comeca.sort(porNome), ...naPalavra.sort(porNome)];
}
