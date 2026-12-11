import { useFocusEffect } from "@react-navigation/native";
import { useCallback, useRef, useState } from "react";

// Carrega os dados de uma tela e devolve { dados, carregando, erro, recarregar }.
// Recarrega sempre que a tela volta ao foco (ex.: voltar do carrinho para o catálogo) e ignora
// respostas atrasadas de uma busca anterior. `deps` diz quando a busca muda (como no useEffect).
export function useCarregar(buscar, deps) {
  const [estado, setEstado] = useState({ dados: null, carregando: true, erro: null });
  const contador = useRef(0);

  const carregar = useCallback(async () => {
    const id = ++contador.current;
    setEstado((atual) => ({ ...atual, carregando: true, erro: null }));

    try {
      const dados = await buscar();
      if (id === contador.current) setEstado({ dados, carregando: false, erro: null });
    } catch (erro) {
      if (id === contador.current) {
        setEstado((atual) => ({
          dados: atual.dados,
          carregando: false,
          erro: erro?.message ?? "Erro inesperado.",
        }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  return { ...estado, recarregar: carregar };
}
