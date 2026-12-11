// Forma de pagamento gravada no pedido: textos CURTOS ("PIX", "Crédito 3x", "Débito") que cabem em qualquer
// coluna do banco. Na tela mostramos o rótulo completo. Dados do cartão nunca vão para a API.

export function formaDePagamento(chave, parcelas = 1) {
  if (chave === "CREDITO") return `Crédito ${Math.max(1, Number(parcelas) || 1)}x`;
  if (chave === "DEBITO") return "Débito";
  return "PIX";
}

// "Crédito 3x" -> "Cartão de crédito · 3x"; aceita também os textos antigos ("Cartão de crédito · 3x").
export function rotuloPagamento(forma) {
  if (!forma) return "—";
  const credito = /^cr[eé]dito\s+(\d+)x$/i.exec(forma.trim());
  if (credito) return Number(credito[1]) > 1 ? `Cartão de crédito · ${credito[1]}x` : "Cartão de crédito · à vista";
  if (/^d[eé]bito$/i.test(forma.trim())) return "Cartão de débito";
  return forma;
}
