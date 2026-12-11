# API Umami Foods

Spring Boot na pasta `backend/`, porta 8080. Todas as rotas começam com `http://<host>:8080/api`.

## Como ligar

- Junto com o app: `npm start` na pasta principal (veja [COMO-RODAR.md](COMO-RODAR.md)).
- Só a API: `npm run backend`.
- As credenciais do banco vêm do arquivo `.env` da pasta principal (modelo em `.env.example`). Ele nunca vai para o git.

## Configuração (no `.env`)

| Variável | Padrão | Para quê |
|---|---|---|
| `DB_URL`, `DB_USER`, `DB_PASSWORD` | — | Banco da faculdade |
| `UMAMI_BANCO_MODO` | `faculdade` | `faculdade`: sem conexão, a API não sobe e explica o motivo. `local`: banco `umami` deste computador. `auto`: tenta a faculdade e, se ela não responder, usa o local |
| `UMAMI_MODO_DEMO` | `false` | `true`: o código de "Esqueci a senha" aparece no terminal da API (nunca na resposta) |
| `UMAMI_CORS_ORIGENS` | `localhost` e `127.0.0.1` nas portas 8081 (app) e 8090 (teste e2e) | Endereços que podem chamar a API pelo navegador |
| `UMAMI_LOCAL_SENHA` | a do `database/00-usuario-local.sql` | Senha do usuário `umami_app` do banco local |

As demais regras ficam em `backend/src/main/resources/application.properties`: tentativas de login (5 a cada 15 minutos), validade da sessão (7 dias) e ajustes automáticos do banco na subida.

## Segurança

- **Login com token:** `Authorization: Bearer <token>`. O token é aleatório (256 bits); o banco guarda só o SHA-256 dele, uma linha por aparelho.
- **Rotas 🔒 sempre exigem login.** O cliente só acessa os próprios dados: o interceptor confere o dono pela rota que o Spring escolheu, e os services conferem de novo. `/api/admin/**` é só para o papel ADMIN.
- **Senhas com BCrypt.** Login e recuperação de senha têm limite de tentativas por e-mail e IP.
- **Erros:** sempre `{ "erro": "mensagem" }` com o status certo (400 regra, 401 sem login, 403 sem permissão, 404 não encontrado, 409 recusado pelo banco, 429 tentativas demais, 500 erro do servidor). Só as mensagens de regra de negócio vão para o cliente; a causa técnica fica no terminal da API.
- **CORS** só para as origens configuradas. O app no celular não passa por CORS.

## Conta

| Método e rota | Corpo | Resposta |
|---|---|---|
| POST `/auth/cadastro` | `nome, email, telefone, senha, confirmarSenha, cep, logradouro, numero, complemento, bairro, cidade, estado` | 201, **texto** `Usuário cadastrado com sucesso! ID: 12` |
| POST `/auth/login` | `{ email, senha }` | `{ idUsuario, nome, email, papel (CLIENTE/ADMIN), token, tokenExpiraEm, mensagem }` |
| POST `/auth/logout` 🔒 | — | `{ mensagem }`; encerra só este aparelho |
| POST `/auth/recuperar-senha` | `{ email }` | `{ mensagem, minutosValidade, modoDemonstracao }`, igual exista ou não o e-mail. O código **nunca** vem na resposta |
| POST `/auth/redefinir-senha` | `{ email, codigo, novaSenha, confirmarSenha }` | `{ mensagem }`; encerra todas as sessões. Até 5 tentativas por código |
| GET · PUT `/perfil/{u}` 🔒 | PUT: `{ nome, telefone }` | `{ idUsuario, nome, email, telefone, dataCadastro, papel, foto }` |
| PUT · DELETE `/perfil/{u}/foto` 🔒 | PUT: `{ foto: "data:image/jpeg;base64,..." }` (até 1,5 MB) | perfil |
| PUT `/perfil/{u}/senha` 🔒 | `{ senhaAtual, novaSenha, confirmarSenha }` | `{ mensagem }`; encerra as sessões dos outros aparelhos |
| DELETE `/usuarios/{u}` 🔒 | — | texto; desativa a conta |
| GET · POST `/enderecos/usuario/{u}` 🔒 | `cep, logradouro, numero, complemento, bairro, cidade, estado, principal` | lista ou endereço |
| PUT · DELETE `/enderecos/{id}` 🔒 | igual ao anterior | endereço ou texto (não exclui endereço já usado em pedido) |

