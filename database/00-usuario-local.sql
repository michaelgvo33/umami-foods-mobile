-- =====================================================================
-- Umami Foods · 00 · Usuário do app no MySQL do SEU COMPUTADOR
-- Rode UMA vez só, no HeidiSQL, na conexão do SEU computador (localhost), entrando como root:
--   Arquivo > Carregar arquivo SQL > escolha este arquivo > aperte F9.
-- NÃO rode no banco da faculdade.
--
-- Depois disso a API entra sozinha no banco "umami" do computador quando o banco da
-- faculdade não responder, e cria as tabelas, os produtos e o administrador na primeira vez.
--   usuário: umami_app      senha: Umami@2026      (só tem acesso ao banco umami)
-- =====================================================================

CREATE DATABASE IF NOT EXISTS umami CHARACTER SET utf8mb4;

CREATE USER IF NOT EXISTS 'umami_app'@'localhost' IDENTIFIED BY 'Umami@2026';
CREATE USER IF NOT EXISTS 'umami_app'@'127.0.0.1' IDENTIFIED BY 'Umami@2026';
CREATE USER IF NOT EXISTS 'umami_app'@'::1' IDENTIFIED BY 'Umami@2026';

-- Se o usuário já existia com outra senha, volta para a senha acima.
ALTER USER 'umami_app'@'localhost' IDENTIFIED BY 'Umami@2026';
ALTER USER 'umami_app'@'127.0.0.1' IDENTIFIED BY 'Umami@2026';
ALTER USER 'umami_app'@'::1' IDENTIFIED BY 'Umami@2026';

GRANT ALL PRIVILEGES ON umami.* TO 'umami_app'@'localhost';
GRANT ALL PRIVILEGES ON umami.* TO 'umami_app'@'127.0.0.1';
GRANT ALL PRIVILEGES ON umami.* TO 'umami_app'@'::1';

-- Conferência: devem aparecer 3 linhas com umami_app
SELECT user, host FROM mysql.user WHERE user = 'umami_app';
