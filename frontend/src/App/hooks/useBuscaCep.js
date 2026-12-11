import { useCallback, useRef, useState } from "react";

import { buscarEnderecoPorCep } from "../services/cepService";
import { onlyDigits } from "../utils/masks";

export function useBuscaCep(aoEncontrar) {
  const [estado, setEstado] = useState({ buscando: false, erro: null });
  const ultimoCep = useRef("");
  const consulta = useRef(0);

  const aoDigitarCep = useCallback(
    async (texto) => {
      const cep = onlyDigits(texto);

      if (cep.length < 8) {
        ultimoCep.current = "";
        setEstado({ buscando: false, erro: null });
        return;
      }

      if (cep === ultimoCep.current) return;
      ultimoCep.current = cep;

      const id = ++consulta.current;
      setEstado({ buscando: true, erro: null });

      try {
        const endereco = await buscarEnderecoPorCep(cep);
        if (id !== consulta.current) return;

        setEstado({ buscando: false, erro: null });
        aoEncontrar(endereco);
      } catch (erro) {
        if (id !== consulta.current) return;

        ultimoCep.current = ""; // permite tentar de novo o mesmo CEP
        setEstado({ buscando: false, erro: erro?.message ?? "Não foi possível consultar o CEP." });
      }
    },
    [aoEncontrar],
  );

  return { ...estado, aoDigitarCep };
}
