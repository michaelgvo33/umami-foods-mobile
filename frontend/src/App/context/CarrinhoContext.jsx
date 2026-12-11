import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

import {
  adicionarAoCarrinho,
  definirQuantidade,
  limparCarrinho,
  obterCarrinho,
  removerDoCarrinho,
} from "../services/carrinhoService";
import { useAuth } from "./AuthContext";

// Carrinho do usuário logado, compartilhado entre Home (contador), Produto, Carrinho e Checkout.
// As rotas que alteram o carrinho respondem só um texto, então toda ação termina recarregando o carrinho.
// O provider é recriado a cada troca de usuário (ver ProvedoresDoUsuario), então começa sempre vazio.
const VAZIO = { itens: [], total: 0 };

const normalizar = (dados) => ({ itens: dados?.itens ?? [], total: Number(dados?.total ?? 0) });

const CarrinhoContext = createContext(null);

export function CarrinhoProvider({ children }) {
  const { userId } = useAuth();
  const [carrinho, setCarrinho] = useState(VAZIO);

  const recarregar = useCallback(async () => {
    if (!userId) return VAZIO;

    const atual = normalizar(await obterCarrinho(userId));
    setCarrinho(atual);
    return atual;
  }, [userId]);

  // Carga inicial. Falha de rede aqui não pode derrubar o app (a aba Carrinho mostra o erro).
  useEffect(() => {
    if (!userId) return;
    obterCarrinho(userId)
      .then((dados) => setCarrinho(normalizar(dados)))
      .catch(() => {});
  }, [userId]);

  const executar = useCallback(
    async (acao) => {
      await acao();
      return recarregar();
    },
    [recarregar],
  );

  const value = useMemo(
    () => ({
      itens: carrinho.itens,
      total: carrinho.total,
      quantidadeTotal: carrinho.itens.reduce((soma, item) => soma + item.quantidade, 0),
      recarregar,
      adicionar: (idProduto, quantidade = 1) => executar(() => adicionarAoCarrinho(userId, idProduto, quantidade)),
      definir: (idProduto, quantidade) => executar(() => definirQuantidade(userId, idProduto, quantidade)),
      remover: (idProduto) => executar(() => removerDoCarrinho(userId, idProduto)),
      limpar: () => executar(() => limparCarrinho(userId)),
    }),
    [carrinho, recarregar, executar, userId],
  );

  return <CarrinhoContext.Provider value={value}>{children}</CarrinhoContext.Provider>;
}

export function useCarrinho() {
  const contexto = useContext(CarrinhoContext);
  if (!contexto) throw new Error("useCarrinho deve ser usado dentro de <CarrinhoProvider>.");
  return contexto;
}
