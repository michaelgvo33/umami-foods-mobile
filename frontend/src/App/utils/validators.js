import { isValidCEP, isValidEmail, isValidPhone, onlyDigits } from "./masks";

const REGEX_NOME = /^[\p{L}\p{M}]+(?:[ '’-][\p{L}\p{M}]+)*$/u;
const REGEX_LETRA = /[a-zA-ZÀ-ÿ]/;

export const ENDERECO_VAZIO = {
  cep: "",
  logradouro: "",
  numero: "",
  complemento: "",
  bairro: "",
  cidade: "",
  estado: "",
};

export function validarEndereco(e) {
  if (
    !e.cep.trim() ||
    !e.logradouro.trim() ||
    !e.numero.trim() ||
    !e.bairro.trim() ||
    !e.cidade.trim() ||
    !e.estado.trim()
  ) {
    return "Preencha CEP, logradouro, número, bairro, cidade e estado.";
  }
  if (!isValidCEP(e.cep)) return "O CEP deve conter exatamente 8 números.";
  if (!REGEX_LETRA.test(e.logradouro)) return "Digite um logradouro válido, como Rua das Flores.";
  if (!/\d/.test(e.numero)) return "O número do imóvel deve conter pelo menos um número.";
  if (!REGEX_LETRA.test(e.bairro)) return "Digite um nome de bairro válido.";
  if (!REGEX_NOME.test(e.cidade.trim())) return "Digite um nome de cidade válido, sem números.";
  if (!/^[A-Z]{2}$/.test(e.estado.trim().toUpperCase()))
    return "Informe a sigla do estado com 2 letras, como RJ ou SP.";

  return null;
}

export const enderecoParaApi = (e) => ({
  cep: onlyDigits(e.cep),
  logradouro: e.logradouro.trim(),
  numero: e.numero.trim(),
  complemento: e.complemento.trim(),
  bairro: e.bairro.trim(),
  cidade: e.cidade.trim(),
  estado: e.estado.trim().toUpperCase(),
});

// Mesma regra da API: 8 a 72 caracteres, com letras e números. Devolve a mensagem de erro ou null.
export function validarNovaSenha(senha, confirmacao) {
  if (!senha || senha.length < 8) return "A senha deve ter pelo menos 8 caracteres.";
  if (senha.length > 72) return "A senha pode ter no máximo 72 caracteres.";
  if (!/[A-Za-z]/.test(senha) || !/\d/.test(senha)) return "A senha deve ter letras e números.";
  if (senha !== confirmacao) return "As senhas não coincidem.";
  return null;
}

export function validarCadastro(form) {
  if (!form.nome.trim() || !form.email.trim() || !form.senha || !form.confirmarSenha) {
    return "Preencha nome, e-mail, senha e confirmação.";
  }
  if (!REGEX_NOME.test(form.nome.trim())) return "Digite um nome válido, sem números.";
  if (!isValidEmail(form.email)) return "Digite um e-mail válido. Exemplo: nome@email.com.";
  if (form.telefone && !isValidPhone(form.telefone)) return "Digite um telefone com DDD e 10 ou 11 dígitos.";
  return validarNovaSenha(form.senha, form.confirmarSenha) ?? validarEndereco(form);
}

export const montarPayloadCadastro = (form) => ({
  nome: form.nome.trim(),
  email: form.email.trim().toLowerCase(),
  telefone: onlyDigits(form.telefone),
  senha: form.senha,
  confirmarSenha: form.confirmarSenha,
  ...enderecoParaApi(form),
});
