import { ApiError, requisitar } from "../services/http";

const resposta = (status, corpo) => ({
  ok: status < 400,
  status,
  text: () => Promise.resolve(typeof corpo === "string" ? corpo : JSON.stringify(corpo)),
});

beforeEach(() => {
  jest.spyOn(console, "log").mockImplementation(() => {});
  jest.spyOn(console, "warn").mockImplementation(() => {});
});

afterEach(() => {
  delete global.fetch;
  jest.restoreAllMocks();
});

test("usa o campo 'erro' da API", async () => {
  global.fetch = jest.fn(() => Promise.resolve(resposta(400, { erro: "Estoque insuficiente para: Arroz" })));
  await expect(requisitar("http://x/api/pedidos")).rejects.toMatchObject({
    status: 400,
    message: "Estoque insuficiente para: Arroz",
  });
});

test("500 cru do Spring vira uma explicação útil", async () => {
  global.fetch = jest.fn(() =>
    Promise.resolve(
      resposta(500, { timestamp: "x", status: 500, error: "Internal Server Error", path: "/api/pedidos" }),
    ),
  );
  const erro = await requisitar("http://x/api/pedidos").catch((e) => e);
  expect(erro).toBeInstanceOf(ApiError);
  expect(erro.message).not.toMatch(/^Internal Server Error$/);
  expect(erro.message).toMatch(/\/api\/status/);
});

test("rota que responde texto vira { mensagem }", async () => {
  global.fetch = jest.fn(() => Promise.resolve(resposta(200, "Produto adicionado ao carrinho.")));
  await expect(requisitar("http://x/api/carrinho")).resolves.toEqual({ mensagem: "Produto adicionado ao carrinho." });
});

test("falha de rede vira ApiError com status 0", async () => {
  global.fetch = jest.fn(() => Promise.reject(new TypeError("Failed to fetch")));
  const erro = await requisitar("http://x/api", { mensagemRede: "Sem conexão" }).catch((e) => e);
  expect(erro).toMatchObject({ status: 0, message: "Sem conexão" });
});
