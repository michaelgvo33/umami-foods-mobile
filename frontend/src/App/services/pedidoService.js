import { api } from "./api";

// Itens do checkout a partir do carrinho: o servidor só recebe ids e quantidades (o PREÇO vem do banco).
export const itensDoCarrinho = (itens) => itens.map(({ idProduto, quantidade }) => ({ idProduto, quantidade }));

export function criarPedido({ idUsuario, idEndereco, formaPagamento, observacao, itens }) {
  return api.post("/pedidos", { idUsuario, idEndereco, formaPagamento, observacao, itens });
}

export function listarPedidos(idUsuario) {
  return api.get(`/pedidos/usuario/${idUsuario}`);
}

export function buscarPedido(idPedido) {
  return api.get(`/pedidos/${idPedido}`);
}

export function cancelarPedido(idPedido) {
  return api.put(`/pedidos/${idPedido}/cancelar`);
}

export function limparHistorico(idUsuario) {
  return api.delete(`/pedidos/usuario/${idUsuario}/historico`);
}
