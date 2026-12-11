-- =====================================================================
-- Umami Foods · 07 · Cliente e pedidos de DEMONSTRAÇÃO (opcional)
-- NÃO roda sozinho. Use só se quiser um cliente pronto, com dois pedidos no histórico,
-- num banco recém-criado pelo 01 + 02 (os ids 1 e 2 dos pedidos precisam estar livres).
--   Conta: kenji.tanaka@example.com / Umami@123  (papel CLIENTE)
-- Os testes automáticos (testes/api-integracao.test.mjs) usam este cliente.
-- =====================================================================

SET NAMES utf8mb4;
SET time_zone = '-03:00'; -- horário do Brasil

INSERT INTO usuarios (id_usuario, nome, email, senha_hash, telefone, ativo, papel) VALUES
  (2, 'Kenji Tanaka', 'kenji.tanaka@example.com', '$2a$10$6n3V1JByomqZ9KrVUYA84OMZRlOWnI3XCnE7ssYR7AHH/4nyHDmxS', '21999990000', TRUE, 'CLIENTE');

INSERT INTO enderecos (id_endereco, id_usuario, cep, logradouro, numero, complemento, bairro, cidade, estado, principal) VALUES
  (1, 2, '20040020', 'Rua da Assembleia', '120', 'Sala 302', 'Centro', 'Rio de Janeiro', 'RJ', TRUE);

-- Dois pedidos antigos do cliente de demonstração (aparecem no Histórico)
INSERT INTO pedidos (id_pedido, id_usuario, id_endereco, id_status, id_forma_pagamento, data_pedido, subtotal, frete, total, forma_pagamento,
  endereco_cep, endereco_logradouro, endereco_numero, endereco_complemento, endereco_bairro, endereco_cidade, endereco_estado, observacao) VALUES
  (1, 2, 1, 5, 1, NOW() - INTERVAL 20 DAY, 112.90, 10.00, 122.90, 'PIX', '20040020', 'Rua da Assembleia', '120', 'Sala 302', 'Centro', 'Rio de Janeiro', 'RJ', 'Deixar na portaria'),
  (2, 2, 1, 4, 2, NOW() - INTERVAL 3 DAY, 67.50, 10.00, 77.50, 'Crédito 2x', '20040020', 'Rua da Assembleia', '120', 'Sala 302', 'Centro', 'Rio de Janeiro', 'RJ', NULL);

INSERT INTO itens_pedido (id_pedido, id_produto, quantidade, preco_unitario, subtotal) VALUES
  (1, 3, 3, 18.50, 55.50), (1, 6, 4, 9.90, 39.60), (1, 10, 2, 8.90, 17.80),
  (2, 8, 2, 15.90, 31.80), (2, 11, 3, 11.90, 35.70);

INSERT INTO historico_status (id_pedido, id_status, data_alteracao, observacao) VALUES
  (1, 1, NOW() - INTERVAL 20 DAY, 'Pedido criado'), (1, 2, NOW() - INTERVAL 20 DAY, NULL),
  (1, 3, NOW() - INTERVAL 19 DAY, NULL), (1, 4, NOW() - INTERVAL 19 DAY, NULL), (1, 5, NOW() - INTERVAL 18 DAY, NULL),
  (2, 1, NOW() - INTERVAL 3 DAY, 'Pedido criado'), (2, 2, NOW() - INTERVAL 3 DAY, NULL),
  (2, 3, NOW() - INTERVAL 2 DAY, NULL), (2, 4, NOW() - INTERVAL 1 DAY, NULL);
