# Relatório de testes e revisão — Umami Foods v4.4

> Registro histórico da rodada da versão 4.4, antes da nova estrutura de pastas. Os caminhos citados abaixo
> (`api/`, `app/`, `umami-foods/`) hoje são `backend/` e `frontend/`. Para rodar os testes, veja [TESTES.md](TESTES.md).

Data: 19/11/2026. Ambiente: MySQL 8.0.46, Java 21 compilando com `--release 11`, Spring Boot 2.5 (mesmas APIs do 2.7 do projeto), Node 22, Chrome sem interface. App, API e banco rodaram juntos numa máquina de 2 núcleos.

## Versão 4.4 — visual "Vidro", Sobre nós e horário do Brasil (21/11/2026)

Banco novo criado só pelos scripts (`01` + `02` + `05` + `07`).

| Verificação | Resultado |
|---|---|
| Unitários da API (JUnit) | **50/50** |
| Integração (HTTP real + MySQL) | **34/34** (também com o servidor MySQL em UTC) |
| Unitários do app (Jest) | **38/38** |
| ESLint | sem avisos |
| Navegador de ponta a ponta | **40/40** em **360 px**, **390 px** e **1280 px** |
| Coluna `atualizado_em` criada sozinha | Banco da v4.3 (sem a coluna): ao subir, a API criou `atualizado_em ... ON UPDATE CURRENT_TIMESTAMP` nas 7 tabelas |
| Horário do Brasil com servidor em UTC | Servidor em `+00:00` (NOW() = 12:49): pedidos gravados pela API com 09:49, a hora certa do Brasil |
| `atualizado_em` muda a cada alteração | UPDATE que muda o valor atualiza a hora; UPDATE sem mudança não mexe |

Novas verificações do e2e: Início sem "Dúvidas e suporte"; um único "Ver catálogo" no Início; categorias do Início com pelo menos 96 px; "Sobre nós" abre o texto da empresa. Ajustadas: selo "Oferta do mês" e "13% OFF" no novo cartão.

Não testado aqui: celular real (Expo Go), HeidiSQL com o script de inicialização e o `npm start` no Windows com a v4.4.

## Versão 4.3 — ajustes pedidos pelo cliente (20/11/2026)

Banco novo criado só pelos scripts (`01` + `02` + `05`, mais o `07` para os testes de integração).

| Verificação | Resultado |
|---|---|
| Unitários da API (JUnit) | **50/50** |
| Integração (HTTP real + MySQL) | **34/34** (+1: limpar histórico oculta só entregues/cancelados do próprio cliente; os registros permanecem para o admin; de outro cliente → 403) |
| Unitários do app (Jest) | **38/38** (+5 da busca pelas iniciais; saíram os do texto em japonês) |
| ESLint | sem avisos |
| Navegador de ponta a ponta | **37/37** em **360 px**, **390 px** e **1280 px** (computador) |
| Erro relatado: trocar o tema ia para "Meus pedidos" | Reproduzido (Perfil › Histórico › Início › tema) e corrigido; o e2e confere |
| Primeira vez no computador | Banco criado sozinho com 1 usuário (o admin), 0 pedidos e 29 produtos |
| `06-zerar-dados.sql` numa cópia do banco da faculdade | Ficaram 1 usuário (admin), 6 categorias e 30 produtos; as outras tabelas com 0 linhas |

Novas verificações do e2e: todo item clicável com nome ao passar o mouse; nenhuma categoria cortada na borda; busca "ar" só com nomes que começam com "ar"; tema mantém a tela; limpar histórico; "Dúvidas e suporte" no Início e no Perfil; Início sem grade de produtos repetida.

## Versão 4.2 — uma API com banco automático e `npm start` (20/11/2026)

