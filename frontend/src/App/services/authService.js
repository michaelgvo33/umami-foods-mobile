import { api } from "./api";

export function fazerLogin(email, senha) {
  return api.post("/auth/login", { email, senha }, { auth: false });
}

// Devolve { mensagem, idUsuario }: a mensagem sem o "ID: n" do final e o id já como número.
export async function cadastrarUsuario(usuario) {
  const resposta = await api.post("/auth/cadastro", usuario, { auth: false });

  const texto = typeof resposta?.mensagem === "string" ? resposta.mensagem : "";
  const id = texto.match(/ID:\s*(\d+)/i)?.[1];

  return {
    mensagem: texto.replace(/\s*ID:\s*\d+\s*$/i, "").trim() || "Cadastro realizado com sucesso!",
    idUsuario: id ? Number(id) : null,
  };
}

export function solicitarCodigoDeSenha(email) {
  return api.post("/auth/recuperar-senha", { email: email.trim() }, { auth: false });
}

export function redefinirSenha({ email, codigo, novaSenha, confirmarSenha }) {
  return api.post(
    "/auth/redefinir-senha",
    { email: email.trim(), codigo: codigo.replace(/\D/g, ""), novaSenha, confirmarSenha },
    { auth: false },
  );
}

export function encerrarSessao() {
  return api.post("/auth/logout");
}
