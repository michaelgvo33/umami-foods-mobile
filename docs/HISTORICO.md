# Histórico de versões

## Versão 5.0 — API no Spring Boot 4.1.3 e Java 17 (26/11/2026)

| Mudança | Detalhe |
|---|---|
| Spring Boot 2.7.18 → 4.1.3 | Spring Framework 7, Hibernate 7.4, Jakarta EE (`javax.*` virou `jakarta.*`), Tomcat 11 e driver `mysql-connector-j` 26.10. O Boot 2.7 estava sem suporte gratuito desde nov/2023. |
| Java 11 → 17 | O código é compilado para Java 17 e roda em qualquer JDK 17 ou mais novo (testado no 25). |
| MySQL 5.7 da faculdade | O Hibernate 7 só suporta MySQL 8+, então a API usa o `MySQLLegacyDialect` (`hibernate-community-dialects`), que atende o 5.7 da faculdade e o 8.x do computador. Antes da migração, uma prova de conceito (`poc-spring4/`) leu o banco da faculdade só em modo leitura. |
| Estrutura do banco | Com o Hibernate novo, o `ddl-auto=update` só tenta criar 7 chaves estrangeiras; o usuário da faculdade não tem permissão `REFERENCES`, o MySQL recusa e nada muda (aparecem avisos no terminal da API). |
| App | Continua no Expo SDK 57. |
| Conferido | 63 testes da API e 39 do app; `npm start` com o banco da faculdade; pedido completo pelo app (cadastro, carrinho, PIX) gravado em `usuarios`, `enderecos`, `pedidos`, `itens_pedido` e `historico_status`. |

## Versão 4.6 — revisão de segurança e nova estrutura (26/11/2026)

| Mudança | Detalhe |
|---|---|
| Estrutura | Um repositório só: `frontend/` (Expo), `backend/` (Spring Boot), `database/`, `docs/` e `testes/`. `npm start` na pasta principal liga tudo. |
| Banco | Padrão `faculdade`: sem conexão, a API não sobe e explica o motivo. As credenciais ficam no `.env` (fora do git), lido pela própria API. |
| Esqueci a senha | O código nunca vai na resposta da API; no modo demonstração ele aparece só no terminal. |
| Pedido e carrinho | No máximo 99 unidades por produto. Antes, somar quantidades enormes gerava pedido com total negativo. |
| CORS | Só as origens configuradas (`UMAMI_CORS_ORIGENS`). |
| Erros | A causa técnica fica só no terminal da API; o cliente recebe só mensagens de regra de negócio. |
| Login | Sempre exigido (saiu a opção `umami.seguranca.exigir-login`). |
| Limpar histórico | Os textos dizem "ocultar", que é o que a API faz desde a 4.5. |
| Tela "Recuperar senha" | Voltaram os estilos que faltavam (barra de progresso e espaçamentos). |
| Scripts do banco | Uma pasta só, com numeração única; o script que zera os dados virou `99-ZERAR-DADOS-CUIDADO.sql`. |
| Testes | 63 da API e 39 do app. Integração e e2e leem as contas de teste do `.env` e o código de recuperação do log da API. |

## Versão 4.5 — correções da revisão de segurança e consistência (API)