| Cenário | Resultado |
|---|---|
| Faculdade fora do ar + banco do computador **sem** o banco `umami` | A API criou o banco, rodou `01`, `02` e `05` sozinha: 29 produtos, Ruimar como ADMIN; `/api/status` → `"origem":"local"`; integração **33/33** |
| Banco da faculdade respondendo | Usa a faculdade sem mexer nos dados; `"origem":"faculdade"`; integração **33/33** |
| Nenhum banco, senha local errada | Não liga e mostra: "Seu computador: usuario ou senha recusados" + rodar `00-usuario-local.sql` (código de saída 1) |
| Nenhum banco, MySQL local desligado | Não liga e mostra como ligar o MySQL em `services.msc` |
| Teste da faculdade fora do ar | Responde em até 4 s (teste unitário garante menos de 10 s) |
| Unitários da API | **50/50** (+3 da escolha do banco) |
| `npm start` (API + app no mesmo terminal) | O app espera a API responder, liga o Expo e abre o navegador mesmo sem terminal interativo |

**Limite honesto:** `mvnw.cmd` (Windows) não roda aqui; a API foi ligada com as mesmas classes compiladas para Java 11. O `npm start` foi testado com a API já ligada.

## Versão 4.1 — rota `/api/status` e 404 (20/11/2026)

| Verificação | Resultado |
|---|---|
| `GET /api/status` (antes `/api/saude`) | 200, `"banco":"ok"`, versão 4.1 |
| `GET /api/saude` e endereços inexistentes | **404** (antes: 500 "Internal Server Error") |
| Rotas protegidas sem login | continuam 401 |
| Unitários da API | **47/47** (+2: endereço inexistente e rota protegida), compilação com `--release 11` |
| Integração | **33/33** (+1: endereço inexistente responde 404) |
| Unitários do app | **38/38**; ESLint e Prettier sem erros |
| Navegador de ponta a ponta | **28/28** em 390 px |
| Zip completo extraído do zero | `npm ci`, testes, lint, build web e compilação da API sem erros |


## Versão 4 — visual "Mercado Umami" e fotos dentro do app (19/11/2026)

Banco novo criado do zero com os scripts `01` + `02` + `05` desta versão; API ligada a ele; app no build web de produção.

| Verificação | Resultado |
|---|---|
| Unitários do app (Jest) | **38/38** (novos: todas as 76 fotos estão no app; os 29 produtos do script `02` abrem com foto local; foto antiga do Furikake no banco é trocada; escrita em japonês e kanji das categorias) |
| ESLint (regras do React Compiler) e Prettier | Sem erros (inclui `scripts/fotos.mjs`) |
| Integração da API (`api-integracao.test.mjs`) | **32/32** |
| Navegador de ponta a ponta (`e2e-navegador.cjs`), 390 px | **28/28**: cadastro com CEP, login, saudação, oferta do mês, 35 fotos diferentes no catálogo (29 produtos + 6 categorias), produto com escrita em japonês, carrinho com foto, PIX/crédito/débito, cancelar, abas de pedidos, foto de perfil com recorte, recuperar senha, admin |
| O mesmo teste em 360 px (celular pequeno) | **28/28**, nada passando da borda |
| Funciona sem internet | Todas as conexões com o Unsplash ficaram bloqueadas durante o teste: **nenhuma foto do catálogo foi pedida à internet** |
| Telas nos dois temas (390 px) | 23 telas diferentes em cada tema (26 capturas), incluindo recuperar senha, detalhe do pedido, favoritos, contato, sobre, busca e as 5 telas do admin: **nenhum erro na página**. Capturas: `testes/capturas/v4/` |
| Celular pequeno (320 px) | Início, catálogo e produto conferidos: a barra de abas mostra só os ícones e o banner reduz a foto para o texto caber |
| `npm run fotos` | Testado com um servidor de fotos local: baixa a que falta, refaz o mapa e, sem internet, avisa e mantém as que já estão no app |

**Corrigido durante os testes**

