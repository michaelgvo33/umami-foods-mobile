const fs = require("fs");
const path = require("path");

const LOG_API = process.env.UMAMI_LOG_API ?? path.join(__dirname, ".saida", "api.log");

// As senhas das contas de teste não ficam no código: vêm do .env (TESTE_ADMIN_* e TESTE_CLIENTE_*).
function contaDeTeste(tipo) {
  const email = process.env[`TESTE_${tipo}_EMAIL`];
  const senha = process.env[`TESTE_${tipo}_SENHA`];
  if (!email || !senha) {
    throw new Error(`Defina TESTE_${tipo}_EMAIL e TESTE_${tipo}_SENHA no arquivo .env (veja docs/TESTES.md).`);
  }
  return { email, senha };
}

// O código de recuperação nunca volta na resposta da API: no modo demonstração ele vai só para o log.
async function codigoDeRecuperacao(email, { tentativas = 40, esperaMs = 250 } = {}) {
  for (let i = 0; i < tentativas; i += 1) {
    if (fs.existsSync(LOG_API)) {
      const linhas = fs.readFileSync(LOG_API, "utf8").split(/\r?\n/);
      const codigos = linhas
        .map((l) => l.match(/recupera\S* para (\S+): (\d{6})/))
        .filter((m) => m && m[1].toLowerCase() === email.toLowerCase());
      if (codigos.length) return codigos[codigos.length - 1][2];
    }
    await new Promise((r) => setTimeout(r, esperaMs));
  }
  throw new Error(`Código de recuperação de ${email} não apareceu em ${LOG_API}. Rode a API com "npm run api:testes".`);
}

module.exports = { LOG_API, contaDeTeste, codigoDeRecuperacao };