| Problema | Correção |
|---|---|
| Código de recuperação de senha sem limite real de tentativas (o `throw` desfazia o contador) | `redefinir` agora é `@Transactional(noRollbackFor = IllegalArgumentException.class)` |
| `PUT /api/enderecos/{id}` não conferia o dono | `EnderecoService.atualizar` usa `buscarDoUsuarioLogado` |
| Checagem de admin/dono feita sobre a URL crua (`;`, `%61`, `//` podiam enganá-la) | `AutenticacaoInterceptor` usa o padrão e as variáveis que o Spring leu, recusa URLs suspeitas, e os services conferem o dono de novo (`UsuarioService.buscarEntidade`, `CarrinhoService`, `FavoritoService`) |
| Senha do banco no `application.properties` | Saiu do arquivo: use `DB_URL`, `DB_USER`, `DB_PASSWORD` (`.env.example`). **Troque a senha antiga, ela já circulou.** |
| Modo demonstração e erros detalhados ligados por padrão | Desligados. Para a demonstração: `UMAMI_MODO_DEMO=true` e/ou `UMAMI_ERROS_DETALHAR=true` |
| `/api/status` público mostrava tabelas faltando e origem do banco | Detalhes só para ADMIN logado ou com `umami.erros.detalhar=true` |
| "Limpar histórico" apagava pedidos e mexia no faturamento do admin | Agora só **esconde** (`pedidos.oculto_cliente`). A API cria a coluna sozinha; senão rode `database/06-ocultar-historico.sql` |
| Troca de senha não derrubava os outros aparelhos | `SessaoService.encerrarOutras` (mantém só a sessão atual) |
| Cancelamento simultâneo devolvia o estoque em dobro | Pedido e produtos travados (`PedidoRepository.travarPorId`, `devolverEstoque`) |
| 415/406/parâmetro ausente viravam erro 500 | Handlers próprios no `GlobalExceptionHandler` |
| Bloqueio de login por e-mail permitia travar a conta de outra pessoa; tempo de resposta revelava e-mails | Chave do limitador inclui o IP; BCrypt falso quando o e-mail não existe; limitador limpa a própria memória |
| Cadastro sem validar tamanho do nome, telefone, CEP e UF | Mesmas regras do perfil/endereço; emojis removidos do nome |
| Fale Conosco aceitava `idUsuario` de qualquer pessoa | Usa o usuário do token |
| Painel do admin carregava todos os pedidos para mostrar 5 | `findTop5ByOrderByDataPedidoDesc` |

Observações: atrás de proxy reverso o IP do limitador será o do proxy. Valores em dinheiro continuam `double` (arredondados a cada conta). Testes novos: histórico escondido, URLs suspeitas e id do dono.

## Versão 4.4 (21/11/2026)

| Mudança | Detalhe |
|---|---|
| Novo visual "Vidro" | Inspirado no modelo de referência (glassmorphism): fundo com brilhos, cartões de vidro translúcido, botões em degradê **coral #FF5A6E** (no claro, textos em #D42A45 para dar contraste). Vale nos dois temas. |
| Topo do login | O bloco vermelho saiu. Agora: logo, "Olá! 👋", chamada grande "Sabor oriental, **direto na cozinha!**" e o formulário num cartão de vidro. |
| Início | Saudação "Olá, Nome 👋" + "O que vamos **pedir hoje?**", busca de vidro, oferta do mês em cartão de vidro com selo "13% OFF" e botão "Pedir agora". |
| Categorias maiores | No Início viraram ladrilhos de vidro grandes (3 por linha no celular, 6 numa linha no computador). |
| Sem repetições | "Dúvidas e suporte" fica **só no Perfil**. "Ver catálogo" fica **só nas Categorias** do Início (o botão de filtro ao lado da busca saiu). |
| Sobre nós | Novo cartão no Perfil, abaixo de Dúvidas e suporte, com o texto da empresa, as linhas de produto e para quem vendemos. |
| Barra de abas | Vidro, com ícone e nome em todas as abas; a ativa fica coral. |
| Produto e Perfil | Sem blocos vermelhos: foto com brilho coral e informações num cartão de vidro. |
| Horário do Brasil no banco | A API grava tudo no horário de Brasília (UTC-3), mesmo que o servidor do banco esteja em outro fuso. Nova coluna **`atualizado_em`** (data e hora da última alteração) em usuarios, enderecos, categorias, produtos, pedidos, carrinho_itens e contatos: o próprio MySQL atualiza a cada alteração. A API cria a coluna sozinha ao iniciar. |
| HeidiSQL no horário do Brasil | Para as alterações feitas à mão no HeidiSQL também ficarem no horário certo, use `database/heidisql-horario-brasil.sql` como script de inicialização da conexão (passo a passo em `database/LEIA-ME.md`). |
| Navegador abre sozinho | `npm start` agora tem um terceiro processo (NAV) que abre `http://localhost:8081` quando o app fica pronto. |

## Versão 4.3 (20/11/2026)

