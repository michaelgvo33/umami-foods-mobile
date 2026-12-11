import { api } from "./api";

export function buscarPerfil(idUsuario) {
  return api.get(`/perfil/${idUsuario}`);
}

export function atualizarPerfil(idUsuario, { nome, telefone }) {
  return api.put(`/perfil/${idUsuario}`, { nome, telefone });
}

export function atualizarFoto(idUsuario, foto) {
  return api.put(`/perfil/${idUsuario}/foto`, { foto });
}

export function removerFoto(idUsuario) {
  return api.delete(`/perfil/${idUsuario}/foto`);
}

export function alterarSenha(idUsuario, dados) {
  return api.put(`/perfil/${idUsuario}/senha`, dados);
}

export function desativarConta(idUsuario) {
  return api.delete(`/usuarios/${idUsuario}`);
}
