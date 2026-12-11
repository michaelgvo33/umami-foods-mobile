import { api } from "./api";

export function obterCarrinho(idUsuario) {
  return api.get(`/carrinho/usuario/${idUsuario}`);
}

export function adicionarAoCarrinho(idUsuario, idProduto, quantidade = 1) {
  return api.post(`/carrinho/usuario/${idUsuario}/produto/${idProduto}`, { quantidade });
}

export function definirQuantidade(idUsuario, idProduto, quantidade) {
  return api.put(`/carrinho/usuario/${idUsuario}/produto/${idProduto}`, { quantidade });
}

export function removerDoCarrinho(idUsuario, idProduto) {
  return api.delete(`/carrinho/usuario/${idUsuario}/produto/${idProduto}`);
}

export function limparCarrinho(idUsuario) {
  return api.delete(`/carrinho/usuario/${idUsuario}`);
}
