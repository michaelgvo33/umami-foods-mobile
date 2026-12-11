import { api } from "./api";

export const buscarResumo = () => api.get("/admin/resumo");

export const listarTodosPedidos = (status) =>
  api.get(`/admin/pedidos${status ? `?status=${encodeURIComponent(status)}` : ""}`);

export const alterarStatusPedido = (idPedido, { idStatus, observacao }) =>
  api.put(`/admin/pedidos/${idPedido}/status`, { idStatus, observacao: observacao?.trim() || null });

export const listarStatus = () => api.get("/admin/status");

export const listarTodosProdutos = () => api.get("/admin/produtos");

export const criarProduto = (dados) => api.post("/admin/produtos", dados);
export const atualizarProduto = (idProduto, dados) => api.put(`/admin/produtos/${idProduto}`, dados);

export const listarClientes = () => api.get("/admin/clientes");

export const listarMensagens = () => api.get("/admin/contatos");
