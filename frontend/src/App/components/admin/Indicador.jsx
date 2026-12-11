import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import Cartao from "../ui/Cartao";
import Texto from "../ui/Texto";

export default function Indicador({ titulo, valor, destaque = false }) {
  return (
    <Cartao style={styles.cartao}>
      <Texto variante="legenda" cor={colors.textSecondary} numberOfLines={1}>
        {titulo}
      </Texto>
      <Texto
        variante="titulo"
        cor={destaque ? colors.primary : colors.textPrimary}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {valor}
      </Texto>
    </Cartao>
  );
}

const styles = criarEstilos(() => ({
  cartao: { flexBasis: "47%", flexGrow: 1, minWidth: 0, gap: 4, padding: 14 },
}));
