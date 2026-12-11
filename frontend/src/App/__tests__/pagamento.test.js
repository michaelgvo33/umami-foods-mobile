import { detectarBandeira, passaNoLuhn, validarCartao } from "../utils/cartao";
import { formaDePagamento, rotuloPagamento } from "../utils/pagamento";
import { detectarTipoChave, validarChavePix } from "../utils/pix";

test("forma de pagamento gravada é curta (cabe em qualquer coluna)", () => {
  expect(formaDePagamento("PIX")).toBe("PIX");
  expect(formaDePagamento("CREDITO", 3)).toBe("Crédito 3x");
  expect(formaDePagamento("DEBITO")).toBe("Débito");
  for (const forma of ["PIX", formaDePagamento("CREDITO", 12), "Débito"]) expect(forma.length).toBeLessThanOrEqual(20);
});

test("rótulo legível na tela, inclusive para textos antigos", () => {
  expect(rotuloPagamento("Crédito 3x")).toBe("Cartão de crédito · 3x");
  expect(rotuloPagamento("Crédito 1x")).toBe("Cartão de crédito · à vista");
  expect(rotuloPagamento("Débito")).toBe("Cartão de débito");
  expect(rotuloPagamento("Cartão de crédito · 2x")).toBe("Cartão de crédito · 2x");
  expect(rotuloPagamento(null)).toBe("—");
});

describe("cartão fictício", () => {
  const valido = { numero: "4111 1111 1111 1111", nome: "ANA SOUZA", validade: "12/30", cvv: "123" };

  test("Luhn e bandeira", () => {
    expect(passaNoLuhn("4111111111111111")).toBe(true);
    expect(passaNoLuhn("4111111111111112")).toBe(false);
    expect(detectarBandeira("4111111111111111")?.nome).toMatch(/visa/i);
  });

  test("cartão válido passa; vencido e com número errado não", () => {
    const hoje = new Date(2026, 10, 19);
    expect(validarCartao(valido, hoje)).toBeNull();
    expect(validarCartao({ ...valido, validade: "01/25" }, hoje)).toEqual(expect.any(String));
    expect(validarCartao({ ...valido, numero: "4111 1111 1111 1112" }, hoje)).toEqual(expect.any(String));
  });
});

describe("chave PIX", () => {
  test("reconhece o tipo", () => {
    expect(detectarTipoChave("ana@example.com")).toMatch(/mail/i);
    expect(detectarTipoChave("529.982.247-25")).toMatch(/cpf/i);
  });

  test("valida CPF pelo dígito verificador", () => {
    expect(validarChavePix("529.982.247-25")).toBeNull();
    expect(validarChavePix("111.111.111-11")).toEqual(expect.any(String));
    expect(validarChavePix("")).toEqual(expect.any(String));
  });
});
