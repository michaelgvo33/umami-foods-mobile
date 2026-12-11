import { isValidEmail, onlyDigits } from "./masks";

function digitoVerificador(digitos, pesos) {
  const resto = pesos.reduce((total, peso, i) => total + Number(digitos[i]) * peso, 0) % 11;
  return resto < 2 ? 0 : 11 - resto;
}

function cpfValido(cpf) {
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

  return (
    digitoVerificador(cpf, [10, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(cpf[9]) &&
    digitoVerificador(cpf, [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(cpf[10])
  );
}

function cnpjValido(cnpj) {
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) return false;

  const pesos = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  return (
    digitoVerificador(cnpj, pesos.slice(1)) === Number(cnpj[12]) && digitoVerificador(cnpj, pesos) === Number(cnpj[13])
  );
}

export function detectarTipoChave(valor) {
  const texto = String(valor ?? "").trim();
  const digitos = onlyDigits(texto);

  if (texto.includes("@")) return isValidEmail(texto) ? "E-mail" : null;
  if (/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/i.test(texto)) return "Chave aleatória";
  if (cpfValido(digitos)) return "CPF";
  if (cnpjValido(digitos)) return "CNPJ";
  if (/^(55)?[1-9]{2}9\d{8}$/.test(digitos)) return "Celular";

  return null;
}

export function validarChavePix(valor) {
  if (!String(valor ?? "").trim()) return "Informe a sua chave PIX.";
  return detectarTipoChave(valor) ? null : "Chave inválida. Use CPF, CNPJ, e-mail, celular ou chave aleatória.";
}

// Código "copia e cola" fictício (não é um BR Code válido: nenhum pagamento é gerado).
export function gerarCodigoPixDemonstracao(valor, referencia = Date.now()) {
  const centavos = String(Math.round(Number(valor) * 100)).padStart(6, "0");
  const sufixo = String(referencia).slice(-8);

  return `00020126UMAMIFOODS.DEMO5204000053039865406${centavos}5802BR5911UMAMI FOODS6014RIO DE JANEIRO62${sufixo}6304DEMO`;
}