| Mudança | Detalhe |
|---|---|
| Tema não muda de tela | Trocar claro/escuro (ou voltar ao app) não cai mais em "Meus pedidos": o atalho "Histórico" deixava a ordem "abrir Pedidos" guardada (`AppNavigator.semAtalhosAntigos`). |
| Nome ao passar o mouse | Todo botão, aba, cartão e categoria mostra o nome ao parar o mouse em cima (`config/plataforma.js`). |
| Dúvidas e suporte à vista | Botão **?** no topo do Início, cartão "Dúvidas e suporte" no Início, no Perfil e no detalhe do pedido. "Sobre o app / Créditos das fotos" saiu. |
| Produtos só no Catálogo | O Início não repete mais a grade de produtos: ficam a oferta do mês, as categorias e os favoritos. |
| Busca pelas iniciais | "ar" traz só nomes que começam com "ar". Com 4 letras ou mais, acha também outra palavra do nome ("sushi" → Arroz para Sushi). A descrição não entra (`utils/catalogo.buscarPorNome`). |
| Categorias sem corte | As 6 categorias aparecem inteiras, em grade (3 + 3 no celular, 6 numa linha no computador). Nada de rolagem lateral. |
| Limpar histórico | Em Meus pedidos › Histórico: apaga do banco os pedidos **entregues e cancelados** do cliente (com itens e linha do tempo). Os em andamento ficam. Rota `DELETE /api/pedidos/usuario/{id}/historico`. |
| Visual mais limpo | Cartões brancos com borda fina, sem os kanji de fundo; mesmas cores. |
| Responsivo de verdade | Celular: tela toda. Tablet/computador: Início e Catálogo usam a largura toda (3 ou 4 colunas); formulários ficam numa coluna central. |
| Foto do Nori | Trocada pela foto de sushi enrolado no nori. |
| Banco limpo | `02` não cria mais cliente nem pedidos. `06-zerar-dados.sql` zera um banco que já existe (mantém produtos e admin). Cliente de demonstração: `07` (opcional). |

## Versão 4.2 (20/11/2026)

| Mudança | Detalhe |
|---|---|
| Uma API, banco automático | Tenta o banco da faculdade e, se não responder, usa o `umami` do computador (`config/EscolhaDoBanco.java`). Sem perguntas e sem senha a digitar. |
| Primeira vez no computador | A API cria o banco, roda `01` e `02` e cria o administrador (`05`) sozinha. |
| Um comando só | `npm start` na pasta do projeto liga API e app juntos no mesmo terminal. O `INICIAR.bat` saiu. |
| Usuário local | `api/database/00-usuario-local.sql` cria o `umami_app` (senha `definida no script `00``, só com acesso ao banco `umami`). |
| Mensagem clara | Se nenhum banco responder, a API diz em português o motivo e o que fazer, em vez do erro gigante do Java. |

## Versão 4.1 (20/11/2026)

| Mudança | Detalhe |
|---|---|
| Rota de verificação | `GET /api/saude` virou **`GET /api/status`** (classes `StatusApiController`, `StatusApiService`, `StatusApiResponse`). |
| Endereço inexistente | A API respondia "erro interno" (500); agora responde "não encontrado" (404). |

## Versão 4 — novo visual "Mercado Umami" e fotos dentro do app (19/11/2026)

O visual da 3.2 não agradou. A versão 4 segue a direção **"A · Mercado Umami"**, escolhida no canvas de design: limpa, com a **foto do produto em destaque**, como os apps de delivery de referência do Pinterest (food app UI).

