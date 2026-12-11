import { api } from "./api";

export function enviarContato({ nome, email, assunto, mensagem }) {
  return api.post("/contatos", { nome, email, assunto, mensagem });
}
