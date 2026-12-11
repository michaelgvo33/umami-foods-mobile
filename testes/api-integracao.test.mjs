// Grava clientes, pedidos e estoque: rode só com a API no banco LOCAL (veja docs/TESTES.md).
import assert from "node:assert/strict";
import { before, describe, test } from "node:test";

import apoio from "./apoio.cjs";

const { codigoDeRecuperacao, contaDeTeste } = apoio;
const API = process.env.API_URL ?? "http://localhost:8080/api";
const ADMIN = contaDeTeste("ADMIN");
const CLIENTE = contaDeTeste("CLIENTE");
const sufixo = Date.now().toString(36);

async function chamar(metodo, caminho, { corpo, token } = {}) {
  const resposta = await fetch(`${API}${caminho}`, {
    method: metodo,
    headers: {
      ...(corpo !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: corpo === undefined ? undefined : typeof corpo === "string" ? corpo : JSON.stringify(corpo),
  });
  const texto = await resposta.text();
  let dados = texto;
  try {
    dados = JSON.parse(texto);
  } catch {
    /* rotas que respondem texto puro */
  }
  return { status: resposta.status, dados };
}

const entrar = async ({ email, senha }) => (await chamar("POST", "/auth/login", { corpo: { email, senha } })).dados;

let admin;
let cliente;
let novo;

before(async () => {
  admin = await entrar(ADMIN);
  cliente = await entrar(CLIENTE);
  assert.ok(admin.token && cliente.token, "As contas de teste precisam existir (database/05 e 07; veja docs/TESTES.md).");
});

describe("Status e catálogo (rotas públicas)", () => {
  test("GET /status: API e banco completos", async () => {
    const { status, dados } = await chamar("GET", "/status");
    assert.equal(status, 200);
    assert.equal(dados.banco, "ok", `Problemas no banco: ${JSON.stringify(dados.problemas)}`);
  });

  test("endereço que não existe responde 404 (e não erro 500)", async () => {
    assert.equal((await chamar("GET", "/saude")).status, 404);
    assert.equal((await chamar("GET", "/rota-que-nao-existe")).status, 404);
  });

  test("produtos têm uma foto diferente cada", async () => {
    const { dados } = await chamar("GET", "/produtos");
    assert.ok(dados.length >= 20);
    const fotos = dados.map((p) => p.imagem).filter(Boolean);
    assert.equal(new Set(fotos).size, fotos.length, "Há fotos repetidas entre produtos");
  });

  test("destaques do mês vêm em promoção, com desconto calculado", async () => {
    const { dados } = await chamar("GET", "/produtos/destaques");
    assert.ok(dados.length > 0);
    for (const p of dados) {
      assert.equal(p.destaque, true);
      if (p.emPromocao) {
        assert.ok(p.precoAtual < p.preco);
        assert.ok(p.percentualDesconto > 0);
      }
    }
  });

  test("busca por nome e filtro por categoria", async () => {
    const busca = await chamar("GET", "/produtos?busca=shoyu");
    assert.ok(busca.dados.length >= 2 && busca.dados.every((p) => /shoyu/i.test(p.nome)));
    const categoria = await chamar("GET", "/produtos?idCategoria=6");
    assert.ok(categoria.dados.length > 0 && categoria.dados.every((p) => p.idCategoria === 6));
  });
});

describe("Cadastro, login e recuperação de senha", () => {
  const email = `teste.${sufixo}@example.com`;

  test("senha fraca é recusada no cadastro", async () => {
    const r = await chamar("POST", "/auth/cadastro", {
      corpo: { nome: "Fraca", email: `fraca.${sufixo}@example.com`, senha: "12345678", confirmarSenha: "12345678" },
    });
    assert.equal(r.status, 400);
    assert.match(r.dados.erro, /letras e números/);
  });

  test("cadastro + login devolvem token e papel CLIENTE", async () => {
    const r = await chamar("POST", "/auth/cadastro", {
      corpo: {
        nome: "Cliente Teste", email, telefone: "21988887777", senha: "Teste1234", confirmarSenha: "Teste1234",
        cep: "01310100", logradouro: "Avenida Paulista", numero: "1000", bairro: "Bela Vista", cidade: "São Paulo", estado: "SP",
      },
    });
    assert.equal(r.status, 201);
    novo = await entrar({ email, senha: "Teste1234" });
    assert.ok(novo.token);
    assert.equal(novo.papel, "CLIENTE");
  });

  test("e-mail duplicado é recusado", async () => {
    const r = await chamar("POST", "/auth/cadastro", {
      corpo: { nome: "Dup", email, senha: "Teste1234", confirmarSenha: "Teste1234" },
    });
    assert.equal(r.status, 400);
  });

  test("esqueci a senha: o código não volta na resposta, troca a senha e derruba a sessão antiga", async () => {
    const pedido = await chamar("POST", "/auth/recuperar-senha", { corpo: { email } });
    assert.equal(pedido.status, 200);
    assert.doesNotMatch(JSON.stringify(pedido.dados), /\b\d{6}\b/, "o código não pode vir na resposta");
    assert.equal(pedido.dados.modoDemonstracao, true, "Rode a API com npm run api:testes (modo demonstração)");
    const codigo = await codigoDeRecuperacao(email);
    assert.notEqual(codigo, "000000");

    const errado = await chamar("POST", "/auth/redefinir-senha", {
      corpo: { email, codigo: "000000", novaSenha: "NovaSenha1", confirmarSenha: "NovaSenha1" },
    });
    assert.equal(errado.status, 400);

    const certo = await chamar("POST", "/auth/redefinir-senha", {
      corpo: { email, codigo, novaSenha: "NovaSenha1", confirmarSenha: "NovaSenha1" },
    });
    assert.equal(certo.status, 200);

    const sessaoAntiga = await chamar("GET", `/perfil/${novo.idUsuario}`, { token: novo.token });
    assert.equal(sessaoAntiga.status, 401);
    novo = await entrar({ email, senha: "NovaSenha1" });
    assert.ok(novo.token);

    const reuso = await chamar("POST", "/auth/redefinir-senha", {
      corpo: { email, codigo, novaSenha: "OutraSenha2", confirmarSenha: "OutraSenha2" },
    });
    assert.equal(reuso.status, 400, "Código já usado não pode valer de novo");
  });

  test("recuperação responde igual exista ou não a conta", async () => {
    const existe = await chamar("POST", "/auth/recuperar-senha", { corpo: { email } });
    const naoExiste = await chamar("POST", "/auth/recuperar-senha", { corpo: { email: `ninguem.${sufixo}@example.com` } });
    assert.equal(naoExiste.status, 200);
    assert.deepEqual(naoExiste.dados, existe.dados);
  });
});

describe("Perfil e foto", () => {
  const fotoPequena =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

  test("salva, lê e remove a foto de perfil", async () => {
    const salvo = await chamar("PUT", `/perfil/${novo.idUsuario}/foto`, { token: novo.token, corpo: { foto: fotoPequena } });
    assert.equal(salvo.status, 200);
    assert.equal(salvo.dados.foto, fotoPequena);
    const removido = await chamar("DELETE", `/perfil/${novo.idUsuario}/foto`, { token: novo.token });
    assert.equal(removido.dados.foto, null);
  });

  test("recusa arquivo que não é imagem e foto grande demais", async () => {
    const script = await chamar("PUT", `/perfil/${novo.idUsuario}/foto`, {
      token: novo.token,
      corpo: { foto: "data:text/html;base64,PHNjcmlwdD4=" },
    });
    assert.equal(script.status, 400);
    const enorme = await chamar("PUT", `/perfil/${novo.idUsuario}/foto`, {
      token: novo.token,
      corpo: { foto: `data:image/jpeg;base64,${"A".repeat(1_600_000)}` },
    });
    assert.equal(enorme.status, 400);
  });
});

describe("Compra de ponta a ponta", () => {
  let idEndereco;
  let pedidoPix;

  test("carrinho mostra preço promocional e a foto do produto", async () => {
    await chamar("DELETE", `/carrinho/usuario/${novo.idUsuario}`, { token: novo.token });
    const add = await chamar("POST", `/carrinho/usuario/${novo.idUsuario}/produto/1`, {
      token: novo.token,
      corpo: { quantidade: 2 },
    });
    assert.equal(add.status, 200);
    const { dados } = await chamar("GET", `/carrinho/usuario/${novo.idUsuario}`, { token: novo.token });
    const arroz = dados.itens.find((i) => i.idProduto === 1);
    // O carrinho devolve a mesma foto do produto (no banco da escola ela é vazia e o app escolhe pelo id).
    const produto = (await chamar("GET", "/produtos/1")).dados;
    assert.equal(arroz.imagem ?? null, produto.imagem ?? null, "Foto do carrinho diferente da do produto");
    assert.equal(arroz.emPromocao, true);
    assert.ok(arroz.preco < arroz.precoOriginal);
  });

  test("PIX, crédito e débito finalizam (sem Internal Server Error)", async () => {
    const enderecos = await chamar("GET", `/enderecos/usuario/${novo.idUsuario}`, { token: novo.token });
    idEndereco = enderecos.dados[0].idEndereco;
    for (const forma of ["PIX", "Crédito 3x", "Débito"]) {
      const r = await chamar("POST", "/pedidos", {
        token: novo.token,
        corpo: { idUsuario: novo.idUsuario, idEndereco, formaPagamento: forma, itens: [{ idProduto: 6, quantidade: 1 }] },
      });
      assert.equal(r.status, 201, `${forma}: ${JSON.stringify(r.dados)}`);
      assert.equal(r.dados.formaPagamento, forma);
      assert.equal(r.dados.itens[0].idProduto, 6);
      if (forma === "PIX") pedidoPix = r.dados;
    }
  });

  test("pedido cobra o preço promocional e tira o item do carrinho", async () => {
    const r = await chamar("POST", "/pedidos", {
      token: novo.token,
      corpo: { idUsuario: novo.idUsuario, idEndereco, formaPagamento: "PIX", itens: [{ idProduto: 1, quantidade: 2 }] },
    });
    assert.equal(r.status, 201);
    const produto = (await chamar("GET", "/produtos/1")).dados;
    assert.equal(r.dados.itens[0].precoUnitario, produto.precoAtual);
    const carrinho = await chamar("GET", `/carrinho/usuario/${novo.idUsuario}`, { token: novo.token });
    assert.equal(carrinho.dados.itens.length, 0);
  });

  test("histórico lista os pedidos do cliente com linha do tempo", async () => {
    const r = await chamar("GET", `/pedidos/usuario/${novo.idUsuario}`, { token: novo.token });
    assert.equal(r.status, 200);
    assert.ok(r.dados.length >= 4);
    assert.ok(r.dados[0].linhaDoTempo.length >= 1);
  });

  test("cliente cancela pedido pendente e o estoque volta", async () => {
    const antes = (await chamar("GET", "/produtos/6")).dados.estoque;
    const r = await chamar("PUT", `/pedidos/${pedidoPix.idPedido}/cancelar`, { token: novo.token });
    assert.equal(r.status, 200);
    assert.equal(r.dados.status, "Cancelado");
    const depois = (await chamar("GET", "/produtos/6")).dados.estoque;
    assert.equal(depois, antes + 1);
    const deNovo = await chamar("PUT", `/pedidos/${pedidoPix.idPedido}/cancelar`, { token: novo.token });
    assert.equal(deNovo.status, 400);
  });

  test("compras simultâneas: sem erro 500 e sem vender acima do estoque", async () => {
    await chamar("PUT", "/admin/produtos/25", { token: admin.token, corpo: { estoque: 5 } });
    const compras = await Promise.all(
      Array.from({ length: 8 }, () =>
        chamar("POST", "/pedidos", {
          token: novo.token,
          corpo: { idUsuario: novo.idUsuario, idEndereco, formaPagamento: "PIX", itens: [{ idProduto: 25, quantidade: 1 }] },
        }),
      ),
    );
    const status = compras.map((c) => c.status);
    assert.equal(status.filter((s) => s === 201).length, 5, `status: ${status.join(",")}`);
    assert.equal(status.filter((s) => s === 400).length, 3);
    assert.equal((await chamar("GET", "/produtos/25")).dados.estoque, 0);
    await chamar("PUT", "/admin/produtos/25", { token: admin.token, corpo: { estoque: 50 } });
  });

  test("estoque insuficiente é recusado com mensagem clara", async () => {
    const antes = (await chamar("GET", "/produtos/24")).dados.estoque;
    await chamar("PUT", "/admin/produtos/24", { token: admin.token, corpo: { estoque: 3 } });
    try {
      const r = await chamar("POST", "/pedidos", {
        token: novo.token,
        corpo: { idUsuario: novo.idUsuario, idEndereco, formaPagamento: "PIX", itens: [{ idProduto: 24, quantidade: 5 }] },
      });
      assert.equal(r.status, 400);
      assert.match(r.dados.erro, /Estoque insuficiente/);
    } finally {
      await chamar("PUT", "/admin/produtos/24", { token: admin.token, corpo: { estoque: antes } });
    }
  });

  test("mais de 99 unidades por produto e quantidades enormes são recusadas", async () => {
    const pedir = (itens) =>
      chamar("POST", "/pedidos", { token: novo.token, corpo: { idUsuario: novo.idUsuario, idEndereco, formaPagamento: "PIX", itens } });
    assert.equal((await pedir([{ idProduto: 6, quantidade: 100 }])).status, 400);
    assert.equal((await pedir([{ idProduto: 6, quantidade: 60 }, { idProduto: 6, quantidade: 60 }])).status, 400);
    const estouro = await pedir([{ idProduto: 6, quantidade: 2147483647 }, { idProduto: 6, quantidade: 2147483647 }]);
    assert.equal(estouro.status, 400, "a soma não pode estourar e virar pedido com total negativo");
  });

  test("limpar histórico oculta só os pedidos finalizados do próprio cliente", async () => {
    const antes = (await chamar("GET", `/pedidos/usuario/${novo.idUsuario}`, { token: novo.token })).dados;
    const finalizados = antes.filter((p) => ["Entregue", "Cancelado"].includes(p.status)).length;
    assert.ok(finalizados >= 1, "o teste de cancelamento deixou ao menos um pedido cancelado");

    const alheio = await chamar("DELETE", `/pedidos/usuario/${cliente.idUsuario}/historico`, { token: novo.token });
    assert.equal(alheio.status, 403);

    const r = await chamar("DELETE", `/pedidos/usuario/${novo.idUsuario}/historico`, { token: novo.token });
    assert.equal(r.status, 200);
    assert.equal(r.dados.ocultados, finalizados);

    const depois = (await chamar("GET", `/pedidos/usuario/${novo.idUsuario}`, { token: novo.token })).dados;
    assert.equal(depois.length, antes.length - finalizados);
    assert.ok(depois.every((p) => !["Entregue", "Cancelado"].includes(p.status)));
    const paraOAdmin = (await chamar("GET", "/admin/pedidos", { token: admin.token })).dados;
    assert.ok(paraOAdmin.some((p) => p.idPedido === pedidoPix.idPedido), "o pedido oculto continua no banco para o admin");

    const deNovo = await chamar("DELETE", `/pedidos/usuario/${novo.idUsuario}/historico`, { token: novo.token });
    assert.equal(deNovo.dados.ocultados, 0);
  });
});

describe("Área do administrador", () => {
  test("painel com números do mês", async () => {
    const r = await chamar("GET", "/admin/resumo", { token: admin.token });
    assert.equal(r.status, 200);
    assert.ok(r.dados.pedidosMes >= 1);
    assert.ok(typeof r.dados.faturamentoMes === "number");
  });

  test("admin muda o status e o cliente vê na linha do tempo", async () => {
    const pedidos = await chamar("GET", "/admin/pedidos?status=Pendente", { token: admin.token });
    const alvo = pedidos.dados.find((p) => p.idUsuario === novo.idUsuario);
    const r = await chamar("PUT", `/admin/pedidos/${alvo.idPedido}/status`, {
      token: admin.token,
      corpo: { status: "Confirmado", observacao: "Pagamento aprovado" },
    });
    assert.equal(r.status, 200);
    const visto = await chamar("GET", `/pedidos/${alvo.idPedido}`, { token: novo.token });
    assert.equal(visto.dados.status, "Confirmado");
    assert.equal(visto.dados.linhaDoTempo.at(-1).observacao, "Pagamento aprovado");
  });

  test("admin coloca e tira um produto da promoção", async () => {
    // Promoção = 80% do preço atual do produto (funciona com o banco de demonstração e com o da escola)
    const preco = (await chamar("GET", "/produtos/2")).dados.preco;
    const promocional = Math.round(preco * 80) / 100;
    const promo = await chamar("PUT", "/admin/produtos/2", { token: admin.token, corpo: { precoPromocional: promocional, destaque: true } });
    assert.equal(promo.status, 200);
    assert.equal(promo.dados.emPromocao, true);
    const invalida = await chamar("PUT", "/admin/produtos/2", { token: admin.token, corpo: { precoPromocional: 999 } });
    assert.equal(invalida.status, 400);
    const volta = await chamar("PUT", "/admin/produtos/2", { token: admin.token, corpo: { precoPromocional: 0, destaque: false } });
    assert.equal(volta.dados.emPromocao, false);
  });

  test("clientes e mensagens", async () => {
    const clientes = await chamar("GET", "/admin/clientes", { token: admin.token });
    assert.ok(clientes.dados.some((c) => c.email === CLIENTE.email));
    assert.ok(clientes.dados.every((c) => !("senhaHash" in c) && !("foto" in c)));
    const contatos = await chamar("GET", "/admin/contatos", { token: admin.token });
    assert.equal(contatos.status, 200);
  });
});

describe("Segurança", () => {
  test("sem token: rotas do cliente e do admin respondem 401", async () => {
    assert.equal((await chamar("GET", `/carrinho/usuario/${cliente.idUsuario}`)).status, 401);
    assert.equal((await chamar("GET", "/admin/resumo")).status, 401);
  });

  test("cliente não acessa a área do admin (403)", async () => {
    assert.equal((await chamar("GET", "/admin/resumo", { token: cliente.token })).status, 403);
  });

  test("um cliente não lê nem compra em nome de outro (IDOR)", async () => {
    assert.equal((await chamar("GET", `/perfil/${cliente.idUsuario}`, { token: novo.token })).status, 403);
    assert.equal((await chamar("GET", `/pedidos/usuario/${cliente.idUsuario}`, { token: novo.token })).status, 403);
    let pedidosDoKenji = await chamar("GET", `/pedidos/usuario/${cliente.idUsuario}`, { token: cliente.token });
    if (pedidosDoKenji.dados.length === 0) {
      // Banco sem pedidos do Kenji (ex.: o da escola): ele faz um pedido antes
      const enderecoKenji = (await chamar("GET", `/enderecos/usuario/${cliente.idUsuario}`, { token: cliente.token })).dados[0];
      await chamar("POST", "/pedidos", {
        token: cliente.token,
        corpo: { idUsuario: cliente.idUsuario, idEndereco: enderecoKenji.idEndereco, formaPagamento: "PIX", itens: [{ idProduto: 3, quantidade: 1 }] },
      });
      pedidosDoKenji = await chamar("GET", `/pedidos/usuario/${cliente.idUsuario}`, { token: cliente.token });
    }
    const idAlheio = pedidosDoKenji.dados[0].idPedido;
    assert.equal((await chamar("GET", `/pedidos/${idAlheio}`, { token: novo.token })).status, 403);
    const compra = await chamar("POST", "/pedidos", {
      token: novo.token,
      corpo: { idUsuario: cliente.idUsuario, idEndereco: 1, formaPagamento: "PIX", itens: [{ idProduto: 1, quantidade: 1 }] },
    });
    assert.equal(compra.status, 403);
  });

  test("CORS: só as origens configuradas recebem permissão do navegador", async () => {
    const permitida = await fetch(`${API}/produtos`, { headers: { Origin: "http://localhost:8081" } });
    assert.equal(permitida.headers.get("access-control-allow-origin"), "http://localhost:8081");
    const estranha = await fetch(`${API}/produtos`, { headers: { Origin: "https://site-qualquer.example" } });
    assert.equal(estranha.headers.get("access-control-allow-origin"), null);
  });

  test("token inválido ou adulterado é recusado", async () => {
    const r = await chamar("GET", `/perfil/${cliente.idUsuario}`, { token: `${cliente.token}x` });
    assert.equal(r.status, 401);
  });

  test("respostas nunca trazem hash de senha nem token salvo", async () => {
    const enderecos = await chamar("GET", `/enderecos/usuario/${cliente.idUsuario}`, { token: cliente.token });
    const perfil = await chamar("GET", `/perfil/${cliente.idUsuario}`, { token: cliente.token });
    const texto = JSON.stringify([enderecos.dados, perfil.dados]);
    assert.doesNotMatch(texto, /senhaHash|senha_hash|tokenHash|\$2[aby]\$/);
  });

  test("injeção de SQL na busca não quebra nem vaza dados", async () => {
    const r = await chamar("GET", `/produtos?busca=${encodeURIComponent("' OR '1'='1")}`);
    assert.equal(r.status, 200);
    assert.equal(r.dados.length, 0);
  });

  test("JSON malformado responde 400 com mensagem, não 500", async () => {
    const r = await chamar("POST", "/auth/login", { corpo: "{email: " });
    assert.equal(r.status, 400);
    assert.ok(r.dados.erro);
  });

  test("força bruta no login é freada (429)", async () => {
    const alvo = { email: `alvo.${sufixo}@example.com`, senha: "errada" };
    const status = [];
    for (let i = 0; i < 7; i += 1) status.push((await chamar("POST", "/auth/login", { corpo: alvo })).status);
    assert.ok(status.includes(429), `Esperava 429, veio ${status.join(",")}`);
  });

  test("dois aparelhos ficam logados ao mesmo tempo", async () => {
    const celular = await entrar(CLIENTE);
    const computador = await entrar(CLIENTE);
    assert.equal((await chamar("GET", `/perfil/${celular.idUsuario}`, { token: celular.token })).status, 200);
    assert.equal((await chamar("GET", `/perfil/${computador.idUsuario}`, { token: computador.token })).status, 200);
  });

  test("logout invalida o token", async () => {
    const sessao = await entrar(CLIENTE);
    assert.equal((await chamar("POST", "/auth/logout", { token: sessao.token })).status, 200);
    assert.equal((await chamar("GET", `/perfil/${sessao.idUsuario}`, { token: sessao.token })).status, 401);
    assert.equal((await chamar("GET", `/perfil/${cliente.idUsuario}`, { token: cliente.token })).status, 200);
  });
});
