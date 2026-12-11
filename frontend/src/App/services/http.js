const TIMEOUT_PADRAO_MS = 15000;
const MENSAGEM_REDE_PADRAO = "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.";

export class ApiError extends Error {
  constructor(message, { status = 0, data = null } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status; // 0 = não chegou ao servidor (rede ou tempo esgotado)
    this.data = data;
  }
}

function extrairMensagem(dados, padrao) {
  if (!dados) return padrao;
  if (typeof dados === "string") return dados;

  if (Array.isArray(dados)) {
    const mensagens = dados.map((item) => item?.mensagem || item?.message || item?.campo).filter(Boolean);
    return mensagens.length > 0 ? mensagens.join("\n") : padrao;
  }

  return dados.erro || dados.mensagem || dados.message || dados.error || padrao;
}

function lerCorpo(texto) {
  if (!texto) return {};

  try {
    return JSON.parse(texto);
  } catch {
    return { mensagem: texto }; // algumas rotas respondem texto simples
  }
}

export async function requisitar(
  url,
  { method = "GET", headers, body, timeout = TIMEOUT_PADRAO_MS, mensagemRede } = {},
) {
  const controle = new AbortController();
  const timer = setTimeout(() => controle.abort(), timeout);

  if (__DEV__) console.log(`[HTTP] ${method} ${url}`);

  try {
    const resposta = await fetch(url, {
      method,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controle.signal,
    });

    const dados = lerCorpo(await resposta.text());

    if (!resposta.ok) {
      // Erro 500 "cru" do Spring ({ error: "Internal Server Error" }) não ajuda ninguém: explica o que fazer.
      const semExplicacao = resposta.status >= 500 && !dados?.erro && !dados?.mensagem;
      const padrao = `Erro ${resposta.status} ao chamar o servidor.`;
      const mensagem = semExplicacao
        ? `O servidor teve um erro interno (${resposta.status}). Veja o terminal da API e abra /api/status.`
        : extrairMensagem(dados, padrao);
      throw new ApiError(mensagem, {
        status: resposta.status,
        data: dados,
      });
    }

    return dados;
  } catch (erro) {
    if (erro instanceof ApiError) throw erro;

    if (erro?.name === "AbortError") {
      throw new ApiError(`O servidor demorou mais de ${Math.round(timeout / 1000)} segundos para responder.`);
    }

    if (__DEV__) console.warn(`[HTTP] Falha de rede em ${url}:`, erro);

    throw new ApiError(mensagemRede ?? MENSAGEM_REDE_PADRAO);
  } finally {
    clearTimeout(timer);
  }
}