| Problema | Correção |
|---|---|
| As fotos dentro do app apareciam em 560 px, cortadas no canto (a imagem usava o tamanho do arquivo) | A foto ocupa sempre 100% da caixa |
| Campos de texto dentro de cartões sumiam (cinza sobre cinza) no cadastro, perfil e finalizar pedido | Campos e opções dentro de um cartão ficam brancos (no escuro, um tom acima) |
| Ao sair e entrar com outra conta, o app abria na última aba da pessoa anterior (Perfil) | A navegação recomeça a cada entrada/saída; a troca de tema continua mantendo a tela |
| Rótulo "Oferta do mês" espremido no banner | Altura mínima maior e o cartão cresce com o texto; título menor em telas até 380 px |
| Nome da aba cortado em telas de 320 px | Em telas com menos de 360 px a pílula mostra só o ícone |
| Ícones da barra de status escuros sobre o topo vermelho/escuro | Telas com topo vermelho ou do admin deixam os ícones brancos enquanto estão abertas |
| `app.json` com `"userInterfaceStyle": "light"` impedia o tema escuro automático no celular | Trocado para `"automatic"` |

**Limites:** testado no Chrome (build web). No celular (Expo Go) o app usa as mesmas peças do React Native; a câmera, a galeria e a barra de status ainda precisam de um teste num aparelho de verdade.

## Versão 3.2 — novo visual, tema escuro, efeitos e admin (19/11/2026)

| Verificação | Resultado |
|---|---|
| Unitários do app | **29/29** (inclui as fotos corrigidas e o recorte do Unsplash no formato da caixa) |
| ESLint (regras do React Compiler) e Prettier | Sem erros |
| Integração da API num banco novo (`01` + `02` da v3.2, admin Ruimar) | **32/32** |
| Integração na réplica **pura** da escola (só a estrutura, sem colunas novas) + script `05` | **32/32** depois de cadastrar 3 promoções (sem promoção, os 2 testes de promoção não têm o que conferir: 30/32) |
| Script `05-administrador.sql` | Rodado 2 vezes em 4 bancos (novo, antigo da v3.0, réplica da escola com e sem a coluna `papel`): sempre só o Ruimar como ADMIN |
| Navegador (Chrome, 390 px), tema claro e escuro | 12 telas em cada tema: abertura, login, cadastro, início, catálogo (abas grudam no topo), produto, carrinho, finalizar, pedidos, perfil e admin. **Nenhum erro na página, nada passando da borda** |
| Troca de tema | A tela é redesenhada com a paleta nova e a pessoa continua onde estava (testado no Perfil) |
| Recorte da foto | Imagem 1200×800 com um rosto fora do centro: aproximar 2× e arrastar até o rosto → a foto salva (400×400) tem o rosto no centro e os olhos no lugar certo |
| Toque no fundo | Chuva de pétalas no ponto tocado; rolagem não dispara |

Corrigido durante os testes: o QR Code do PIX sumia no tema escuro (módulos claros sobre fundo branco); agora é sempre escuro sobre branco.

**Limites:** as fotos do Unsplash não abrem no ambiente de teste (sem acesso à internet), então os prints mostram o ícone de câmera no lugar das fotos; o recorte das fotos foi conferido pelo endereço pedido ao Unsplash. Os efeitos foram testados no navegador; no celular (Expo Go) usam a mesma API de animação do React Native.

## Versão 3.1 — teste contra o banco REAL da escola (19/11/2026)

**O que estava errado na v3.0:** os testes "com o banco da escola" usavam uma cópia montada por suposição. A estrutura real, conferida no HeidiSQL (somente leitura, sem copiar dados de usuários), é diferente: `pedidos.id_forma_pagamento INT UNSIGNED NOT NULL` com chave para `formas_pagamento`, MySQL 5.7.30, ids `INT UNSIGNED`, tabelas `latin1`, modo `STRICT_TRANS_TABLES`.

