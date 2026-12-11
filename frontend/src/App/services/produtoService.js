import { buscarPorNome } from "../utils/catalogo";
import { semAcentos } from "../utils/texto";
import { api } from "./api";

export function listarProdutos({ idCategoria } = {}) {
  const filtro =
    idCategoria !== undefined && idCategoria !== null ? `?idCategoria=${encodeURIComponent(idCategoria)}` : "";
  return api.get(`/produtos${filtro}`, { auth: false });
}

export function buscarProduto(idProduto) {
  return api.get(`/produtos/${idProduto}`, { auth: false });
}

export function listarDestaques() {
  return api.get("/produtos/destaques", { auth: false });
}

// Busca por texto no nome ou na descrição, sem diferenciar maiúsculas e acentos.
// Filtramos no aparelho porque a busca do servidor só olha o nome (e o catálogo é pequeno).
export async function buscarProdutosPorTexto(texto) {
  if (!semAcentos(texto).trim()) return [];
  return buscarPorNome(await listarProdutos(), texto);
}

// Preço que o cliente paga hoje (promoção quando houver). Aceita respostas da API antiga, sem precoAtual.
export const precoAtualDe = (produto) => produto?.precoAtual ?? produto?.preco ?? 0;
