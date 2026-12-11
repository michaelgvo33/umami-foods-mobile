const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

// 45.9 -> "R$ 45,90" | 1234.5 -> "R$ 1.234,50"
// Feito à mão (sem Intl) para ficar igual no navegador, no Android e no iOS.
export function formatarMoeda(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) return "R$ 0,00";

  const [inteiro, centavos] = Math.abs(numero).toFixed(2).split(".");
  const comPontos = inteiro.replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return `${numero < 0 ? "-" : ""}R$ ${comPontos},${centavos}`;
}

export function lerValor(texto) {
  const limpo = String(texto ?? "")
    .trim()
    .replace(/\s|R\$/g, "");
  if (!limpo) return NaN;
  const normalizado = limpo.includes(",") ? limpo.replace(/\./g, "").replace(",", ".") : limpo;
  return /^\d+(\.\d{1,2})?$/.test(normalizado) ? Number(normalizado) : NaN;
}

export const valorParaCampo = (valor) =>
  Number.isFinite(Number(valor)) && valor !== null && valor !== "" ? Number(valor).toFixed(2).replace(".", ",") : "";

export function formatarDataPedido(valor) {
  const data = new Date(valor);
  if (Number.isNaN(data.getTime())) return "";

  return `${String(data.getDate()).padStart(2, "0")} de ${MESES[data.getMonth()]} de ${data.getFullYear()}`;
}

export const formatarMesAno = (data) => `${MESES[data.getMonth()]} de ${data.getFullYear()}`;

export const nomeDoMes = (data = new Date()) => {
  const mes = MESES[data.getMonth()];
  return mes.charAt(0).toUpperCase() + mes.slice(1);
};

export function numeroDoPedido(pedido) {
  const data = new Date(pedido?.dataPedido);
  const ano = Number.isNaN(data.getTime()) ? new Date().getFullYear() : data.getFullYear();

  return `PED-${ano}-${String(pedido?.idPedido ?? 0).padStart(4, "0")}`;
}

export function saudacao(agora = new Date()) {
  const hora = agora.getHours();
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

export const textoItens = (quantidade) => `${quantidade} ${quantidade === 1 ? "item" : "itens"}`;

export const primeiroNome = (nome) =>
  String(nome ?? "")
    .trim()
    .split(/\s+/)[0] ?? "";

export function iniciais(nome) {
  const partes = String(nome ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (partes.length === 0) return "?";

  return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : "")).toUpperCase();
}