## Loja (rotas públicas)

| Método e rota | Resposta |
|---|---|
| GET `/categorias` | `[{ idCategoria, nome, descricao }]` |
| GET `/produtos?idCategoria=&busca=` | `[Produto]` |
| GET `/produtos/destaques` | promoções do mês, as que estão em promoção primeiro |
| GET `/produtos/{id}` | Produto (404 se estiver inativo) |
| GET `/status` | `{ api, banco: ok/incompleto/indisponível, versao }`; a origem do banco e a lista do que falta só aparecem para o ADMIN |
| POST `/contatos` | `{ nome, email, assunto, mensagem }` → 201 texto; com token, a mensagem fica ligada ao usuário |

Produto: `{ idProduto, nome, descricao, preco, precoPromocional, precoAtual, emPromocao, percentualDesconto, destaque, imagem, estoque, unidade, ativo, idCategoria, nomeCategoria }`.

## Carrinho, favoritos e pedidos 🔒

| Método e rota | Corpo | Resposta |
|---|---|---|
| GET `/carrinho/usuario/{u}` | — | `{ idUsuario, itens: [{ idProduto, nome, preco (atual), precoOriginal, emPromocao, quantidade, subtotal, imagem, unidade, estoque, idCategoria, nomeCategoria }], total }` |
| POST · PUT `/carrinho/usuario/{u}/produto/{p}` | `{ quantidade }` | texto (POST **soma** à quantidade; PUT **define**) |
| DELETE `/carrinho/usuario/{u}[/produto/{p}]` | — | texto |
| GET · POST · DELETE `/favoritos/usuario/{u}[/produto/{p}]` | — | lista ou texto |
| POST `/pedidos` | `{ idUsuario, idEndereco, formaPagamento ("PIX", "Crédito 3x", "Débito"), observacao, itens: [{ idProduto, quantidade }] }` | 201 Pedido; cobra o preço de hoje e tira os itens do carrinho |
| GET `/pedidos/usuario/{u}` | — | `[Pedido]`, mais recentes primeiro (sem os ocultados) |
| GET `/pedidos/{id}` | — | Pedido |
| PUT `/pedidos/{id}/cancelar` | — | Pedido (só Pendente ou Confirmado; o estoque volta) |
| DELETE `/pedidos/usuario/{u}/historico` | — | `{ ocultados, mensagem }`: oculta do cliente os pedidos Entregues e Cancelados. Eles continuam no banco e no painel do administrador |

Pedido: `{ idPedido, dataPedido, idStatus, status, podeCancelar, subtotal, frete, total, formaPagamento, endereco, observacao, idUsuario, nomeCliente, emailCliente, itens: [{ idProduto, nomeProduto, imagem, quantidade, precoUnitario, subtotal }], linhaDoTempo: [{ status, data, observacao }], historico: ["<data> - <status>"] }`.

## Administrador 🔒 (papel ADMIN)

| Método e rota | Corpo ou parâmetro | Resposta |
|---|---|---|
| GET `/admin/resumo` | — | `{ pedidosHoje, pedidosEmAberto, pedidosMes, faturamentoMes, ticketMedioMes, clientesAtivos, produtosAtivos, pedidosPorStatus, estoqueBaixo, ultimosPedidos }` |
| GET `/admin/pedidos?status=` | — | `[Pedido]` de todos os clientes |
| PUT `/admin/pedidos/{id}/status` | `{ idStatus` ou `status, observacao }` | Pedido |
| GET `/admin/status` | — | `[{ idStatus, nome, descricao }]` |
| GET · POST `/admin/produtos` · PUT `/admin/produtos/{id}` | `{ idCategoria, nome, descricao, preco, precoPromocional (0 = sem promoção), destaque, imagem (https), estoque, unidade, ativo }` | Produto ou lista |
| GET `/admin/clientes` | — | `[{ idUsuario, nome, email, telefone, dataCadastro, ativo, papel, quantidadePedidos, totalGasto }]` |
| GET `/admin/contatos` | — | mensagens do Fale Conosco |

## Regras de valor

- O preço é sempre decidido pelo servidor (com promoção). O app envia só ids e quantidades.
- No máximo 99 unidades de cada produto, no carrinho e no pedido.
- O frete é fixo em R$ 10,00 no servidor. O app mostra o mesmo valor como estimativa.
- Os dados do cartão nunca vão para a API. O pedido grava só a forma de pagamento.
