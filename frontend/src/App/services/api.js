import { API_URL } from "../config/env";
import { ApiError, requisitar } from "./http";

export { ApiError };

let tokenAtual = null;
let aoNaoAutorizado = null;

export function setAuthToken(token) {
  tokenAtual = token || null;
}

export function setUnauthorizedHandler(handler) {
  aoNaoAutorizado = handler || null;
}

const MENSAGEM_REDE = __DEV__
  ? `Não foi possível conectar à API (${API_URL}). Confira se o Spring Boot está no ar, o firewall e o CORS.`
  : "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.";

async function chamar(caminho, { auth = true, headers, ...opcoes } = {}) {
  try {
    return await requisitar(`${API_URL}${caminho}`, {
      ...opcoes,
      headers: { ...(auth && tokenAtual ? { Authorization: `Bearer ${tokenAtual}` } : {}), ...headers },
      mensagemRede: MENSAGEM_REDE,
    });
  } catch (erro) {
    if (erro instanceof ApiError && erro.status === 401 && auth && aoNaoAutorizado) aoNaoAutorizado();
    throw erro;
  }
}

export const api = {
  get: (caminho, opcoes) => chamar(caminho, { ...opcoes, method: "GET" }),
  post: (caminho, body, opcoes) => chamar(caminho, { ...opcoes, method: "POST", body }),
  put: (caminho, body, opcoes) => chamar(caminho, { ...opcoes, method: "PUT", body }),
  delete: (caminho, opcoes) => chamar(caminho, { ...opcoes, method: "DELETE" }),
};