| Pedido | O que foi feito |
|---|---|
| Novo design | Fundo branco, cartões cinza-quente sem sombra, vermelho da marca `#DA0530` só nos destaques e botão de compra quase preto. Fonte **Plus Jakarta Sans**. Cantos bem arredondados |
| Tema claro e escuro | Mantido, com paleta escura própria (no escuro, o botão de compra fica claro). Troca pelo sol ↔ lua no Início e no Login, ou em Perfil › Tema. Agora segue o modo escuro do celular (`app.json` → `"userInterfaceStyle": "automatic"`) |
| Navegação | Barra de abas **flutuante em pílula**: a aba aberta vira uma pílula vermelha com o nome. Em celular pequeno (menos de 360 px), só o ícone. Some quando o teclado abre |
| Início | Saudação com avatar (foto do perfil ou iniciais), busca + botão de filtro, **banner de ofertas** (foto em cápsula com parallax e carimbo 旨), categorias em bolinhas com foto, "Mais pedidos 人気" e "Seus favoritos" |
| Produto | Bloco vermelho com o kanji da categoria (米, 醤, 麺…), **foto redonda que gira e anda devagar ao rolar** (parallax), o nome em japonês (しょうゆ, のり…), selo de estoque, quadros Unidade/Categoria/Frete e o botão "Adicionar · R$ total". Aviso flutuante "Adicionado ao carrinho · Ver carrinho" |
| Fotos do catálogo | **As 76 fotos agora ficam dentro do app** (`app/assets/fotos`, 3,7 MB): abrem na hora e **funcionam sem internet**, inclusive na rede da faculdade. Quatro fotos que mostravam mal o produto foram trocadas (Shoyu, Nori, Furikake, Panko) e duas foram acrescentadas (Tare, Arroz para Sushi) |
| Efeitos | Saíram as cenas ilustradas (Fuji, torii, lanternas, pétalas). Ficaram os movimentos discretos: botões com mola, entrada em cascata, parallax no banner, na foto do produto e no topo do Perfil |

**Atualizar um projeto que já está no PC:** extraia `atualizacao-v4.zip` dentro da pasta do projeto e aceite substituir os arquivos. Depois rode **`npm install`** dentro de `app/` (a fonte mudou para Plus Jakarta Sans). Se quiser, apague os arquivos antigos que saíram (nada mais usa eles): `app/src/App/components/efeitos/CenaParallax.jsx`, `FundoInterativo.jsx`, `Lanterna.jsx`, `PetalasSakura.jsx`, `Brilho.jsx`, `components/produto/CarrosselDoMes.jsx` e `components/oriental/Seigaiha.jsx` (o zip completo já vem sem elas). A API e o banco não mudaram.

**Trocar ou acrescentar uma foto:** mude o link em `app/src/App/data/imagens.json` e rode `npm run fotos` dentro de `app/`. O script baixa a foto (560×560, webp) e atualiza o mapa `src/App/data/fotosLocais.js`.

## Versão 3.2 — visual "Laca e Ouro", tema escuro e efeitos (19/11/2026)

| Pedido | O que foi feito |
|---|---|
| Cores vivas e intensas | Paleta **Laca e Ouro**: vermelho carmim `#FF1E3C`, ouro `#FFB703`, laranja caqui, laca preta e papel washi. Contraste de texto conferido (WCAG AA) |
| Tema claro e escuro | Interruptor sol ↔ lua no Início, no Login e no Perfil. Segue o celular/computador até a pessoa escolher; a escolha fica salva. Ao trocar, a pessoa continua na mesma tela |
| Parallax (referências: awwwards.com e cssdesignawards.com) | Cena japonesa em camadas: céu, sol (ou lua), kanji 旨味, monte Fuji, torii, ondas seigaiha. Cada camada rola numa velocidade; no computador, acompanha o mouse. No Login, Início, Catálogo, Perfil e na abertura. Na tela do produto, a foto anda mais devagar que o texto |
| Fundos interativos | Pétalas de sakura caindo, lanternas balançando (acesas no tema escuro) e **chuva de pétalas onde a pessoa toca** |
| Animações nos botões | Todos os botões e cartões encolhem e voltam com mola; o botão principal tem gradiente e um brilho que passa; o ícone da aba escolhida dá um pulinho; listas e grades entram em cascata |
| "Explorar catálogo" no carrinho | Centralizado |
| Foto do perfil | Nova tela **Enquadre seu rosto**: arrastar, aproximar (botões, pinça ou rodinha do mouse) e cortar num círculo. Funciona no navegador e no celular |
| Fotos dos produtos | Pedidas ao Unsplash no formato exato do cartão, recortadas na parte com mais detalhe, com qualidade maior; 8 fotos que mostravam outra coisa foram trocadas |
| Administrador | **Ruimar Silvano** é o único administrador: `ruimar.silvano@umamifoods.com.br`, senha inicial do script `05` (troque em Perfil › Alterar senha). Script `api/database/05-administrador.sql` |

