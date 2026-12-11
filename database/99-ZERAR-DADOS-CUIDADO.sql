-- =====================================================================
-- Umami Foods · 06 · ZERAR os dados de uso do app
-- Apaga TUDO o que os clientes geraram e deixa o banco pronto para você ser
-- o primeiro a cadastrar um cliente, montar um carrinho e fazer um pedido.
--
--   APAGA:  clientes, endereços, carrinho, favoritos, pedidos (com itens e
--           linha do tempo), mensagens do Fale conosco, sessões de login e
--           códigos de recuperação de senha.
--   MANTÉM: categorias, produtos (com preços e promoções), status de pedido,
--           formas de pagamento e o ADMINISTRADOR (Ruimar).
--
-- Funciona no banco da faculdade (MySQL 5.7) e no banco umami do computador.
-- Como rodar no HeidiSQL:
--   1. clique no banco certo na lista da esquerda;
--   2. Arquivo > Carregar arquivo SQL > escolha este arquivo;
--   3. aperte F9. Ao final aparece uma tabela com a contagem de cada tabela.
-- ATENÇÃO: não dá para desfazer.
-- =====================================================================

SET time_zone = '-03:00'; -- horário do Brasil nas datas gravadas por este script

-- Pedidos primeiro (os itens e a linha do tempo dependem deles)
DELETE FROM historico_status;
DELETE FROM itens_pedido;
DELETE FROM pedidos;

-- O que cada cliente guardou
DELETE FROM carrinho_itens;
DELETE FROM favoritos;
DELETE FROM contatos;
DELETE FROM sessoes;
DELETE FROM recuperacao_senha;
DELETE FROM enderecos;

-- Todos os usuários, menos o administrador (e a conta do Ruimar, mesmo que ainda esteja como CLIENTE:
-- nesse caso rode depois o 05-administrador.sql para ela virar ADMIN)
DELETE FROM usuarios WHERE papel <> 'ADMIN' AND email <> 'ruimar.silvano@umamifoods.com.br';

-- Numeração volta a começar do 1 (o próximo cliente é o id 2, depois do admin).
-- Se aparecer um erro de permissão aqui, pode ignorar: os dados já foram apagados.
ALTER TABLE historico_status AUTO_INCREMENT = 1;
ALTER TABLE itens_pedido AUTO_INCREMENT = 1;
ALTER TABLE pedidos AUTO_INCREMENT = 1;
ALTER TABLE carrinho_itens AUTO_INCREMENT = 1;
ALTER TABLE favoritos AUTO_INCREMENT = 1;
ALTER TABLE contatos AUTO_INCREMENT = 1;
ALTER TABLE sessoes AUTO_INCREMENT = 1;
ALTER TABLE recuperacao_senha AUTO_INCREMENT = 1;
ALTER TABLE enderecos AUTO_INCREMENT = 1;
ALTER TABLE usuarios AUTO_INCREMENT = 1;

-- Conferência: usuarios = só o(s) administrador(es); categorias e produtos com dados; o resto 0.
SELECT 'usuarios' AS tabela, COUNT(*) AS linhas FROM usuarios
UNION ALL SELECT 'enderecos', COUNT(*) FROM enderecos
UNION ALL SELECT 'carrinho_itens', COUNT(*) FROM carrinho_itens
UNION ALL SELECT 'favoritos', COUNT(*) FROM favoritos
UNION ALL SELECT 'pedidos', COUNT(*) FROM pedidos
UNION ALL SELECT 'itens_pedido', COUNT(*) FROM itens_pedido
UNION ALL SELECT 'historico_status', COUNT(*) FROM historico_status
UNION ALL SELECT 'contatos', COUNT(*) FROM contatos
UNION ALL SELECT 'sessoes', COUNT(*) FROM sessoes
UNION ALL SELECT 'recuperacao_senha', COUNT(*) FROM recuperacao_senha
UNION ALL SELECT 'categorias', COUNT(*) FROM categorias
UNION ALL SELECT 'produtos', COUNT(*) FROM produtos;
