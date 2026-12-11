import { createContext, useContext } from "react";
import { useWindowDimensions } from "react-native";

import { LARGURA_BASE, LARGURA_MAXIMA } from "../theme/layout";

const limitar = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), maximo);

export const ColunaContext = createContext(null);

export const colunasPara = (largura) => (largura >= 1000 ? 4 : largura >= 680 ? 3 : 2);
export const margemPara = (largura) => (largura < 360 ? 14 : largura < 680 ? 20 : largura < 1000 ? 32 : 40);

export function useLayout() {
  const { width } = useWindowDimensions();
  const coluna = useContext(ColunaContext);

  // Algumas telas web informam largura 0 antes do primeiro layout: usamos a largura de referência até medir.
  const larguraTela = width > 0 ? width : LARGURA_BASE;
  const larguraJanela = Math.min(larguraTela, LARGURA_MAXIMA);
  const largura = coluna ? Math.min(larguraJanela, coluna) : larguraJanela;
  const fator = limitar(largura / LARGURA_BASE, 0.88, 1.1);
  const margem = margemPara(largura);
  const espacamento = largura >= 680 ? 18 : 14;
  const colunas = colunasPara(largura);
  const larguraCartao = Math.floor((largura - margem * 2 - espacamento * (colunas - 1)) / colunas);

  return {
    largura,
    larguraJanela,
    fator,
    margem,
    colunas,
    espacamento,
    larguraCartao,
    telaGrande: larguraJanela >= 680,
  };
}
