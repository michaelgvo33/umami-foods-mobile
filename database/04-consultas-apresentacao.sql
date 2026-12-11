-- =====================================================================
-- UMAMI FOODS - CONSULTAS PARA A APRESENTAÇÃO
-- Funciona no banco do PC (umami) e no banco da faculdade.
--
-- COMO USAR NO HEIDISQL
--   1. Clique no banco certo na árvore à esquerda.
--   2. Aba "Consulta" > menu Arquivo > Carregar arquivo SQL > escolha este arquivo.
--   3. Clique em qualquer linha DENTRO da consulta que quer mostrar.
--   4. Aperte Ctrl+Shift+F9 (roda só a consulta onde o cursor está).
--      Não aperte F9 sozinho: ele roda todas de uma vez.
--
-- ROTEIRO: faça um pedido no app e rode 1 e 2. Mude o status pelo
-- painel do administrador e rode 3. Termine com a 4 (senhas).
-- =====================================================================


-- 1) PEDIDOS: o último pedido aparece na primeira linha
-- Fala: "o JOIN troca os números (ids) pelos nomes de cliente, status e pagamento"
SELECT p.id_pedido, u.nome AS cliente, s.nome AS status,
       f.nome AS pagamento, p.total, p.data_pedido
FROM pedidos p
JOIN usuarios u         ON u.id_usuario = p.id_usuario
JOIN status_pedido s    ON s.id_status = p.id_status
JOIN formas_pagamento f ON f.id_forma_pagamento = p.id_forma_pagamento
ORDER BY p.id_pedido DESC
LIMIT 5;


-- 2) PRODUTOS DO ÚLTIMO PEDIDO
-- Fala: "cada produto do carrinho vira uma linha em itens_pedido, com o preço da hora da compra"
SELECT i.id_pedido, pr.nome AS produto, i.quantidade,
       i.preco_unitario, i.subtotal
FROM itens_pedido i
JOIN produtos pr ON pr.id_produto = i.id_produto
WHERE i.id_pedido = (SELECT MAX(id_pedido) FROM pedidos);


-- 3) HISTÓRICO DE STATUS DO ÚLTIMO PEDIDO
-- Fala: "toda mudança de status fica registrada com data e hora"
SELECT h.id_pedido, s.nome AS status, h.data_alteracao
FROM historico_status h
JOIN status_pedido s ON s.id_status = h.id_status
WHERE h.id_pedido = (SELECT MAX(id_pedido) FROM pedidos)
ORDER BY h.data_alteracao;


-- 4) SENHAS CRIPTOGRAFADAS (BCrypt)
-- Fala: "a senha nunca é gravada como foi digitada; o banco guarda só o hash"
SELECT id_usuario, nome, email, senha_hash
FROM usuarios
ORDER BY id_usuario DESC
LIMIT 5;


-- 5) RESUMO DO BANCO (bom para abrir ou fechar a apresentação)
SELECT
  (SELECT COUNT(*) FROM usuarios) AS usuarios,
  (SELECT COUNT(*) FROM produtos) AS produtos,
  (SELECT COUNT(*) FROM pedidos)  AS pedidos,
  (SELECT COALESCE(SUM(total), 0) FROM pedidos) AS total_vendido;

-- ---------------------------------------------------------------------
-- Carrinho com NOME do cliente e do produto (aperte F9 de novo depois de
-- adicionar ou tirar um produto no app: a linha aparece ou some)
-- ---------------------------------------------------------------------
SELECT ci.id_carrinho_item AS item,
       u.nome              AS cliente,
       p.nome              AS produto,
       ci.quantidade,
       p.preco,
       ci.data_adicao      AS adicionado_em
FROM carrinho_itens ci
JOIN usuarios u ON u.id_usuario = ci.id_usuario
JOIN produtos p ON p.id_produto = ci.id_produto
ORDER BY ci.data_adicao DESC;

-- Mensagens do Fale conosco (as mais novas primeiro)
SELECT id_contato, nome, email, assunto, mensagem, data_envio, status, id_usuario
FROM contatos
ORDER BY data_envio DESC;
