-- =====================================================================
-- Umami Foods · 05 · Administrador do app (versão 3.2)
-- Deixa RUIMAR SILVANO como o ÚNICO administrador. Funciona no banco do PC
-- (umami) e no banco da faculdade (MySQL 5.7). Pode rodar mais de uma vez.
--
--   Conta: ruimar.silvano@umamifoods.com.br  /  senha inicial Umami@123
--   (troque a senha pelo app: Perfil > Alterar senha)
--
-- O que faz:
--   1. cria a coluna usuarios.papel, se ainda não existir;
--   2. cria a conta do Ruimar, se ainda não existir (senha guardada só como hash BCrypt);
--   3. quem mais estiver como ADMIN volta a ser CLIENTE (nada é apagado);
--   4. mostra quem é administrador no final.
--
-- Como rodar no HeidiSQL: clique no banco certo, abra este arquivo
-- (Arquivo > Carregar arquivo SQL) e aperte F9.
-- =====================================================================

SET time_zone = '-03:00'; -- horário do Brasil nas datas gravadas por este script

-- 1. Coluna papel (a API 3.x também cria sozinha ao subir)
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'papel') = 0,
  'ALTER TABLE usuarios ADD COLUMN papel VARCHAR(20) NOT NULL DEFAULT ''CLIENTE''', 'DO 0');
PREPARE passo FROM @sql; EXECUTE passo; DEALLOCATE PREPARE passo;

-- 2. Conta do Ruimar (só se o e-mail ainda não existir)
INSERT INTO usuarios (nome, email, senha_hash, ativo, papel)
SELECT 'Ruimar Silvano', 'ruimar.silvano@umamifoods.com.br',
       '$2a$10$z.4QDWG1/Ruwbgie7wwY2.O5QtytqL/u5NE/odJ35ZlPMzgnARHHK', 1, 'ADMIN'
FROM DUAL
WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE email = 'ruimar.silvano@umamifoods.com.br');

-- 3. Só ele é administrador
UPDATE usuarios SET papel = 'CLIENTE'
WHERE papel = 'ADMIN' AND email <> 'ruimar.silvano@umamifoods.com.br';

UPDATE usuarios SET papel = 'ADMIN', ativo = 1
WHERE email = 'ruimar.silvano@umamifoods.com.br';

-- 4. Conferência: deve aparecer só o Ruimar
SELECT id_usuario, nome, email, papel FROM usuarios WHERE papel = 'ADMIN';