**Réplica:** a estrutura das 11 tabelas foi recriada coluna a coluna (tipos, nulos, padrões, índices, chaves) no banco `20262m.prjint4_japao`, com o mesmo nome. Os 30 produtos são os mesmos; os 10 usuários são fictícios. O usuário de teste tem as mesmas permissões do time (SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER).

| Verificação | v3.0 | v3.1 |
|---|---|---|
| Finalizar com PIX | **HTTP 500**: "Field 'id_forma_pagamento' doesn't have a default value" | 201, `id_forma_pagamento = 1` |
| Finalizar com crédito e débito | **HTTP 500** | 201, `id_forma_pagamento = 2`, texto "Crédito 3x" / "Débito" com acento |
| Subida da API na escola | 5 avisos de chave estrangeira recusada | Chaves criadas com o tipo certo; nenhum aviso na 2ª subida |
| `GET /api/status` | — | `"banco":"ok"`, versão 4.1 |
| Integração (32 testes) na réplica, só com a API | — | **32/32** |
| Integração na réplica preparada pelo script `03` (rodado 2 vezes) | — | **32/32**, sem avisos |
| Integração num banco antigo do computador (criado pela v3.0) | — | **32/32**; PIX/Cartao cadastrados e 3 pedidos antigos receberam o id |
| Integração num banco novo (`01` + `02` da v3.1) | — | **32/32** |
| Carga na réplica (20 usuários, 15 s) | — | 3.081 requisições, **0 erros 5xx**; p95 do histórico 326 ms (meta 300) |
| Unitários da API | 39 | **45/45** (formas de pagamento, emoji) e compilação com `--release 11` |
| Unitários do app | 25 | **27/27** (30 fotos diferentes para o catálogo da escola) |

**Limite honesto:** a réplica rodou em MySQL **8.0** com `STRICT_TRANS_TABLES`, `latin1` e `INT UNSIGNED`; não havia MySQL 5.7 disponível aqui. Nada do que a API e o script `03` usam é exclusivo do 8.0 (sem CTE, sem funções de janela), e o MySQL 5.7 é menos exigente com chaves estrangeiras (não pede a permissão REFERENCES). O primeiro teste no banco da escola de verdade continua sendo o que vale: suba a API e faça um pedido com PIX e outro com cartão.

Os testes de integração ficaram independentes dos dados (preço da promoção calculado a partir do produto; o Kenji faz um pedido se não tiver nenhum), para rodar também no banco da escola.

## Resumo (versão 3.0)

| Tipo de teste | Onde está | Resultado |
|---|---|---|
| Unitários da API (JUnit 5 + Mockito) | `api/src/test/java` | **39 de 39** passando |
| Unitários do app (Jest) | `app/src/App/__tests__` | **25 de 25** passando |
| Integração: app ↔ API ↔ MySQL, via HTTP | `testes/api-integracao.test.mjs` | **32 de 32** passando |
| Ponta a ponta no navegador (build web real, API real, MySQL real) | `testes/e2e-navegador.cjs` | **27 de 27** verificações, em 360, 390 e 480 px |
| Desempenho (carga) | `testes/desempenho.mjs` | 0 erros com 20 usuários simultâneos (detalhes abaixo) |
| Segurança | integração + revisão | 9 testes automáticos passando; pendências listadas abaixo |
| Compatibilidade do banco | 3 bancos de teste | banco novo ✔, banco "da escola" com a API sozinha ✔, banco "da escola" com o script `03` ✔ (rodado 2 vezes) |
| Qualidade do código | ESLint, Prettier, compilação Java 11 | 0 erros |

## Bugs encontrados e corrigidos

