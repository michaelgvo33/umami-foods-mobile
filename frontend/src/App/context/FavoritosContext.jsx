import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { adicionarFavorito, listarFavoritos, removerFavorito } from "../services/favoritoService";
import { useAuth } from "./AuthContext";

const comoLista = (dados) => (Array.isArray(dados) ? dados : []);

const FavoritosContext = createContext(null);

export function FavoritosProvider({ children }) {
  const { userId } = useAuth();
  const [favoritos, setFavoritos] = useState([]);

  const recarregar = useCallback(async () => {
    if (!userId) return [];

    const lista = comoLista(await listarFavoritos(userId));
    setFavoritos(lista);
    return lista;
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    listarFavoritos(userId)
      .then((dados) => setFavoritos(comoLista(dados)))
      .catch(() => {});
  }, [userId]);

  const ids = useMemo(() => new Set(favoritos.map((produto) => produto.idProduto)), [favoritos]);
  const ehFavorito = useCallback((idProduto) => ids.has(idProduto), [ids]);

  const alternar = useCallback(
    async (produto) => {
      if (!userId) return;

      const jaEra = ids.has(produto.idProduto);
      setFavoritos((atual) => (jaEra ? atual.filter((p) => p.idProduto !== produto.idProduto) : [produto, ...atual]));

      try {
        if (jaEra) await removerFavorito(userId, produto.idProduto);
        else await adicionarFavorito(userId, produto.idProduto);
      } catch (erro) {
        await recarregar().catch(() => {});
        throw erro;
      }
    },
    [userId, ids, recarregar],
  );

  const value = useMemo(
    () => ({ favoritos, ehFavorito, alternar, recarregar }),
    [favoritos, ehFavorito, alternar, recarregar],
  );

  return <FavoritosContext.Provider value={value}>{children}</FavoritosContext.Provider>;
}

export function useFavoritos() {
  const contexto = useContext(FavoritosContext);
  if (!contexto) throw new Error("useFavoritos deve ser usado dentro de <FavoritosProvider>.");
  return contexto;
}
