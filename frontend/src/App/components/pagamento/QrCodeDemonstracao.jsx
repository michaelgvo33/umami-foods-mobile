import { useMemo } from "react";
import Svg, { Rect } from "react-native-svg";

import colors from "../../theme/colors";

const MODULOS = 25;

// Desenho no formato de um QR Code, gerado a partir do código (sempre o mesmo para o mesmo código).
// É só ilustrativo: não é um QR Code legível e nenhum pagamento é gerado.
function gerarMatriz(texto) {
  let semente = [...texto].reduce((hash, letra) => (hash * 31 + letra.charCodeAt(0)) >>> 0, 7);
  const aleatorio = () => {
    semente = (semente * 1664525 + 1013904223) >>> 0;
    return semente / 2 ** 32;
  };

  const ehMarcador = (l, c) => {
    const dentro = (l0, c0) => l >= l0 && l < l0 + 7 && c >= c0 && c < c0 + 7;
    return dentro(0, 0) || dentro(0, MODULOS - 7) || dentro(MODULOS - 7, 0);
  };

  const marcador = (l, c) => {
    const l0 = l < 7 ? 0 : MODULOS - 7;
    const c0 = c < 7 ? 0 : MODULOS - 7;
    const y = l - l0;
    const x = c - c0;
    const borda = y === 0 || y === 6 || x === 0 || x === 6;
    const miolo = y >= 2 && y <= 4 && x >= 2 && x <= 4;
    return borda || miolo;
  };

  return Array.from({ length: MODULOS }, (_, l) =>
    Array.from({ length: MODULOS }, (_, c) => (ehMarcador(l, c) ? marcador(l, c) : aleatorio() > 0.52)),
  );
}

export default function QrCodeDemonstracao({ codigo, tamanho = 168 }) {
  const matriz = useMemo(() => gerarMatriz(codigo), [codigo]);
  const modulo = tamanho / MODULOS;

  return (
    <Svg width={tamanho} height={tamanho} accessibilityLabel="QR Code de demonstração">
      <Rect width={tamanho} height={tamanho} fill={colors.white} />
      {matriz.flatMap((linha, l) =>
        linha.map((cheio, c) =>
          cheio ? (
            <Rect
              key={`${l}-${c}`}
              x={c * modulo}
              y={l * modulo}
              width={modulo + 0.3}
              height={modulo + 0.3}
              fill="#16110F" // sempre escuro sobre branco: o leitor de QR precisa de contraste nos dois temas
            />
          ) : null,
        ),
      )}
    </Svg>
  );
}
