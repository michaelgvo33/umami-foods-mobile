// Grava clientes e pedidos: rode só com a API no banco LOCAL (npm run api:testes). Passo a passo em docs/TESTES.md.
// LARGURA=360 testa um celular pequeno; as capturas de tela ficam em testes/capturas/<largura>/.
const http = require("http"), fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const { codigoDeRecuperacao, contaDeTeste } = require("./apoio.cjs");

const ADMIN = contaDeTeste("ADMIN");
const DIST = process.env.DIST ?? path.join(__dirname, "..", "frontend", "dist");
const FOTO_TESTE = path.join(__dirname, "foto-teste.jpg");
const LARGURA = Number(process.env.LARGURA || 390);
const PASTA = path.join(__dirname, "capturas", String(LARGURA));
fs.mkdirSync(PASTA, { recursive: true });
const sufixo = Date.now().toString(36);
const EMAIL = `ana.${sufixo}@example.com`;

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]); if (p === "/") p = "/index.html";
  const f = path.join(DIST, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(200, { "Content-Type": "text/html" }); return res.end(fs.readFileSync(path.join(DIST, "index.html"))); }
  const tipos = { ".js": "application/javascript", ".ttf": "font/ttf", ".html": "text/html", ".png": "image/png", ".webp": "image/webp", ".ico": "image/x-icon" };
  res.writeHead(200, { "Content-Type": tipos[path.extname(f)] || "application/octet-stream" }); res.end(fs.readFileSync(f));
});

const resultados = []; const problemas = [];
const ok = (nome, cond, detalhe = "") => { resultados.push(`${cond ? "OK " : "FALHOU"}  ${nome}${detalhe ? ` (${detalhe})` : ""}`); if (!cond) problemas.push(nome); };

