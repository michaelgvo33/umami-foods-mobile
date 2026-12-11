import { useFonts } from "expo-font";
import { createContext, useContext, useEffect, useState } from "react";

import { ARQUIVOS_DE_FONTE } from "../theme/fontes";

// Se as fontes demorarem mais que isto (rede lenta no navegador), o app abre com as fontes do sistema.
const TEMPO_MAXIMO_MS = 4000;

const FontesContext = createContext(false);

export function FontesProvider({ children, enquantoCarrega = null }) {
  const [carregadas, erro] = useFonts(ARQUIVOS_DE_FONTE);
  const [esgotou, setEsgotou] = useState(false);

  useEffect(() => {
    const espera = setTimeout(() => setEsgotou(true), TEMPO_MAXIMO_MS);
    return () => clearTimeout(espera);
  }, []);

  const pronto = carregadas || Boolean(erro) || esgotou;

  return <FontesContext.Provider value={carregadas}>{pronto ? children : enquantoCarrega}</FontesContext.Provider>;
}

export const useFontesCarregadas = () => useContext(FontesContext);
