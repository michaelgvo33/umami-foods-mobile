-- =====================================================================
-- Umami Foods · 08 · Horário do Brasil no banco
-- Normalmente NÃO precisa rodar: a API (versão 4.4) já faz isto sozinha ao iniciar.
-- Use se quiser preparar o banco direto pelo HeidiSQL.
--
--   1. Cria a coluna atualizado_em (data e hora da última alteração) em usuarios, enderecos,
--      categorias, produtos, pedidos, carrinho_itens e contatos. O próprio MySQL atualiza essa
--      coluna a cada alteração, inclusive as feitas à mão no HeidiSQL.
--   2. Mostra o fuso do servidor e a hora atual, para conferir.
--
-- Pode rodar quantas vezes quiser (não duplica nada). Funciona no MySQL 5.7 (faculdade) e 8 (computador).
-- Para o HeidiSQL SEMPRE gravar no horário do Brasil, veja heidisql-horario-brasil.sql.
-- =====================================================================

SET time_zone = '-03:00';

SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'atualizado_em') = 0,
  'ALTER TABLE usuarios ADD COLUMN atualizado_em DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'enderecos' AND COLUMN_NAME = 'atualizado_em') = 0,
  'ALTER TABLE enderecos ADD COLUMN atualizado_em DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'categorias' AND COLUMN_NAME = 'atualizado_em') = 0,
  'ALTER TABLE categorias ADD COLUMN atualizado_em DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'produtos' AND COLUMN_NAME = 'atualizado_em') = 0,
  'ALTER TABLE produtos ADD COLUMN atualizado_em DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'atualizado_em') = 0,
  'ALTER TABLE pedidos ADD COLUMN atualizado_em DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'carrinho_itens' AND COLUMN_NAME = 'atualizado_em') = 0,
  'ALTER TABLE carrinho_itens ADD COLUMN atualizado_em DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'contatos' AND COLUMN_NAME = 'atualizado_em') = 0,
  'ALTER TABLE contatos ADD COLUMN atualizado_em DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP',
  'SELECT 1');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;

-- Conferência: hora_brasil deve ser a hora de agora no Brasil.
SELECT @@global.time_zone AS fuso_do_servidor, @@session.time_zone AS fuso_desta_conexao, NOW() AS hora_brasil;