| # | Bug | Causa | Correção | Teste que garante |
|---|---|---|---|---|
| 1 | **Internal Server Error ao finalizar com PIX ou cartão** (causa completa só achada na v3.1, ver acima) | O banco da escola não tem colunas que o código grava (`endereco_cep`… em `pedidos`) ou tem `forma_pagamento` como ENUM/curta. Reproduzido com a API original. | A API cria as colunas que faltam (`ddl-auto=update`), alarga `forma_pagamento` para VARCHAR(60) ao subir, e o app grava textos curtos ("PIX", "Crédito 3x", "Débito"). Também há o script `03`. | integração "PIX, crédito e débito finalizam"; navegador "checkout … sem Internal Server Error" |
| 2 | **Erro 500 com compras simultâneas** (achado pelo teste de carga: 39 erros) | Deadlock no MySQL ao baixar o estoque em transações paralelas. A mesma corrida permitia vender acima do estoque. | Os produtos são travados (`SELECT … FOR UPDATE`) em ordem de id antes de gravar o pedido. | integração "compras simultâneas: sem erro 500 e sem vender acima do estoque" (8 compras, estoque 5: 5 aprovadas e 3 recusadas) |
| 3 | Fotos repetidas | Produtos sem termo conhecido no nome caíam na foto da categoria, e URLs repetidas do banco eram usadas como estavam. | Atribuição única para o catálogo inteiro (`atribuirFotos`) e 29 fotos únicas no banco de demonstração. | Jest `imagens.test.js`; navegador "29 fotos diferentes" |
| 4 | Foto some no carrinho | O item do carrinho não traz a categoria, então não havia foto reserva. | A API devolve `imagem` no carrinho e nos pedidos, e o app busca a foto pelo id do produto. | navegador "arroz aparece COM a foto dele no carrinho" |
| 5 | "Esqueci a senha" pedia e-mail e senha | O botão só mostrava "não disponível". | Fluxo completo de recuperação de senha (API e app). | integração e navegador |
| 6 | Um único produto inativo derrubava o carrinho inteiro (404) | `CarrinhoService.listar` lançava exceção. | O item inativo sai do carrinho. | revisão de código |
| 7 | `ativo = NULL` no banco causava erro 500 (NullPointerException) | `.filter(Produto::getAtivo)` | `isDisponivel()` trata nulo como inativo. | `ProdutoServiceTest.produtoInativoNaoApareceParaOCliente` |
| 8 | O teste original da API **sempre falhava** | Estava no pacote `umami_foods_api`, e o Spring não encontrava a aplicação. | Movido para `com.umamifoods`. Agora roda só com `UMAMI_TESTE_BANCO=1`, porque precisa do MySQL. | `mvnw test` |
| 9 | O 500 cru do Spring aparecia como "Internal Server Error" no app | Exceções sem tratamento. | Tratamento global com mensagem clara (`{erro}`) e explicação no app. | `GlobalExceptionHandlerTest`, Jest `http.test.js` |
| 10 | Histórico lento (N+1 consultas) | 2 consultas por pedido. | Carregamento em lote: 3 consultas por lista. | carga |
| 11 | Carrossel cortava o botão e quebrava o selo em telas de 360 px | Altura fixa. | Selo em uma linha e o cartão inteiro clicável. | capturas em 360 px |

## Segurança

Testes automáticos em `api-integracao.test.mjs`, seção "Segurança":

| Verificação | Resultado |
|---|---|
| Rotas do cliente e do admin sem token respondem **401** | ✔ |
| Cliente comum na área do admin recebe **403** | ✔ |
| **IDOR** (acessar dados de outro cliente trocando o id na URL): perfil, pedidos, pedido por id e compra em nome de outro recebem **403** | ✔ (antes da v3 todos funcionavam) |
| Token adulterado é recusado | ✔ |
| Respostas nunca trazem hash de senha nem token | ✔ |
| Injeção de SQL na busca não quebra e não vaza dados | ✔ (JPA com parâmetros) |
| JSON malformado responde 400 com mensagem, não 500 | ✔ |
| Força bruta no login: 429 após 5 tentativas em 15 min | ✔ |
| Logout invalida só o token daquele aparelho | ✔ |
| Foto: só imagem (jpeg, png ou webp), até 1,5 MB | ✔ |
| Recuperação de senha não revela se o e-mail existe; código guardado como hash, uso único, 15 min, 5 tentativas | ✔ |
| Senhas com BCrypt e regra de 8+ caracteres com letras e números (app e API) | ✔ |
| Tokens: 256 bits aleatórios; o banco guarda só o SHA-256 | ✔ |
| Bundle do app sem credenciais | ✔ |

