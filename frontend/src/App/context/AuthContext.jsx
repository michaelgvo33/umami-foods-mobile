import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { setAuthToken, setUnauthorizedHandler } from "../services/api";
import { encerrarSessao, fazerLogin } from "../services/authService";
import { getItem, removeItem, setItem } from "../services/storage";

// Guarda quem está logado. O AppNavigator lê `isSignedIn` para decidir entre
// as telas de login/cadastro e o app (abas) — sem navegar "na mão" depois do login.
const SESSION_KEY = "umami.session";
const CHAVES_DE_TOKEN = ["token", "accessToken", "access_token", "jwt"];

const AuthContext = createContext(null);

// Resposta do /auth/login: { idUsuario, nome, email, papel, token, tokenExpiraEm, mensagem }.
// Aceitamos também outros nomes comuns para o token (API antiga não devolvia token).
function extrairToken(dados) {
  for (const chave of CHAVES_DE_TOKEN) {
    if (dados && typeof dados[chave] === "string" && dados[chave]) return dados[chave];
  }
  return null;
}

function extrairUsuario(dados) {
  if (!dados || typeof dados !== "object") return null;
  if (dados.usuario) return dados.usuario;
  if (dados.user) return dados.user;

  const resto = { ...dados };
  [...CHAVES_DE_TOKEN, "mensagem", "tokenExpiraEm"].forEach((chave) => delete resto[chave]);
  return Object.keys(resto).length > 0 ? resto : null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [restoring, setRestoring] = useState(true);

  // Sai do app. Avisa a API (encerra o token deste aparelho) sem esperar: offline também precisa sair.
  const signOut = useCallback(async ({ avisarServidor = true } = {}) => {
    if (avisarServidor) encerrarSessao().catch(() => {});
    setAuthToken(null);
    setSession(null);
    await removeItem(SESSION_KEY);
  }, []);

  useEffect(() => {
    let ativo = true;

    (async () => {
      try {
        const salvo = await getItem(SESSION_KEY);
        if (salvo && ativo) {
          const sessao = JSON.parse(salvo);
          setAuthToken(sessao?.token ?? null);
          setSession(sessao);
        }
      } catch {
        await removeItem(SESSION_KEY);
      } finally {
        if (ativo) setRestoring(false);
      }
    })();

    return () => {
      ativo = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => signOut({ avisarServidor: false }));
    return () => setUnauthorizedHandler(null);
  }, [signOut]);

  const signIn = useCallback(async (email, senha) => {
    const dados = await fazerLogin(email, senha);
    const sessao = { token: extrairToken(dados), usuario: extrairUsuario(dados) };

    setAuthToken(sessao.token);
    await setItem(SESSION_KEY, JSON.stringify(sessao));
    setSession(sessao);

    return sessao;
  }, []);

  const value = useMemo(
    () => ({
      session,
      user: session?.usuario ?? null,
      userId: session?.usuario?.idUsuario ?? session?.usuario?.id ?? null,
      token: session?.token ?? null,
      // CLIENTE ou ADMIN: o admin vê a "Área do administrador" no Perfil (a API confere de novo).
      isAdmin: session?.usuario?.papel === "ADMIN",
      isSignedIn: session !== null,
      restoring,
      signIn,
      signOut,
    }),
    [session, restoring, signIn, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error("useAuth deve ser usado dentro de <AuthProvider>.");
  return contexto;
}
