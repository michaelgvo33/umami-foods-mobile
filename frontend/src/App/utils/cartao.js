import { onlyDigits } from "./masks";

// Validações do cartão do checkout (demonstração: os dados do cartão nunca são enviados nem guardados).
const BANDEIRAS = [
  {
    nome: "Elo",
    teste: /^(4011|4312|4389|4514|4576|5041|5066|5067|509|6277|6362|6363|650|6516|6550)/,
    tamanho: 16,
    cvv: 3,
  },
  { nome: "Hipercard", teste: /^(606282|3841)/, tamanho: 16, cvv: 3 },
  { nome: "Amex", teste: /^3[47]/, tamanho: 15, cvv: 4 },
  { nome: "Mastercard", teste: /^(5[1-5]|2[2-7])/, tamanho: 16, cvv: 3 },
  { nome: "Visa", teste: /^4/, tamanho: 16, cvv: 3 },
];

export const detectarBandeira = (numero) => BANDEIRAS.find((b) => b.teste.test(onlyDigits(numero))) ?? null;

export function formatarNumeroCartao(valor) {
  const d = onlyDigits(valor).slice(0, 16);

  if (/^3[47]/.test(d)) return [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(" ");
  return d.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function formatarValidade(valor) {
  const d = onlyDigits(valor).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export function passaNoLuhn(numero) {
  const digitos = onlyDigits(numero);
  if (digitos.length < 13) return false;

  const soma = [...digitos].reverse().reduce((total, digito, indice) => {
    let valor = Number(digito);
    if (indice % 2 === 1) {
      valor *= 2;
      if (valor > 9) valor -= 9;
    }
    return total + valor;
  }, 0);

  return soma % 10 === 0;
}

function validadeEmDia(validade, agora) {
  const [mes, ano] = validade.split("/").map(Number);
  if (!mes || mes > 12 || Number.isNaN(ano)) return false;

  return new Date(2000 + ano, mes, 0, 23, 59, 59) >= agora; // vale até o último dia do mês
}

export function validarCartao({ numero, nome, validade, cvv }, agora = new Date()) {
  const digitos = onlyDigits(numero);
  const bandeira = detectarBandeira(numero);

  if (!digitos) return "Informe o número do cartão.";
  if (bandeira ? digitos.length !== bandeira.tamanho : digitos.length < 13) return "Número do cartão incompleto.";
  if (!passaNoLuhn(digitos)) return "Número do cartão inválido.";
  if (nome.trim().length < 3) return "Informe o nome como está impresso no cartão.";
  if (!/^\d{2}\/\d{2}$/.test(validade)) return "Informe a validade no formato MM/AA.";
  if (!validadeEmDia(validade, agora)) return "Cartão vencido ou validade inválida.";

  const tamanhoCvv = bandeira?.cvv ?? 3;
  if (onlyDigits(cvv).length !== tamanhoCvv) return `O código de segurança tem ${tamanhoCvv} dígitos.`;

  return null;
}