Acessibilidade: com "Reduzir movimento" ligado no celular/computador, as pétalas, lanternas e brilhos param.

**Atualizar um projeto que já está no PC:** extraia `atualizacao-v3.2.zip` dentro da pasta do projeto e aceite substituir os arquivos. Não precisa de `npm install` (nenhuma biblioteca nova). A API não mudou.

## Versão 3.1 — correção para o banco REAL da escola (19/11/2026)

O banco da escola (`20262m.prjint4_japao`, MySQL **5.7**) foi conferido de verdade no HeidiSQL. Ele é diferente do que a v3 supunha:

| Banco da escola | Efeito na v3.0 | v3.1 |
|---|---|---|
| `pedidos.id_forma_pagamento` **obrigatório**, ligado à tabela `formas_pagamento` (1 = PIX, 2 = Cartao) | A API não gravava esse id e o MySQL recusava todo pedido: **"Field 'id_forma_pagamento' doesn't have a default value" → Internal Server Error** | A API grava o id certo: PIX → 1, crédito e débito → 2. O texto ("Crédito 3x") continua em `pedidos.forma_pagamento` |
| MySQL 5.7, ids `INT UNSIGNED`, tabelas `latin1`, modo `STRICT` | Dialeto fixo em MySQL 8; chaves estrangeiras das tabelas novas falhavam | Dialeto detectado sozinho; a API cria as chaves com o tipo certo; emojis são retirados dos textos livres |
| `bairro`, `estado` e `produtos.unidade` obrigatórios | Endereço sem bairro ou produto sem unidade virava erro do banco | A API pede bairro e UF (2 letras) e usa `UN` como unidade padrão |
| Nomes dos 30 produtos sem acento e sem foto | — | O app reconhece os nomes da escola (ex.: "Esteira" = makisu) e dá 30 fotos diferentes |

Ao subir ligada ao banco da escola, a API **acrescenta** (nunca apaga): as colunas `usuarios.papel` e `foto`, `produtos.preco_promocional` e `destaque`, `pedidos.forma_pagamento`, as tabelas `historico_status`, `contatos`, `sessoes` e `recuperacao_senha`, e o status "Cancelado". O mesmo pode ser feito antes, à mão, com `api/database/03-atualizar-banco-existente.sql` (HeidiSQL: Arquivo › Carregar arquivo SQL › F9).

O banco do seu computador também se atualiza sozinho ao subir a API (ganha `formas_pagamento` e o id nos pedidos antigos).

## O que mudou na versão 3

| Pedido | Resultado |
|---|---|
| Cartão e PIX davam **Internal Server Error** | **Corrigido.** A causa era o banco da escola sem colunas que o código usa, ou com `forma_pagamento` como ENUM. Agora a API cria o que falta ao subir, e `GET /api/status` mostra o que estiver faltando. Também saiu um **deadlock** que aparecia com compras simultâneas. |
| Fotos repetidas | Cada produto tem a **sua** foto. O banco de demonstração tem 29 fotos únicas do Unsplash, e o app nunca repete foto, mesmo com o banco errado. |
| Foto some no carrinho | O carrinho e os pedidos usam a mesma foto da vitrine, pelo id do produto. |
| Esqueci a senha | Fluxo em 3 etapas com **código de 6 dígitos**, válido por 15 minutos, com no máximo 5 tentativas. |
| Foto do cliente | Câmera ou galeria. A foto é recortada em quadrado, reduzida para 512 px e salva no banco. |
| Histórico sem identificação | "Meus pedidos" tem as abas **Em andamento** e **Histórico**. O histórico traz título, resumo e os pedidos agrupados por mês. |
| Carrossel = promoções do mês | O carrossel "Promoções de Novembro" mostra o preço antigo riscado e o **selo hanko 特価 -13%**. O admin escolhe os produtos. |
| Design oriental (Claude Design) | Canvas "Umami Foods · Design Oriental" com 6 telas e um guia. Entraram no app o fundo papel washi, as ondas seigaiha, o selo hanko e o kanji 旨味, mantendo as cores e fontes. |
| Área do admin | Painel com números, pedidos (mudar status), produtos (preço, promoção, destaque, estoque, foto, ativo), clientes e mensagens. |
| Testes e revisão | 45 testes unitários Java (v3.1), 27 do app, 32 de integração (API e MySQL), 27 verificações no navegador, carga e segurança. Veja `testes/RELATORIO-DE-TESTES.md`. |

