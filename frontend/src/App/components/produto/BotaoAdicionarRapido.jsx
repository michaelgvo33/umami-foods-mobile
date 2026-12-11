import { useEffect, useRef, useState } from "react";
import { ActivityIndicator } from "react-native";

import { useCarrinho } from "../../context/CarrinhoContext";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import Pressionavel from "../efeitos/Pressionavel";
import Icon from "../ui/Icon";

export default function BotaoAdicionarRapido({ produto }) {
  const { adicionar } = useCarrinho();
  const [estado, setEstado] = useState("parado");
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const esgotado = typeof produto.estoque === "number" && produto.estoque <= 0;

  async function aoTocar() {
    if (estado === "enviando" || esgotado) return;

    setEstado("enviando");
    try {
      await adicionar(produto.idProduto, 1);
      setEstado("ok");
    } catch {
      setEstado("erro");
    }
    timer.current = setTimeout(() => setEstado("parado"), 1400);
  }

  const icone = estado === "ok" ? "check" : estado === "erro" ? "x" : "plus";

  return (
    <Pressionavel
      onPress={aoTocar}
      escala={0.8}
      escalaHover={1.12}
      disabled={esgotado}
      style={[styles.botao, estado === "ok" && styles.ok, esgotado && styles.off]}
      accessibilityRole="button"
      accessibilityLabel={`Adicionar ${produto.nome} ao carrinho`}
      hitSlop={6}
    >
      {estado === "enviando" ? (
        <ActivityIndicator size="small" color={colors.sobrePrimario} />
      ) : (
        <Icon name={icone} size={16} color={estado === "ok" ? colors.white : colors.sobrePrimario} strokeWidth={3} />
      )}
    </Pressionavel>
  );
}

const styles = criarEstilos(() => ({
  botao: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.primaryFundo,
    alignItems: "center",
    justifyContent: "center",
  },
  ok: { backgroundColor: colors.sucessoFundo },
  off: { opacity: 0.35 },
}));