**Pendências de segurança** (decisão do time):
1. **Senha do MySQL no `application.properties`**, que vai para o GitHub. Troque a senha e use as variáveis `DB_URL`, `DB_USER` e `DB_PASSWORD`.
2. **Antes de publicar:** `umami.recuperacao.modo-demonstracao=false` (exige servidor de e-mail), `umami.erros.detalhar=false`, CORS restrito ao domínio do app e HTTPS.
3. **`npm audit`:** 3 alertas moderados no `minimatch`, usado só pelas ferramentas do Expo no computador (não vai para o app). A correção exigiria voltar ao Expo 52. Os outros alertas foram corrigidos com `npm audit fix`.
4. O limitador de tentativas fica em memória: zera quando a API reinicia e não serve para várias instâncias.

## Desempenho

`testes/desempenho.mjs`: cada usuário virtual navega, adiciona ao carrinho, compra e abre o histórico em loop. Tempos em ms.

| Rota | 5 usuários, p95 | 20 usuários, p95 | Meta p95 |
|---|---|---|---|
| GET /produtos | 24 | 149 | 300 |
| GET /produtos/destaques | 20 | 157 | 300 |
| GET /carrinho | 43 | 202 | 300 |
| POST /carrinho | 41 | 229 | 800 |
| POST /pedidos | 85 | 339 | 800 |
| GET /pedidos/usuario (histórico) | 134 | 428 | 300 |
| **Erros 5xx** | **0** | **0** (antes da correção: 39) | 0 |

Com 20 usuários ao mesmo tempo, só o histórico passou da meta. Com pool de 10 conexões ficou pior, então o limite foi a CPU da máquina de teste, que rodava MySQL, API e os 20 clientes juntos. Num servidor separado deve ficar abaixo. O pool continua em 5 conexões, como o time configurou (o banco da escola pode limitar conexões). O bundle web do app tem 1,1 MB.

## Compatibilidade

| Item | Verificado |
|---|---|
| Java 11 (versão do `pom.xml`) | código principal e testes compilam com `--release 11` |
| Banco antigo da escola | API nova sobe, cria o que falta e passa nos pedidos (banco simulado com colunas faltando e ENUM) |
| API antiga | O app funciona sem `/produtos/destaques` (vitrine automática), sem `linhaDoTempo` (lê `historico`) e sem token |
| Larguras de tela | 360, 390 e 480 px sem nada passando da borda; no navegador, coluna de celular centralizada |
| Componentes | `react-native-svg` (seigaiha e ícones), `expo-image-picker` e `expo-image-manipulator` 57.x (SDK 57), sem fontes extras para os kanji |
| Celular de verdade | **Não testado aqui.** Câmera e galeria foram testadas só no navegador. Teste no Expo Go. |

## Revisão de código (principais pontos)

- **API:**
  - camada de segurança separada (`seguranca/`), sem lógica de permissão espalhada nos controllers;
  - DTOs de saída nunca expõem entidades sensíveis;
  - transações com trava pessimista nos pedidos;
  - `GET /api/status` para diagnóstico;
  - textos e comentários em português, no estilo do time.
- **App:**
  - telas não chamam `fetch` direto (tudo em `services/`);
  - fotos centralizadas em `CatalogoContext`;
  - regras puras em `utils/`, todas com testes;
  - componentes orientais isolados em `components/oriental/`;
  - área do admin em `components/admin/` e `screens/admin/`.
- **Removido:** `HistoricoScreen`, que duplicava a aba Histórico de "Meus pedidos".
- **Mantido de propósito:** o frete fixo e o formato antigo de `historico` (texto) no pedido, para compatibilidade.