(async () => {
  await new Promise((r) => server.listen(8090, "127.0.0.1", r));
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await browser.newContext({ viewport: { width: LARGURA, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const page = await ctx.newPage();
  const errosPagina = []; page.on("pageerror", (e) => errosPagina.push(String(e)));
  const respostas500 = []; page.on("response", (r) => { if (r.url().includes(":8080/api") && r.status() >= 500) respostas500.push(`${r.status()} ${r.url()}`); });
  page.on("dialog", (d) => d.accept());
  // As fotos do catálogo vêm de DENTRO do app (assets/fotos/<id>.webp). Qualquer pedido ao Unsplash é registrado
  // (e bloqueado): o app tem que funcionar sem internet, então essa lista deve terminar vazia.
  const fotosDaInternet = [];
  await page.route(/images\.unsplash\.com/, (route) => { fotosDaInternet.push(route.request().url().split("?")[0]); route.abort(); });
  const fotosNaTela = () => page.evaluate(() => [...new Set([...document.querySelectorAll("img")].map((i) => /\/fotos\/([0-9a-f]+-[0-9a-f]+)\./.exec(i.getAttribute("src") || "")?.[1]).filter(Boolean))]);
  globalThis.__pagina = page;
  await page.route(/viacep\.com\.br|brasilapi/, (route) => route.fulfill({ status: 200, contentType: "application/json",
    body: JSON.stringify({ cep: "01310-100", logradouro: "Avenida Paulista", bairro: "Bela Vista", localidade: "São Paulo", uf: "SP" }) }));

  async function medir(nome) {
    await page.waitForTimeout(600);
    const fora = await page.evaluate((largura) => {
      const lista = [];
      for (const el of document.querySelectorAll("body *")) {
        const st = getComputedStyle(el); if (st.display === "none" || st.visibility === "hidden") continue;
        let x = el; let rolagem = false; while (x && x !== document.body) { const s = getComputedStyle(x); if (s.overflowX === "auto" || s.overflowX === "scroll" || s.overflow === "hidden" && x !== el) { rolagem = rolagem || s.overflowX !== "visible"; } if (s.overflowX === "auto" || s.overflowX === "scroll") { rolagem = true; break; } x = x.parentElement; }
        if (rolagem) continue;
        const r = el.getBoundingClientRect(); if (r.width === 0 || r.height === 0) continue;
        if (r.right > largura + 1 || r.left < -1) { const t = (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0, 40); if (t) lista.push(`${t} [${Math.round(r.left)}..${Math.round(r.right)}]`); }
      }
      return [...new Set(lista)].slice(0, 5);
    }, LARGURA);
    if (fora.length) ok(`${nome}: nada passa da borda`, false, fora.join(" | "));
    await page.screenshot({ path: path.join(PASTA, `${nome}.png`) });
  }
  const botao = (nome) => page.getByRole("button", { name: nome, exact: true }).locator("visible=true").first();
  const campo = (placeholder) => page.locator(`input[placeholder="${placeholder}"]:visible, textarea[placeholder="${placeholder}"]:visible`).first();
  const texto = (t) => page.getByText(t, { exact: false }).locator("visible=true").first();

  await page.goto("http://127.0.0.1:8090/");
  await campo("seu@email.com").waitFor({ timeout: 20000 });
  await medir("01-login");
  await botao("Criar conta gratuita").click();
  await campo("Seu nome").waitFor();
  await campo("Seu nome").fill("Ana Souza");
  await campo("seu@email.com").fill(EMAIL);
  await page.locator('input[placeholder*="Mínimo de 8"]:visible').first().fill("Senha1234");
  await campo("Repita a senha").fill("Senha1234");
  await campo("00000-000").fill("01310100");
  await page.waitForTimeout(1200);
  const numero = page.locator('input[placeholder="Nº"]:visible').first();
  if (await numero.count()) await numero.fill("1000"); else await page.getByLabel(/Número/).first().fill("1000");
  await botao("Criar conta").click();
  await campo("Digite sua senha").waitFor({ timeout: 15000 });
  ok("cadastro cria a conta e volta ao login", true);

  await campo("seu@email.com").fill(EMAIL);
  await campo("Digite sua senha").fill("Senha1234");
  await botao("Entrar na conta").click();
  await texto("pedir hoje?").waitFor({ timeout: 15000 });
  ok("login entra no app", true);

  await page.waitForTimeout(800);
  const home = await page.evaluate(() => document.body.innerText);
  ok("início cumprimenta o cliente pelo nome", /Olá, Ana/.test(home));
  ok("vitrine tem o selo 'Oferta do mês'", /Oferta do mês/i.test(home));
  ok("oferta mostra o desconto", /\d+%\s*OFF/.test(home));
  ok("início sem lista de produtos repetida (produtos só no catálogo)", !/Mais pedidos/.test(home));
  ok("início sem 'Dúvidas e suporte' (fica só no Perfil)", !/Dúvidas e suporte/.test(home) && (await page.getByRole("button", { name: "Dúvidas e suporte" }).locator("visible=true").count()) === 0);
  const atalhosCatalogo = await page.evaluate(() => [...document.querySelectorAll('[role="button"],[role="link"]')].filter((e) => e.offsetParent && /cat[aá]logo/i.test((e.getAttribute("aria-label") || e.innerText || "").trim())).length);
  ok("início com um único 'Ver catálogo' (nas Categorias)", atalhosCatalogo === 1, `${atalhosCatalogo} atalhos`);
  const tamanhoCategoria = await page.evaluate(() => Math.round(Math.min(...[...document.querySelectorAll('[aria-label^="Categoria "]')].map((b) => b.getBoundingClientRect().width))));
  ok("categorias do início em destaque (ladrilhos grandes)", tamanhoCategoria >= 96, `${tamanhoCategoria} px`);
  const semDica = await page.evaluate(() => [...document.querySelectorAll('[role="button"],[role="tab"],[role="switch"],[role="search"]')].filter((e) => e.offsetParent && !e.getAttribute("title")).length);
  ok("todo item clicável mostra o nome ao passar o mouse (title)", semDica === 0, `${semDica} sem dica`);
  const categoriasCortadas = await page.evaluate((largura) => [...document.querySelectorAll('[aria-label^="Categoria "]')].filter((b) => { const r = b.getBoundingClientRect(); return r.right > largura || r.left < 0; }).length, LARGURA);
  ok("nenhuma categoria cortada na borda (Embalagens inclusive)", categoriasCortadas === 0);
  await page.getByRole("switch", { name: "Tema escuro" }).first().click();
  await page.waitForTimeout(1200);
  ok("trocar o tema mantém a tela atual (Início)", await texto("pedir hoje?").isVisible());
  await page.getByRole("switch", { name: "Tema escuro" }).first().click();
  await page.waitForTimeout(1200);
  await page.getByRole("search", { name: "Buscar produtos" }).first().click();
  await page.locator('input[placeholder="Buscar arroz, shoyu, hashi…"]:visible').first().fill("ar");
  await texto("resultado").waitFor({ timeout: 8000 });
  const achados = await page.evaluate(() => [...document.querySelectorAll('[role="button"][aria-label]')].filter((b) => b.offsetParent).map((b) => b.getAttribute("aria-label")).filter((n) => !/^(Favoritar|Remover|Adicionar|Voltar|Limpar)/.test(n)));
  ok("busca 'ar' só traz produtos que começam com 'ar'", achados.length > 0 && achados.every((n) => /^ar/i.test(n)), achados.join(", "));
  await page.getByRole("button", { name: "Voltar" }).first().click();
  await page.waitForTimeout(600);
  await medir("02-home");

  await page.getByRole("tab", { name: /Catálogo/ }).locator("visible=true").first().click();
  await texto("produtos em").waitFor({ timeout: 10000 });
  await page.waitForTimeout(800);
  const categorias = await page.evaluate(() => [...new Set([...document.querySelectorAll('[aria-label^="Categoria "]')].map((b) => b.getAttribute("aria-label")))]);
  const fotosCatalogo = new Set();
  for (const nome of categorias) {
    await page.getByRole("button", { name: nome, exact: true }).locator("visible=true").first().click();
    await page.waitForTimeout(900);
    for (let i = 0; i < 4; i++) { await page.mouse.wheel(0, 1200); await page.waitForTimeout(150); }
    (await fotosNaTela()).forEach((id) => fotosCatalogo.add(id));
    await page.mouse.wheel(0, -20000);
  }
  const nomesNoCatalogo = await page.evaluate(() => [...document.querySelectorAll('[role="button"][aria-label]')].map((b) => b.getAttribute("aria-label")).filter((n) => !/^(Favoritar|Remover|Adicionar|Categoria|Buscar|Voltar)/.test(n)));
  ok("catálogo mostra uma foto diferente para cada produto", fotosCatalogo.size >= 29 + categorias.length, `${fotosCatalogo.size} fotos diferentes (29 produtos + ${categorias.length} categorias)`);
  await page.mouse.wheel(0, -20000);
  await medir("03-catalogo");

  await page.getByRole("tab", { name: /Início/ }).locator("visible=true").first().click();
  await page.getByRole("button", { name: "Arroz Koshihikari 5kg", exact: true }).locator("visible=true").first().click();
  await texto("Unidade").waitFor({ timeout: 10000 });
  const produtoTxt = await page.evaluate(() => document.body.innerText);
  ok("produto mostra 'oferta de <mês>'", /oferta de \w+/i.test(produtoTxt));
  await medir("04-produto-promocao");
  await page.getByRole("button", { name: /^Adicionar, R\$/ }).locator("visible=true").first().click();
  await texto("adicionado ao carrinho").waitFor({ timeout: 10000 });
  await botao("Ver carrinho").click();
  await texto("Total com frete").waitFor({ timeout: 10000 });
  await page.waitForTimeout(500);
  ok("arroz aparece COM a foto dele no carrinho (arquivo do app)", (await fotosNaTela()).includes("1686820740687-426a7b9b2043"));
  const carrinhoTxt = await page.evaluate(() => document.body.innerText);
  ok("carrinho cobra o preço promocional e mostra o antigo", /R\$ 39,90/.test(carrinhoTxt) && /antes R\$ 45,90/.test(carrinhoTxt));
  await medir("05-carrinho");

  async function finalizar(metodo) {
    // Depois de um pedido, o detalhe fica por cima das abas: volta para elas.
    if (await page.getByRole("button", { name: "Ver meus pedidos", exact: true }).locator("visible=true").count()) {
      await botao("Ver meus pedidos").click();
      await page.waitForTimeout(500);
    }
    if (!(await texto("Total com frete").isVisible().catch(() => false))) {
      await page.getByRole("tab", { name: /Catálogo/ }).locator("visible=true").first().click();
      await page.getByRole("button", { name: "Categoria Molhos e Temperos", exact: true }).locator("visible=true").first().click();
      await page.getByRole("button", { name: "Shoyu Kikkoman 500ml", exact: true }).locator("visible=true").first().click();
      await texto("Unidade").waitFor({ timeout: 10000 });
      await page.getByRole("button", { name: /^Adicionar, R\$/ }).locator("visible=true").first().click();
      await texto("adicionado ao carrinho").waitFor({ timeout: 10000 });
      await botao("Ver carrinho").click();
      await texto("Total com frete").waitFor({ timeout: 10000 });
    }
    await botao("Finalizar").click();
    await texto("Entregar em").waitFor({ timeout: 10000 });
    if (metodo === "PIX") {
      await campo("CPF, e-mail ou celular").fill("ana@example.com");
    } else {
      await page.getByRole("radio", { name: metodo === "CREDITO" ? "Crédito" : "Débito" }).click();
      await campo("0000 0000 0000 0000").fill("4111111111111111");
      await campo("Como está no cartão").fill("ANA SOUZA");
      await campo("MM/AA").fill("1230");
      await campo("000").fill("123");
    }
    if (metodo === "PIX") await medir("06-checkout-pix"); else if (metodo === "CREDITO") await medir("07-checkout-credito");
    await page.getByRole("button", { name: /Confirmar pedido/ }).first().click();
    const sucesso = await texto("Pedido realizado!").waitFor({ timeout: 15000 }).then(() => true).catch(() => false);
    const corpo = await page.evaluate(() => document.body.innerText);
    ok(`checkout ${metodo} finaliza sem Internal Server Error`, sucesso && !/Internal Server Error/i.test(corpo), sucesso ? "" : corpo.slice(0, 200));
    return corpo;
  }
  const corpoPix = await finalizar("PIX");
  await medir("08-pedido-realizado");

  await finalizar("CREDITO");
  const corpoDebito = await finalizar("DEBITO");
  ok("pagamento aparece com rótulo legível", /Cartão de débito/.test(corpoDebito));

  await page.getByRole("button", { name: "Cancelar pedido", exact: true }).first().click();
  await texto("Pedido cancelado").waitFor({ timeout: 10000 });
  ok("cliente cancela pedido pendente", true);

  await botao("Ver meus pedidos").click();
  await texto("Em andamento").waitFor({ timeout: 10000 });
  await page.waitForTimeout(600);
  let pedidosTxt = await page.evaluate(() => document.body.innerText);
  ok("aba 'Em andamento · 2' (PIX e crédito)", /Em andamento · 2/.test(pedidosTxt), pedidosTxt.match(/Em andamento[^\n]*/)?.[0]);
  ok("aba 'Histórico · 3'", /Histórico · 3/.test(pedidosTxt));
  await medir("09-pedidos-andamento");
  await page.getByRole("tab", { name: /Histórico/ }).locator("visible=true").first().click();
  await texto("Histórico de pedidos").waitFor({ timeout: 5000 });
  pedidosTxt = await page.evaluate(() => document.body.innerText);
  ok("histórico identificado com título, resumo e mês", /Histórico de pedidos/.test(pedidosTxt) && /Total gasto/.test(pedidosTxt) && /NOVEMBRO DE 2026/.test(pedidosTxt));
  await medir("10-pedidos-historico");

  await botao("Limpar histórico").click();
  await texto("pedido finalizado").waitFor({ timeout: 5000 });
  await medir("10b-limpar-historico");
  await botao("Ocultar").click();
  ok("limpar histórico oculta o pedido cancelado", await texto("1 pedido ocultado do histórico").waitFor({ timeout: 8000 }).then(() => true).catch(() => false));
  pedidosTxt = await page.evaluate(() => document.body.innerText);
  ok("pedidos em andamento continuam depois de limpar", /Em andamento · 2/.test(pedidosTxt) && /Histórico · 2/.test(pedidosTxt));

  await page.getByRole("tab", { name: /Perfil/ }).locator("visible=true").first().click();
  await texto("Meus favoritos").waitFor({ timeout: 10000 });
  const perfilTxt = await page.evaluate(() => document.body.innerText);
  ok("perfil com 'Dúvidas e suporte' e sem 'Créditos das fotos'", /Dúvidas e suporte/.test(perfilTxt) && !/Créditos das fotos/.test(perfilTxt));
  await botao("Sobre nós").click();
  ok("'Sobre nós' abre o texto da empresa", await texto("é uma distribuidora de produtos orientais").waitFor({ timeout: 8000 }).then(() => true).catch(() => false));
  await medir("11a-sobre-nos");
  await page.getByRole("button", { name: "Voltar" }).locator("visible=true").first().click();
  await texto("Meus favoritos").waitFor({ timeout: 10000 });
  await medir("11-perfil-sem-foto");
  const [seletor] = await Promise.all([page.waitForEvent("filechooser", { timeout: 10000 }), page.getByRole("button", { name: /foto de perfil/ }).first().click()]);
  await seletor.setFiles(FOTO_TESTE);
  // A foto abre na tela de recorte (enquadrar o rosto): confirma o enquadramento sugerido.
  await botao("Usar foto").waitFor({ timeout: 10000 });
  await medir("11b-recorte-da-foto");
  await botao("Usar foto").click();
  const fotoOk = await texto("Foto atualizada!").waitFor({ timeout: 15000 }).then(() => true).catch(() => false);
  const temFotoNoAvatar = await page.evaluate(() => [...document.querySelectorAll("img")].some((i) => (i.getAttribute("src") || "").startsWith("data:image/jpeg")));
  ok("cliente coloca foto de perfil", fotoOk && temFotoNoAvatar);
  await medir("12-perfil-com-foto");

  await page.getByRole("button", { name: "Sair da conta", exact: true }).first().click();
  await campo("Digite sua senha").waitFor({ timeout: 10000 });
  await campo("seu@email.com").fill(EMAIL);
  await page.getByRole("button", { name: "Esqueceu a senha?" }).first().click();
  await texto("ETAPA 1 DE 3").waitFor({ timeout: 10000 });
  await medir("13-recuperar-1");
  await botao("Enviar código").click();
  await texto("Modo demonstração").waitFor({ timeout: 10000 });
  ok("o código de recuperação não aparece na tela", !/\b\d{3} ?\d{3}\b/.test(await page.evaluate(() => document.body.innerText)));
  await campo("000000").fill(await codigoDeRecuperacao(EMAIL));
  await page.locator('input[placeholder="Mínimo de 8 caracteres"]:visible').first().fill("NovaSenha9");
  await campo("Repita a nova senha").fill("NovaSenha9");
  await medir("14-recuperar-2");
  await botao("Salvar nova senha").click();
  await texto("Senha alterada!").waitFor({ timeout: 10000 });
  await botao("Entrar com a nova senha").click();
  await campo("Digite sua senha").waitFor({ timeout: 10000 });
  ok("login volta com o e-mail preenchido", (await campo("seu@email.com").inputValue()) === EMAIL);
  await campo("Digite sua senha").fill("Senha1234");
  await botao("Entrar na conta").click();
  ok("senha antiga não entra mais", await texto("E-mail ou senha inválidos").waitFor({ timeout: 8000 }).then(() => true).catch(() => false));
  await campo("Digite sua senha").fill("NovaSenha9");
  await botao("Entrar na conta").click();
  ok("nova senha entra", await texto("pedir hoje?").waitFor({ timeout: 10000 }).then(() => true).catch(() => false));
  await page.getByRole("tab", { name: /Perfil/ }).locator("visible=true").first().click();
  await texto("Meus favoritos").waitFor();
  ok("cliente comum não vê a área do admin", !(await page.getByRole("button", { name: "Área do administrador" }).count()));
  await page.getByRole("button", { name: "Sair da conta", exact: true }).first().click();

  await campo("seu@email.com").fill(ADMIN.email);
  await campo("Digite sua senha").fill(ADMIN.senha);
  await botao("Entrar na conta").click();
  await texto("pedir hoje?").waitFor({ timeout: 10000 });
  await page.getByRole("tab", { name: /Perfil/ }).locator("visible=true").first().click();
  await page.getByRole("button", { name: "Área do administrador" }).first().click();
  await texto("Faturamento do mês").waitFor({ timeout: 10000 });
  ok("admin abre o painel", true);
  await medir("15-admin-painel");
  await page.getByRole("tab", { name: "Pedidos", exact: true }).locator("visible=true").first().click();
  await page.waitForTimeout(800);
  await page.getByRole("button", { name: /Pedido PED-.*Pendente/ }).first().click();
  await texto("Mudar status").waitFor({ timeout: 10000 });
  await page.getByRole("radio", { name: "Confirmado" }).click();
  await campo("Ex.: pagamento aprovado").fill("Pagamento aprovado");
  await medir("16-admin-pedido");
  await botao("Salvar novo status").click();
  ok("admin muda status do pedido", await texto("Status atualizado").waitFor({ timeout: 10000 }).then(() => true).catch(() => false));
  await page.getByRole("button", { name: /Voltar/ }).first().click();
  await page.getByRole("tab", { name: "Produtos", exact: true }).locator("visible=true").first().click();
  await page.getByRole("button", { name: "Editar Arroz Cateto Integral 5kg" }).first().click();
  await texto("Promoção do mês").waitFor({ timeout: 10000 });
  await campo("Vazio = sem promoção").fill("33,90");
  await page.getByRole("switch", { name: "Destaque do mês" }).click();
  await medir("17-admin-produto");
  await botao("Salvar alterações").click();
  await page.waitForTimeout(1500);
  ok("admin coloca produto na promoção do mês", await page.getByRole("button", { name: "Editar Arroz Cateto Integral 5kg" }).isVisible());

  ok("nenhuma foto do catálogo veio da internet (funciona offline)", fotosDaInternet.length === 0, fotosDaInternet.slice(0, 3).join(" | "));
  ok("nenhum erro 500 da API durante o teste", respostas500.length === 0, respostas500.join(" | "));
  ok("nenhum erro de JavaScript na página", errosPagina.length === 0, errosPagina.slice(0, 2).join(" | "));
  console.log(resultados.join("\n"));
  console.log(problemas.length ? `\nFALHAS: ${problemas.length}` : `\nTUDO OK (${resultados.length} verificações) em ${LARGURA}px`);
  await browser.close(); server.close();
  process.exit(problemas.length ? 1 : 0);
})().catch(async (e) => { await globalThis.__pagina?.screenshot({ path: path.join(PASTA, "ERRO.png") }).catch(() => {}); console.log(resultados.join("\n")); console.error("ERRO:", e.message.split("\n").slice(0, 6).join("\n")); process.exit(2); });
