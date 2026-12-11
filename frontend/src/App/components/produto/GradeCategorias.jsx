import { View } from "react-native";

import { useLayout } from "../../hooks/useLayout";
import { criarEstilos } from "../../theme/estilos";
import CategoriaCard from "./CategoriaCard";

const LARGURA_MINIMA = 76; // cabe "Embalagens" sem cortar
const LARGURA_MINIMA_BLOCO = 96;
const ESPACO = 8;

export function categoriasPorLinha(quantidade, larguraDisponivel, larguraMinima = LARGURA_MINIMA) {
  if (quantidade <= 0) return 1;
  const cabem = Math.max(1, Math.floor((larguraDisponivel + ESPACO) / (larguraMinima + ESPACO)));
  if (cabem >= quantidade) return quantidade;
  const linhas = Math.ceil(quantidade / cabem);
  return Math.ceil(quantidade / linhas);
}

export default function GradeCategorias({ categorias, selecionada, onEscolher, grande = false, style }) {
  const { largura, margem } = useLayout();
  const disponivel = largura - margem * 2;
  const espaco = grande ? 12 : ESPACO;
  const porLinha = categoriasPorLinha(categorias.length, disponivel, grande ? LARGURA_MINIMA_BLOCO : LARGURA_MINIMA);
  const larguraItem = Math.min(grande ? 170 : 9999, Math.floor((disponivel - espaco * (porLinha - 1)) / porLinha));

  return (
    <View
      style={[styles.grade, grande && styles.gradeGrande, style]}
      accessibilityRole="tablist"
      accessibilityLabel="Categorias"
    >
      {categorias.map((categoria) => (
        <CategoriaCard
          key={categoria.idCategoria}
          categoria={categoria}
          largura={larguraItem}
          bloco={grande}
          ativa={selecionada != null && categoria.idCategoria === selecionada}
          onPress={() => onEscolher(categoria.idCategoria)}
        />
      ))}
    </View>
  );
}

const styles = criarEstilos(() => ({
  grade: { flexDirection: "row", flexWrap: "wrap", columnGap: ESPACO, rowGap: 14 },
  gradeGrande: { columnGap: 12, rowGap: 12 },
}));
