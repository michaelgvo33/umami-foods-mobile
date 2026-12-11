# Banco de dados (MySQL 5.7 da faculdade ou MySQL 8 do computador)

**Atenção:** antes de rodar qualquer script, confira no HeidiSQL qual conexão e qual banco estão selecionados. Scripts do banco local não devem rodar no banco da faculdade.

A API cria sozinha as tabelas e colunas que faltarem ao subir (`spring.jpa.hibernate.ddl-auto=update`) e nunca apaga nada. Estes scripts servem para preparar um banco novo, para quando o usuário do banco não tem permissão de `ALTER` e para a apresentação.

| Script | Quando usar |
|---|---|
| `00-usuario-local.sql` | **Uma vez só, no MySQL do seu computador** (HeidiSQL, como root, F9). Cria o usuário `umami_app`, com acesso só ao banco `umami`. A API usa esse usuário com `UMAMI_BANCO_MODO=local` e, na primeira vez, roda sozinha o `01`, o `02` e o `05`. |
| `01-estrutura.sql` | Banco **novo e vazio**: cria as 14 tabelas no mesmo formato do banco da escola (inclui `formas_pagamento` e `pedidos.id_forma_pagamento`). |
| `02-dados-iniciais.sql` | Logo depois do `01`: status, formas de pagamento (1 = PIX, 2 = Cartao), 6 categorias, 29 produtos com fotos, promoções do mês e o administrador. Nenhum cliente e nenhum pedido. |
| `03-atualizar-banco-existente.sql` | Banco que **já existe** (o da escola): só cria o que falta, com o mesmo tipo de id do banco (INT UNSIGNED na escola), cadastra o status "Cancelado" e garante PIX e Cartao. Pode rodar mais de uma vez. |
| `04-consultas-apresentacao.sql` | Consultas prontas para a apresentação (pedidos, produtos do pedido, histórico de status, senhas com hash, resumo). Rode uma por vez com Ctrl+Shift+F9. |
| `05-administrador.sql` | Deixa **Ruimar Silvano** como único administrador: cria a conta se não existir, os outros admins voltam a CLIENTE e nada é apagado. A senha inicial está no comentário do script; troque-a no app (Perfil › Alterar senha), principalmente no banco da faculdade. |
| `06-ocultar-historico.sql` | Cria a coluna `pedidos.oculto_cliente`, usada pelo "Limpar histórico". A API cria sozinha; rode só se o usuário do banco não tiver `ALTER`. |
| `07-cliente-demonstracao.sql` | Opcional, só no banco local: cria o cliente de demonstração com 2 pedidos antigos. Os testes de sistema usam essa conta. |
| `08-horario-brasil.sql` | Opcional (a API já faz isso ao subir): cria a coluna `atualizado_em` nas tabelas principais e mostra o fuso do servidor e a hora atual do Brasil. Pode rodar mais de uma vez. |
| `heidisql-horario-brasil.sql` | Script de **inicialização do HeidiSQL** (não é para rodar com F9). Veja "Horário do Brasil" abaixo. |
| `99-ZERAR-DADOS-CUIDADO.sql` | **Apaga os dados de uso**: clientes, endereços, carrinho, favoritos, pedidos, mensagens, sessões e códigos de senha. Mantém categorias, produtos, status, formas de pagamento e o administrador. **Não dá para desfazer.** Só rode se for essa a intenção. |

Para conferir: com a API no ar, `http://localhost:8080/api/status` deve mostrar `"banco":"ok"`.

## Como o pedido grava a forma de pagamento

| Coluna | Exemplo | Quem usa |
|---|---|---|
| `pedidos.id_forma_pagamento` | `1` (PIX) ou `2` (Cartao) | Obrigatória no banco da escola; chave para `formas_pagamento` |
| `pedidos.forma_pagamento` | `PIX`, `Crédito 3x`, `Débito` | Texto mostrado no app e no histórico |

Para conferir no HeidiSQL:

```sql
SELECT p.id_pedido, f.nome AS forma, p.forma_pagamento AS detalhe, p.total, p.data_pedido
FROM pedidos p JOIN formas_pagamento f ON f.id_forma_pagamento = p.id_forma_pagamento
ORDER BY p.id_pedido DESC;
```

## Horário do Brasil

Toda conexão da API usa o horário de Brasília (`SET time_zone = '-03:00'`) e a própria API roda no fuso `America/Sao_Paulo`. As datas de pedidos, cadastros e mensagens e a coluna `atualizado_em` saem sempre no horário do Brasil, mesmo que o servidor do banco esteja em outro fuso. A coluna `atualizado_em` existe em usuarios, enderecos, categorias, produtos, pedidos, carrinho_itens e contatos, e o próprio MySQL a atualiza a cada alteração.

Para as alterações feitas à mão no HeidiSQL também ficarem no horário do Brasil (uma vez por conexão, na faculdade e no computador):
1. No HeidiSQL, abra **Arquivo › Gerenciador de sessões**.
2. Escolha a conexão e abra a aba **Avançado**.
3. Em **Script de inicialização**, escolha o arquivo `database/heidisql-horario-brasil.sql`.
4. Clique em **Salvar** e conecte de novo.

Para conferir, rode `SELECT NOW();`: deve aparecer a hora certa do Brasil.
