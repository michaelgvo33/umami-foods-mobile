-- =====================================================================
-- Umami Foods · 02 · Dados iniciais (rode DEPOIS do 01-estrutura.sql)
-- Status, categorias, 29 produtos (cada um com a SUA foto do Unsplash),
-- promoções do mês e o administrador. NENHUM cliente e NENHUM pedido (banco limpo).
--
-- Conta do administrador (troque a senha pelo app: Perfil > Alterar senha):
--   ruimar.silvano@umamifoods.com.br / Umami@123  (Ruimar Silvano, papel ADMIN - único administrador)
-- =====================================================================

SET NAMES utf8mb4;
SET time_zone = '-03:00'; -- horário do Brasil

INSERT INTO status_pedido (id_status, nome, descricao) VALUES
  (1, 'Pendente',   'Pedido recebido, aguardando confirmação'),
  (2, 'Confirmado', 'Pagamento aprovado e pedido confirmado'),
  (3, 'Em Preparo', 'Pedido em separação no estoque'),
  (4, 'Enviado',    'Pedido saiu para entrega'),
  (5, 'Entregue',   'Pedido entregue ao cliente'),
  (6, 'Cancelado',  'Pedido cancelado');

INSERT INTO formas_pagamento (id_forma_pagamento, nome, descricao, ativo) VALUES
  (1, 'PIX',    'Pagamento instantâneo', TRUE),
  (2, 'Cartao', 'Cartão de crédito ou débito', TRUE);

INSERT INTO categorias (id_categoria, nome, descricao, ativo) VALUES
  (1, 'Arroz e Nori',      'Arroz japonês, nori e complementos', TRUE),
  (2, 'Molhos e Temperos', 'Shoyu, missô, wasabi e temperos', TRUE),
  (3, 'Massas e Bases',    'Macarrões orientais e bases para caldos', TRUE),
  (4, 'Utensílios',        'Utensílios para preparo de culinária japonesa', TRUE),
  (5, 'Louças e Serviço',  'Louças e peças para servir', TRUE),
  (6, 'Embalagens',        'Embalagens para delivery e viagem', TRUE);

