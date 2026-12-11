import { formatarMoeda, lerValor, valorParaCampo } from "../utils/format";
import { validarCadastro, validarNovaSenha } from "../utils/validators";

test("formatarMoeda no padrão brasileiro", () => {
  expect(formatarMoeda(45.9)).toBe("R$ 45,90");
  expect(formatarMoeda(1234.5)).toBe("R$ 1.234,50");
  expect(formatarMoeda("abc")).toBe("R$ 0,00");
});

test("lerValor aceita vírgula, ponto de milhar e rejeita lixo", () => {
  expect(lerValor("45,90")).toBe(45.9);
  expect(lerValor("1.234,5")).toBe(1234.5);
  expect(lerValor("R$ 39,90")).toBe(39.9);
  expect(lerValor("45.9")).toBe(45.9);
  expect(lerValor("12,345")).toBeNaN();
  expect(lerValor("")).toBeNaN();
  expect(valorParaCampo(39.9)).toBe("39,90");
  expect(valorParaCampo(null)).toBe("");
});

test("senha nova segue a mesma regra da API", () => {
  expect(validarNovaSenha("abc", "abc")).toMatch(/8 caracteres/);
  expect(validarNovaSenha("12345678", "12345678")).toMatch(/letras e números/);
  expect(validarNovaSenha("Senha123", "Senha124")).toMatch(/não coincidem/);
  expect(validarNovaSenha("Senha123", "Senha123")).toBeNull();
});

test("cadastro completo é aceito e senha fraca é recusada", () => {
  const form = {
    nome: "Ana Souza",
    email: "ana@example.com",
    telefone: "21988887777",
    senha: "Senha123",
    confirmarSenha: "Senha123",
    cep: "01310-100",
    logradouro: "Avenida Paulista",
    numero: "1000",
    complemento: "",
    bairro: "Bela Vista",
    cidade: "São Paulo",
    estado: "SP",
  };
  expect(validarCadastro(form)).toBeNull();
  expect(validarCadastro({ ...form, senha: "senhasemnumero", confirmarSenha: "senhasemnumero" })).toMatch(
    /letras e números/,
  );
});
