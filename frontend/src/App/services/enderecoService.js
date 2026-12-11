import { api } from "./api";

export function listarEnderecos(idUsuario) {
  return api.get(`/enderecos/usuario/${idUsuario}`);
}

export function cadastrarEndereco(idUsuario, endereco) {
  return api.post(`/enderecos/usuario/${idUsuario}`, endereco);
}

export function atualizarEndereco(idEndereco, endereco) {
  return api.put(`/enderecos/${idEndereco}`, endereco);
}

export function excluirEndereco(idEndereco) {
  return api.delete(`/enderecos/${idEndereco}`);
}
