import { onlyDigits } from "../utils/masks";
import { ApiError, requisitar } from "./http";

// Consulta de CEP em serviços públicos e gratuitos: tenta o ViaCEP e, se ele estiver fora do ar,
// o BrasilAPI. Só o CEP é enviado.
const TIMEOUT_MS = 6000;

const FONTES = [
  {
    url: (cep) => `https://viacep.com.br/ws/${cep}/json/`,
    // O ViaCEP responde 200 com { erro: true } quando o CEP não existe.
    normalizar: (d) =>
      d.erro ? null : { logradouro: d.logradouro, bairro: d.bairro, cidade: d.localidade, estado: d.uf },
  },
  {
    url: (cep) => `https://brasilapi.com.br/api/cep/v2/${cep}`,
    normalizar: (d) => ({ logradouro: d.street, bairro: d.neighborhood, cidade: d.city, estado: d.state }),
  },
];

const naoEncontrado = () =>
  new ApiError("CEP não encontrado. Confira os números ou preencha o endereço.", { status: 404 });

export async function buscarEnderecoPorCep(cepBruto) {
  const cep = onlyDigits(cepBruto);

  if (cep.length !== 8) throw new ApiError("O CEP deve ter 8 números.", { status: 400 });

  for (const fonte of FONTES) {
    try {
      const endereco = fonte.normalizar(await requisitar(fonte.url(cep), { timeout: TIMEOUT_MS }));
      if (endereco) return endereco;

      throw naoEncontrado();
    } catch (erro) {
      if (erro.status === 404) throw naoEncontrado(); // CEP inexistente: não adianta tentar outra fonte
      // Falha de rede ou serviço fora do ar: tenta a próxima fonte.
    }
  }

  throw new ApiError("Não foi possível consultar o CEP agora. Preencha o endereço manualmente.");
}
