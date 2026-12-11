import { api } from "./api";

export function listarFavoritos(idUsuario) {
  return api.get(`/favoritos/usuario/${idUsuario}`);
}

export function adicionarFavorito(idUsuario, idProduto) {
  return api.post(`/favoritos/usuario/${idUsuario}/produto/${idProduto}`);
}

export function removerFavorito(idUsuario, idProduto) {
  return api.delete(`/favoritos/usuario/${idUsuario}/produto/${idProduto}`);
}
