import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

import { aplicarCoresDaPlataforma } from "../config/plataforma";
import { getItem, setItem } from "../services/storage";
import { definirTema } from "../theme/colors";

const CHAVE = "umami.tema";
const MODOS = ["sistema", "claro", "escuro"];

const TemaContext = createContext(null);

export function TemaProvider({ children }) {
  const doSistema = useColorScheme();
  const [modo, setModo] = useState("sistema");

  useEffect(() => {
    getItem(CHAVE).then((salvo) => {
      if (MODOS.includes(salvo)) setModo(salvo);
    });
  }, []);

  const nome = modo === "sistema" ? (doSistema === "dark" ? "escuro" : "claro") : modo;

  // Troca a paleta ANTES de desenhar os filhos: todo `colors.x` e todo estilo lido neste render
  // já sai com as cores do tema novo.
  definirTema(nome);

  useEffect(() => {
    aplicarCoresDaPlataforma();
  }, [nome]);

  const definirModo = useCallback((novo) => {
    if (!MODOS.includes(novo)) return;
    setModo(novo);
    setItem(CHAVE, novo);
  }, []);

  const alternar = useCallback(() => definirModo(nome === "escuro" ? "claro" : "escuro"), [nome, definirModo]);

  const valor = useMemo(
    () => ({ modo, nome, escuro: nome === "escuro", definirModo, alternar }),
    [modo, nome, definirModo, alternar],
  );

  return <TemaContext.Provider value={valor}>{children}</TemaContext.Provider>;
}

export function useTema() {
  const contexto = useContext(TemaContext);
  if (!contexto) throw new Error("useTema precisa estar dentro de <TemaProvider>.");
  return contexto;
}
