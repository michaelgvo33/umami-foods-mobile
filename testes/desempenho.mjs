// Grava clientes e pedidos: rode só com a API no banco LOCAL (npm run api:testes). Passo a passo em docs/TESTES.md.
const API = process.env.API_URL ?? "http://localhost:8080/api";
const USUARIOS = Number(process.env.USUARIOS ?? 20);
const SEGUNDOS = Number(process.env.SEGUNDOS ?? 15);
// Metas (p95) para um app de pedidos rodando local: leitura < 300 ms, escrita < 800 ms.
const METAS = { leitura: 300, escrita: 800 };

async function chamar(metodo, caminho, { corpo, token } = {}) {
  const inicio = performance.now();
  const r = await fetch(`${API}${caminho}`, {
    method: metodo,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  await r.text();
  return { ms: performance.now() - inicio, status: r.status };
}

const medidas = {};
function registrar(nome, tipo, { ms, status }) {
  const m = (medidas[nome] ??= { tipo, tempos: [], erros: 0 });
  m.tempos.push(ms);
  if (status >= 500) m.erros += 1;
}
const percentil = (lista, p) => [...lista].sort((a, b) => a - b)[Math.min(lista.length - 1, Math.floor((p / 100) * lista.length))];

async function usuario(n, fim) {
  const sufixo = `${Date.now().toString(36)}${n}`;
  const email = `carga.${sufixo}@example.com`;
  await chamar("POST", "/auth/cadastro", {
    corpo: { nome: `Carga ${n}`, email, senha: "Carga1234", confirmarSenha: "Carga1234", cep: "01310100",
      logradouro: "Avenida Paulista", numero: String(n), bairro: "Bela Vista", cidade: "São Paulo", estado: "SP" },
  });
  const login = await fetch(`${API}/auth/login`, { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha: "Carga1234" }) }).then((r) => r.json());
  const { token, idUsuario } = login;
  const enderecos = await fetch(`${API}/enderecos/usuario/${idUsuario}`, { headers: { Authorization: `Bearer ${token}` } }).then((r) => r.json());
  const idEndereco = enderecos[0].idEndereco;

  let i = 0;
  while (Date.now() < fim) {
    i += 1;
    registrar("GET /produtos", "leitura", await chamar("GET", "/produtos"));
    registrar("GET /produtos/destaques", "leitura", await chamar("GET", "/produtos/destaques"));
    registrar("GET /produtos/{id}", "leitura", await chamar("GET", `/produtos/${(i % 20) + 1}`));
    registrar("POST /carrinho", "escrita", await chamar("POST", `/carrinho/usuario/${idUsuario}/produto/${(i % 10) + 1}`, { token, corpo: { quantidade: 1 } }));
    registrar("GET /carrinho", "leitura", await chamar("GET", `/carrinho/usuario/${idUsuario}`, { token }));
    if (i % 3 === 0) {
      registrar("POST /pedidos", "escrita", await chamar("POST", "/pedidos", { token,
        corpo: { idUsuario, idEndereco, formaPagamento: "PIX", itens: [{ idProduto: (i % 10) + 1, quantidade: 1 }] } }));
      registrar("GET /pedidos/usuario", "leitura", await chamar("GET", `/pedidos/usuario/${idUsuario}`, { token }));
    }
  }
}

const inicio = Date.now();
const fim = inicio + SEGUNDOS * 1000;
console.log(`Carga: ${USUARIOS} usuários simultâneos por ${SEGUNDOS}s em ${API}\n`);
await Promise.all(Array.from({ length: USUARIOS }, (_, n) => usuario(n, fim)));
const duracao = (Date.now() - inicio) / 1000;

let total = 0;
let falhou = false;
console.log("Rota                      reqs    p50     p95     máx   erros 5xx  meta p95");
for (const [nome, m] of Object.entries(medidas)) {
  total += m.tempos.length;
  const p95 = percentil(m.tempos, 95);
  const passou = p95 <= METAS[m.tipo] && m.erros === 0;
  if (!passou) falhou = true;
  console.log(
    `${nome.padEnd(24)} ${String(m.tempos.length).padStart(5)} ${percentil(m.tempos, 50).toFixed(0).padStart(5)}ms ${p95.toFixed(0).padStart(5)}ms ${Math.max(...m.tempos).toFixed(0).padStart(5)}ms ${String(m.erros).padStart(6)}     ${passou ? "OK" : "ACIMA"} (${METAS[m.tipo]}ms)`,
  );
}
console.log(`\nTotal: ${total} requisições em ${duracao.toFixed(1)}s = ${(total / duracao).toFixed(0)} req/s`);
process.exit(falhou ? 1 : 0);
