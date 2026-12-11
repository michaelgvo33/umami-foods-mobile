import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { listarProdutos } from "../services/produtoService";
import { atribuirFotos, fotoDoProduto } from "../utils/imagens";
import { semAcentos } from "../utils/texto";

// Catálogo carregado uma vez por sessão para decidir a foto de CADA produto sem repetir.
// Carrinho, pedidos e favoritos pedem a foto pelo id do produto e recebem a mesma da vitrine.
const CatalogoContext = createContext(null);

export function CatalogoProvider({ children }) {
  const [produtos, setProdutos] = useState([]);

  const recarregar = useCallback(
    () =>
      listarProdutos()
        .then((lista) => setProdutos(Array.isArray(lista) ? lista : []))
        .catch(() => {}),
    [],
  );

  useEffect(() => {
    recarregar();
  }, [recarregar]);

  const fotos = useMemo(() => atribuirFotos(produtos), [produtos]);

  const fotoDe = useCallback(
    (item) => {
      if (!item) return null;
      return (
        fotos.get(item.idProduto) ?? fotos.get(semAcentos(item.nome ?? item.nomeProduto ?? "")) ?? fotoDoProduto(item)
      );
    },
    [fotos],
  );

  const value = useMemo(() => ({ produtos, fotoDe, recarregar }), [produtos, fotoDe, recarregar]);
  return <CatalogoContext.Provider value={value}>{children}</CatalogoContext.Provider>;
}

// Sem provider (ex.: testes de componente), cai no cálculo pelo nome.
export function useFotoDoProduto() {
  return useContext(CatalogoContext)?.fotoDe ?? fotoDoProduto;
}

export function useCatalogo() {
  const contexto = useContext(CatalogoContext);
  if (!contexto) throw new Error("useCatalogo deve ser usado dentro de <CatalogoProvider>.");
  return contexto;
}
