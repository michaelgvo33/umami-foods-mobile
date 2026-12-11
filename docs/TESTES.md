# Testes

## Unitários (não usam banco)

| Comando | O que roda |
|---|---|
| `npm test` | Os dois abaixo |
| `npm run test:backend` | JUnit 5 + Mockito da API (63 testes; um deles só roda com banco, usando `UMAMI_TESTE_BANCO=1`) |
| `npm run test:frontend` | Jest do app (39 testes) |
| `npm run lint` | ESLint do app |

## De sistema (gravam dados: só no banco local)

Esses testes criam clientes e pedidos e mudam o estoque. Por isso a API sobe sempre no banco **local** para eles, nunca no da faculdade.

**Uma vez só:**
1. Prepare o banco do seu computador (veja [COMO-RODAR.md](COMO-RODAR.md), "Banco do seu computador") e rode também `database/07-cliente-demonstracao.sql` no banco `umami`.
2. No `.env`, preencha `TESTE_ADMIN_EMAIL` e `TESTE_ADMIN_SENHA` (o administrador do `database/05-administrador.sql`) e `TESTE_CLIENTE_EMAIL` e `TESTE_CLIENTE_SENHA` (o cliente do `database/07-cliente-demonstracao.sql`).

**Para rodar**, abra dois terminais. No primeiro, ligue a API de testes:

```
npm run api:testes
```

Ela sobe no banco local, com o modo demonstração ligado e o log gravado em `testes/.saida/api.log`. Os testes leem desse log o código de "Esqueci a senha", que nunca volta na resposta da API.

No segundo terminal, rode o teste que quiser:

| Teste | Comando | Precisa de |
|---|---|---|
| Integração (API, MySQL e segurança) | `npm run testes:integracao` | `npm run api:testes` |
| Desempenho (20 usuários por 15 s) | `npm run testes:desempenho` | `npm run api:testes` |
| Navegador de ponta a ponta | `npm run testes:e2e` | `npm run api:testes`, o build web (`cd frontend` e `npx expo export -p web`) e o Playwright (`npm install --no-save playwright` e `npx playwright install chromium`) |

O relatório da última rodada completa, da versão 4.4, está em [RELATORIO-DE-TESTES.md](RELATORIO-DE-TESTES.md).
