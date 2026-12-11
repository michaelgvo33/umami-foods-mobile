// Roda o Maven Wrapper da pasta backend/ a partir da raiz, no Windows, no macOS ou no Linux.
//   node scripts/backend.mjs spring-boot:run            banco definido no .env (padrão: faculdade)
//   node scripts/backend.mjs --testes spring-boot:run   banco LOCAL + modo demonstração + log em testes/.saida/api.log
//   node scripts/backend.mjs test                       testes unitários da API
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const backend = path.join(raiz, "backend");
const args = process.argv.slice(2);
const env = { ...process.env };

// Os testes de sistema gravam clientes e pedidos: por isso sempre no banco local, nunca no da faculdade.
if (args[0] === "--testes") {
  args.shift();
  const log = path.join(raiz, "testes", ".saida", "api.log");
  fs.mkdirSync(path.dirname(log), { recursive: true });
  fs.rmSync(log, { force: true });
  Object.assign(env, { UMAMI_BANCO_MODO: "local", UMAMI_MODO_DEMO: "true", LOGGING_FILE_NAME: log });
}

// No Windows o .cmd precisa do shell e do caminho completo (o cmd pode não procurar na pasta atual).
const windows = process.platform === "win32";
const mvnw = path.join(backend, windows ? "mvnw.cmd" : "mvnw");
const processo = windows
  ? spawn(`"${mvnw}" -B ${args.join(" ")}`, { cwd: backend, env, stdio: "inherit", shell: true })
  : spawn(mvnw, ["-B", ...args], { cwd: backend, env, stdio: "inherit" });
processo.on("exit", (codigo) => process.exit(codigo ?? 1));
