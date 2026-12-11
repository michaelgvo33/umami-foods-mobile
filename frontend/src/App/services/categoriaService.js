import { api } from "./api";

export function listarCategorias() {
  return api.get("/categorias", { auth: false });
}

export function buscarCategoria(idCategoria) {
  return api.get(`/categorias/${idCategoria}`, { auth: false });
}
