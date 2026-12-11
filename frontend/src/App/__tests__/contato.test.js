import { api } from "../services/api";
import { enviarContato } from "../services/contatoService";

jest.mock("../services/api", () => ({
  api: { post: jest.fn() },
}));

beforeEach(() => {
  jest.clearAllMocks();
});

test("envia os dados do contato sem bloquear o envio de token da sessão", async () => {
  const dados = {
    nome: "Ana",
    email: "ana@email.com",
    assunto: "Dúvida",
    mensagem: "Gostaria de mais informações.",
  };

  await enviarContato(dados);

  expect(api.post).toHaveBeenCalledWith("/contatos", dados);
});