## Notas da API (versões 3 e 3.1)

### Versão 3.1 (banco real da escola)
- **Causa real do Internal Server Error no PIX/cartão:** o banco da escola exige `pedidos.id_forma_pagamento`. Agora `FormaPagamentoService` escolhe o registro de `formas_pagamento` (PIX → 1, crédito/débito → 2) e o pedido grava o id. Novos: `model/FormaPagamento`, `FormaPagamentoRepository`, `FormaPagamentoService`.
- **MySQL 5.7:** o dialeto não é mais fixo em MySQL 8 (Hibernate detecta).
- **Chaves das tabelas novas:** o Hibernate cria `INT` e a escola usa `INT UNSIGNED`; na subida, `StatusApiService.garantirChave` iguala o tipo e cria a chave. Na segunda subida não há mais aviso.
- **Ajustes na subida:** cadastra PIX/Cartao se `formas_pagamento` estiver vazia, preenche o id dos pedidos antigos, usuários sem papel viram CLIENTE.
- **Validações para colunas NOT NULL da escola:** bairro e UF no endereço; unidade `UN` como padrão no produto; emojis retirados de observação e Fale Conosco (tabelas latin1).
- Testes: 45 unitários (eram 39).

### Correções (versão 3)
- **Erro 500 ao finalizar o pedido:**
  - a API cria as colunas que faltam (`ddl-auto=update`) e, ao subir, alarga `forma_pagamento` para VARCHAR(60) (`StatusApiService.ajustarBanco`);
  - `GET /api/status` lista o que ainda falta.
- **Compras simultâneas:** os produtos são travados em ordem antes de baixar o estoque (`ProdutoRepository.travarParaAtualizar`). Sem deadlock e sem venda acima do estoque.
- **Erros sempre com mensagem:** `{"erro": ...}` também para erro de banco, JSON inválido, tipo de parâmetro errado e erro inesperado.
- **Carrinho:** um produto inativo não derruba mais o carrinho; `ativo = NULL` não causa mais NullPointerException.
- **Teste padrão:** foi para o pacote certo (`com.umamifoods`) e roda só com `UMAMI_TESTE_BANCO=1`, porque precisa do banco.

### Novidades
| Área | Arquivos |
|---|---|
| Login com token (uma sessão por aparelho), logout e controle de acesso: o cliente só vê os próprios dados; `/api/admin` só para ADMIN | `seguranca/SessaoService`, `AutenticacaoInterceptor`, `UsuarioLogado`, `LimitadorDeTentativas`, `model/Sessao` |
| Recuperação de senha com código de 6 dígitos | `service/RecuperacaoSenhaService`, `model/RecuperacaoSenha` |
| Foto de perfil e troca de senha | `UsuarioService`, `PerfilController` |
| Promoção e destaque do mês | `Produto.precoPromocional/destaque`, `GET /api/produtos/destaques` |
| Cancelar pedido; linha do tempo com observação; foto nos itens | `PedidoService`, `PedidoResponse` |
| Excluir endereço | `EnderecoService.excluir` |
| Área do administrador | `AdminController`, `AdminService` |
| Diagnóstico do banco | `StatusApiController`, `StatusApiService` |

## O que ainda falta

1. **Trocar a senha do MySQL da faculdade**: a antiga circulou em versões anteriores do projeto.
2. **E-mail de verdade na recuperação de senha**: exige um servidor SMTP (Gmail, SendGrid...).
3. **Pagamento real**: precisa de um gateway (Mercado Pago, Pagar.me...). Hoje PIX e cartão são de demonstração e os dados do cartão nunca saem do aparelho.
4. **Frete por CEP**: o frete continua fixo em R$ 10,00.
5. **Publicação**: ícone e splash da marca, APK (EAS Build) e API hospedada com HTTPS.
6. **LGPD**: aceite dos Termos e da Política de Privacidade, e exportação dos dados pessoais.
7. **Teste no celular de verdade** (Android e iPhone) com o Expo Go.