-- Fotos: https://images.unsplash.com/<id> (Licença Unsplash). O app pede o tamanho certo para cada tela.
INSERT INTO produtos (id_produto, id_categoria, nome, descricao, preco, preco_promocional, destaque, imagem, estoque, unidade, ativo) VALUES
  ( 1, 1, 'Arroz Koshihikari 5kg', 'Arroz japonês de grão curto, ideal para sushi e preparos tradicionais.', 45.90, 39.90, TRUE,  'https://images.unsplash.com/photo-1686820740687-426a7b9b2043', 120, 'saco', TRUE),
  ( 2, 1, 'Arroz Cateto Integral 5kg', 'Arroz integral de grão curto, rico em fibras.', 38.90, NULL, FALSE, 'https://images.unsplash.com/photo-1568347355280-d33fdf77d42a', 80, 'saco', TRUE),
  ( 3, 1, 'Nori Yaki Premium 100g', 'Folhas de alga marinha tostadas, ideais para sushi e temaki.', 18.50, 15.90, TRUE, 'https://images.unsplash.com/photo-1548907368-35e5ea8cbc8a', 200, 'pacote', TRUE),
  ( 4, 1, 'Nori Temaki 50 folhas', 'Folhas cortadas no formato ideal para temaki.', 28.90, NULL, FALSE, 'https://images.unsplash.com/photo-1774014045707-311b04fb1bd5', 90, 'pacote', TRUE),
  ( 5, 1, 'Furikake Mix 100g', 'Tempero japonês desidratado com gergelim e alga.', 12.90, NULL, FALSE, 'https://images.unsplash.com/photo-1644131447497-8723db691320', 150, 'pacote', TRUE),
  ( 6, 2, 'Shoyu Kikkoman 500ml', 'Molho de soja tradicional japonês, de fermentação natural.', 9.90, 7.90, TRUE, 'https://images.unsplash.com/photo-1499126167718-c87f5c1387e8', 300, 'frasco', TRUE),
  ( 7, 2, 'Shoyu Light 500ml', 'Shoyu com teor reduzido de sódio.', 10.90, NULL, FALSE, 'https://images.unsplash.com/photo-1615203508881-9e7e357c0cc1', 140, 'frasco', TRUE),
  ( 8, 2, 'Missô Branco Shinshu 500g', 'Pasta de soja fermentada, base do missoshiru.', 15.90, NULL, FALSE, 'https://images.unsplash.com/photo-1763470260582-894ae15f43bb', 110, 'pote', TRUE),
  ( 9, 2, 'Wasabi em Pó 30g', 'Raiz-forte japonesa em pó, de sabor intenso.', 7.50, NULL, FALSE, 'https://images.unsplash.com/photo-1592180387432-d735c59eee1a', 160, 'lata', TRUE),
  (10, 2, 'Vinagre de Arroz 500ml', 'Vinagre suave e delicado para temperar o arroz de sushi.', 8.90, NULL, FALSE, 'https://images.unsplash.com/photo-1638324396179-61035bc1e645', 130, 'frasco', TRUE),
  (11, 3, 'Macarrão Soba 300g', 'Macarrão de trigo sarraceno, de textura firme.', 11.90, NULL, FALSE, 'https://images.unsplash.com/photo-1766634001888-5d632d62689a', 100, 'pacote', TRUE),
  (12, 3, 'Macarrão Udon 300g', 'Macarrão de trigo grosso e macio.', 10.90, NULL, FALSE, 'https://images.unsplash.com/photo-1761984336917-615bc6f7d4fa', 100, 'pacote', TRUE),
  (13, 3, 'Macarrão Somen 300g', 'Macarrão fino de trigo, ideal para pratos frios.', 9.90, NULL, FALSE, 'https://images.unsplash.com/photo-1633352615955-f0c99e8b7e5a', 100, 'pacote', TRUE),
  (14, 3, 'Ramen Shoyu 5 unidades', 'Macarrão ramen instantâneo com tempero shoyu.', 18.90, 15.90, TRUE, 'https://images.unsplash.com/photo-1788519036479-4745805551e2', 180, 'pacote', TRUE),
  (15, 3, 'Macarrão Yakisoba 500g', 'Macarrão para yakisoba, pré-cozido.', 13.90, NULL, FALSE, 'https://images.unsplash.com/photo-1585032226651-759b368d7246', 120, 'pacote', TRUE),
  (16, 4, 'Hashi Bambu 100 pares', 'Palitos descartáveis de bambu, caixa com 100 pares.', 24.90, NULL, FALSE, 'https://images.unsplash.com/photo-1583587635709-9c11b65fc1af', 250, 'caixa', TRUE),
  (17, 4, 'Espátula para Sushi', 'Espátula de madeira para misturar e espalhar o arroz.', 18.90, NULL, FALSE, 'https://images.unsplash.com/photo-1589983006655-4ef9a756ebe3', 60, 'unidade', TRUE),
  (18, 4, 'Tapete de Bambu Makisu', 'Esteira de bambu para enrolar sushi e makis.', 12.90, NULL, FALSE, 'https://images.unsplash.com/photo-1562158147-f8d6fbcd76f8', 75, 'unidade', TRUE),
  (19, 4, 'Faca Santoku 18cm', 'Faca multiuso japonesa em aço inox.', 189.90, 159.90, TRUE, 'https://images.unsplash.com/photo-1577431758723-481972426a62', 20, 'unidade', TRUE),
  (20, 4, 'Colher Missoshiru', 'Colher de cerâmica e bambu para servir missoshiru.', 8.90, NULL, FALSE, 'https://images.unsplash.com/photo-1635847420907-407d08eaa945', 90, 'unidade', TRUE),
  (21, 5, 'Tigela de Cerâmica Preta 500ml', 'Tigela funda para lámen, donburi e missoshiru.', 24.90, NULL, FALSE, 'https://images.unsplash.com/photo-1622947344865-a7fcf40e88e7', 70, 'unidade', TRUE),
  (22, 5, 'Jogo de Pratos Rasos Brancos 6 un', 'Pratos de porcelana para servir sushi e sashimi.', 89.90, NULL, FALSE, 'https://images.unsplash.com/photo-1715690998809-11c2a60558fd', 30, 'jogo', TRUE),
  (23, 5, 'Bandeja de Madeira para Sushi', 'Bandeja de madeira para montar combinados.', 54.90, NULL, FALSE, 'https://images.unsplash.com/photo-1563612116891-9b03e4bb9318', 40, 'unidade', TRUE),
  (24, 5, 'Jogo de Chá em Cerâmica', 'Bule e quatro xícaras para chá verde.', 129.90, 109.90, TRUE, 'https://images.unsplash.com/photo-1531970227416-f0cddeb1f748', 15, 'jogo', TRUE),
  (25, 5, 'Kit Tigelinhas para Molho 4 un', 'Tigelinhas de cerâmica para shoyu e molhos.', 32.90, NULL, FALSE, 'https://images.unsplash.com/photo-1544621678-f17b5b909559', 50, 'kit', TRUE),
  (26, 6, 'Embalagem para Sushi com Tampa 50 un', 'Embalagem plástica com divisórias e tampa transparente.', 39.90, NULL, FALSE, 'https://images.unsplash.com/photo-1662675120057-5dcc9e20e45d', 200, 'pacote', TRUE),
  (27, 6, 'Caixa Kraft para Delivery 50 un', 'Caixa de papelão kraft com alça, resistente a gordura.', 34.90, NULL, FALSE, 'https://images.unsplash.com/photo-1575833947349-69324d765146', 150, 'pacote', TRUE),
  (28, 6, 'Sacola Kraft com Alça 100 un', 'Sacola de papel kraft para retirada e entrega.', 42.90, NULL, FALSE, 'https://images.unsplash.com/photo-1633414654227-2b5ea828b3ef', 120, 'pacote', TRUE),
  (29, 6, 'Pote Plástico Redondo 250ml 50 un', 'Pote com tampa para molhos, saladas e acompanhamentos.', 27.90, NULL, FALSE, 'https://images.unsplash.com/photo-1569420077790-afb136b3bb8c', 180, 'pacote', TRUE);

INSERT INTO usuarios (id_usuario, nome, email, senha_hash, telefone, ativo, papel) VALUES
  (1, 'Ruimar Silvano', 'ruimar.silvano@umamifoods.com.br', '$2a$10$z.4QDWG1/Ruwbgie7wwY2.O5QtytqL/u5NE/odJ35ZlPMzgnARHHK', NULL, TRUE, 'ADMIN');

-- Sem clientes nem pedidos: o banco começa limpo (só o catálogo e o administrador).
-- Cliente e pedidos de demonstração (para testes): database/07-cliente-demonstracao.sql
