# Como rodar

## Uma vez só no computador

1. Instale o **JDK 17 ou mais novo** e o **Node.js 22 ou mais novo**. O Maven não precisa ser instalado: o projeto traz o `mvnw`.
2. Abra a pasta do projeto no VS Code e rode no terminal:
   ```
   npm install
   ```
   Isso instala o que a pasta principal usa e também o app (`frontend/`).
3. Copie o arquivo `.env.example` para `.env` (na mesma pasta) e, no Bloco de Notas, preencha `DB_URL`, `DB_USER` e `DB_PASSWORD` do banco da faculdade. O `.env` não vai para o git.

## Ligar tudo

```
npm start
```

Esse comando liga a API (porta 8080) e o app no navegador (porta 8081), e abre o navegador quando o app estiver pronto. Na primeira vez pode levar alguns minutos. Para desligar, clique no terminal e aperte **Ctrl + C**.

O terminal mostra qual banco está em uso (`BANCO DE DADOS EM USO: FACULDADE`). Se a API não conseguir conectar, ela para e explica o motivo e o que fazer. O servidor da faculdade só responde na rede do SENAC (ou pela VPN).

Para ver os dados no **HeidiSQL**, abra o banco, clique na tabela (por exemplo `pedidos`) e aperte **F5** depois de cada ação no app.

## Banco do seu computador (opcional)

Serve para trabalhar sem o banco da faculdade e para rodar os testes que gravam dados.

1. No HeidiSQL, na conexão do **seu computador** (localhost, como root), carregue `database/00-usuario-local.sql` e aperte **F9**. Ele cria o usuário `umami_app`, com acesso só ao banco `umami`. Não rode no banco da faculdade.
2. Ponha `UMAMI_BANCO_MODO=local` no `.env` e rode `npm start`. Na primeira vez, a API cria o banco, as tabelas, os produtos e o administrador.

## No celular (Expo Go)

Com a API ligada (`npm run backend`), abra outro terminal, rode `cd frontend` e depois `npx expo start`, e escaneie o QR code. O celular precisa estar no mesmo Wi-Fi, a porta 8080 precisa estar liberada no Firewall do Windows e o Expo Go precisa abrir a mesma versão de SDK do app.

## Roteiro de demonstração (5 minutos)

1. **Cadastro** com CEP: o endereço se preenche sozinho. A senha precisa de 8 caracteres, com letras e números.
2. **Início:** o banner "Oferta do mês" mostra o preço com desconto e o antigo riscado. Teste o sol ↔ lua (tema escuro). Pare o mouse em cima de qualquer botão para ver o nome dele.
3. **Catálogo:** toque nas 6 categorias. Cada produto tem uma foto diferente, que aparece mesmo sem internet.
4. **Compra:** adicione o arroz, abra o Carrinho e finalize com **PIX**, depois com **crédito** e com **débito**. Cartão fictício: `4111 1111 1111 1111`, validade `12/30`, código `123`.
5. **Meus pedidos:** use as abas "Em andamento" e "Histórico". No detalhe de um pedido, teste **Cancelar pedido** e **Comprar de novo**. No Histórico, **Limpar histórico** oculta da lista do cliente os pedidos entregues e cancelados; no HeidiSQL eles continuam em `pedidos`, com `oculto_cliente = 1`.
6. **Perfil:** ponha uma foto, troque a senha e exclua um endereço.
7. **Esqueci a senha:** com `UMAMI_MODO_DEMO=true` no `.env`, o código de 6 dígitos aparece no terminal da API, na linha `[modo demonstração]`. Ele nunca aparece no app.
8. **Admin:** entre como administrador. Em Perfil › Área do administrador, mude o status de um pedido (o cliente vê na linha do tempo) e coloque um produto em promoção. A senha inicial do administrador está no `database/05-administrador.sql`; no banco da faculdade, troque-a em Perfil › Alterar senha.

## Comandos

| Comando | O que faz |
|---|---|
| `npm install` | Instala tudo (só na primeira vez ou depois de atualizar o projeto) |
| `npm start` | Liga a API e o app juntos e abre o navegador |
| `npm run backend` | Liga só a API |
| `npm run frontend` | Liga só o app (espera a API responder) |
| `npm test` | Testes unitários da API e do app |
| `npm run lint` | Confere o código do app (ESLint) |

Os testes de sistema estão em [TESTES.md](TESTES.md) e as rotas da API em [API.md](API.md).

## Problemas comuns

| Sintoma | O que fazer |
|---|---|
| "NÃO CONSEGUI CONECTAR NO BANCO DA FACULDADE: endereço não configurado" | Crie o `.env` (passo 3 lá em cima). |
| "... usuário ou senha recusados" | Confira `DB_USER` e `DB_PASSWORD` no `.env`. |
| "... servidor não respondeu" | Fora da rede do SENAC (ou sem VPN) o servidor não responde. Use o banco do seu computador. |
| "Erro no banco de dados" ou `/api/status` com `"banco":"incompleto"` | Rode `database/03-atualizar-banco-existente.sql` e reinicie a API. |
| "Sua sessão expirou. Entre novamente." | O token venceu (7 dias) ou a senha foi trocada. É só entrar de novo. |
| "Muitas tentativas…" | Foram 5 tentativas erradas em 15 minutos. Espere ou reinicie a API. |
| A área do admin não aparece | O usuário precisa ter `papel = 'ADMIN'` no banco. Saia e entre de novo. |
| O app mostra "Não foi possível conectar à API" | A API não está no ar: rode `npm start`. No celular, confira o Wi-Fi e a porta 8080 no Firewall. |
| O app no navegador não conecta, mas a API está no ar | O endereço do app não está em `UMAMI_CORS_ORIGENS` (por exemplo, o Expo abriu em outra porta). |
| Fotos não aparecem | As fotos do catálogo ficam dentro do app. Só uma foto nova cadastrada pelo administrador (link) precisa de internet. |
| Fonte diferente ou erro "PlusJakartaSans" | Rode `npm install` e reinicie o Expo com `npx expo start -c` dentro de `frontend/`. |
| `npm start` diz "Missing script" ou "concurrently não é reconhecido" | O terminal precisa estar na pasta principal (a que tem `backend/` e `frontend/`) e o `npm install` precisa ter rodado. |
