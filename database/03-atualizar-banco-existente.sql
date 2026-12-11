-- =====================================================================
-- Umami Foods · 03 · Atualiza um banco que JÁ EXISTE (o da escola: MySQL 5.7, ids INT UNSIGNED, latin1)
-- Pode rodar mais de uma vez: só cria o que estiver faltando, nunca apaga dados.
-- Não usa procedures (não precisa da permissão CREATE ROUTINE).
--
-- A API faz tudo isto sozinha ao subir (ddl-auto=update + ajustes automáticos).
-- Use este script se o usuário do banco não tiver permissão de ALTER/CREATE,
-- ou para preparar o banco antes da apresentação.
-- No HeidiSQL: Arquivo > Carregar arquivo SQL > F9.  No Workbench: abrir e Run.
-- Depois confira em GET http://localhost:8080/api/status
-- =====================================================================

SET time_zone = '-03:00'; -- horário do Brasil nas datas gravadas por este script

-- Tipo do id usado nas chaves (INT UNSIGNED na escola, INT nos bancos criados pelo 01)
SET @tipo_id_usuario = (SELECT COLUMN_TYPE FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'id_usuario');
SET @tipo_id_pedido = (SELECT COLUMN_TYPE FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'id_pedido');
SET @tipo_id_status = (SELECT COLUMN_TYPE FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'status_pedido' AND COLUMN_NAME = 'id_status');

-- ---------- Colunas novas (só se faltarem) ----------
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'papel') = 0,
  'ALTER TABLE usuarios ADD COLUMN papel VARCHAR(20) NOT NULL DEFAULT ''CLIENTE''', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'foto') = 0,
  'ALTER TABLE usuarios ADD COLUMN foto MEDIUMTEXT NULL', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'produtos' AND COLUMN_NAME = 'preco_promocional') = 0,
  'ALTER TABLE produtos ADD COLUMN preco_promocional DECIMAL(10,2) NULL', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'produtos' AND COLUMN_NAME = 'destaque') = 0,
  'ALTER TABLE produtos ADD COLUMN destaque TINYINT(1) NOT NULL DEFAULT 0', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

-- Texto da forma de pagamento escolhida no app ("Crédito 3x"); o id continua em id_forma_pagamento
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'forma_pagamento') = 0,
  'ALTER TABLE pedidos ADD COLUMN forma_pagamento VARCHAR(60) NULL', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

-- Bancos antigos com forma_pagamento ENUM ou curta: vira VARCHAR(60) (só aumenta)
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'forma_pagamento'
  AND (DATA_TYPE = 'enum' OR CHARACTER_MAXIMUM_LENGTH < 60)) > 0,
  'ALTER TABLE pedidos MODIFY forma_pagamento VARCHAR(60) NULL', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

-- Cópia do endereço e observação no pedido (a escola já tem; bancos mais antigos não)
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'endereco_cep') = 0,
  'ALTER TABLE pedidos ADD COLUMN endereco_cep VARCHAR(9) NULL, ADD COLUMN endereco_logradouro VARCHAR(150) NULL, ADD COLUMN endereco_numero VARCHAR(20) NULL, ADD COLUMN endereco_complemento VARCHAR(100) NULL, ADD COLUMN endereco_bairro VARCHAR(100) NULL, ADD COLUMN endereco_cidade VARCHAR(100) NULL, ADD COLUMN endereco_estado CHAR(2) NULL',
  'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'observacao') = 0,
  'ALTER TABLE pedidos ADD COLUMN observacao VARCHAR(500) NULL', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

-- ---------- Formas de pagamento (a escola já tem: 1 = PIX, 2 = Cartao) ----------
SET @sql = IF((SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'formas_pagamento') = 0,
  'CREATE TABLE formas_pagamento (id_forma_pagamento INT AUTO_INCREMENT PRIMARY KEY, nome VARCHAR(50) NOT NULL UNIQUE, descricao VARCHAR(255) NULL, ativo TINYINT(1) NOT NULL DEFAULT 1) ENGINE=InnoDB',
  'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

INSERT INTO formas_pagamento (nome, descricao, ativo)
SELECT 'PIX', 'Pagamento instantâneo', 1 FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM formas_pagamento WHERE LOWER(nome) LIKE '%pix%');
INSERT INTO formas_pagamento (nome, descricao, ativo)
SELECT 'Cartao', 'Cartão de crédito ou débito', 1 FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM formas_pagamento WHERE LOWER(nome) LIKE '%cart%');

SET @tipo_id_forma = (SELECT COLUMN_TYPE FROM information_schema.COLUMNS
  WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'formas_pagamento' AND COLUMN_NAME = 'id_forma_pagamento');
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'pedidos' AND COLUMN_NAME = 'id_forma_pagamento') = 0,
  CONCAT('ALTER TABLE pedidos ADD COLUMN id_forma_pagamento ', @tipo_id_forma, ' NULL, ',
         'ADD CONSTRAINT fk_pedidos_forma_pagamento FOREIGN KEY (id_forma_pagamento) ',
         'REFERENCES formas_pagamento (id_forma_pagamento)'),
  'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

-- Pedidos antigos sem id_forma_pagamento (só em bancos que não tinham a coluna)
UPDATE pedidos SET id_forma_pagamento =
  (SELECT MIN(f.id_forma_pagamento) FROM formas_pagamento f WHERE LOWER(f.nome) LIKE '%pix%')
 WHERE id_forma_pagamento IS NULL AND LOWER(forma_pagamento) LIKE '%pix%';
UPDATE pedidos SET id_forma_pagamento =
  (SELECT MIN(f.id_forma_pagamento) FROM formas_pagamento f WHERE LOWER(f.nome) LIKE '%cart%')
 WHERE id_forma_pagamento IS NULL AND forma_pagamento IS NOT NULL;

-- ---------- Tabelas novas, com o MESMO tipo de id do banco (INT ou INT UNSIGNED) ----------
SET @sql = CONCAT('CREATE TABLE IF NOT EXISTS historico_status (',
  'id_historico INT AUTO_INCREMENT PRIMARY KEY, ',
  'id_pedido ', @tipo_id_pedido, ' NOT NULL, ',
  'id_status ', @tipo_id_status, ' NOT NULL, ',
  'data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, ',
  'observacao VARCHAR(255) NULL, ',
  'CONSTRAINT fk_historico_status_pedido FOREIGN KEY (id_pedido) REFERENCES pedidos (id_pedido), ',
  'CONSTRAINT fk_historico_status_status FOREIGN KEY (id_status) REFERENCES status_pedido (id_status)',
  ') ENGINE=InnoDB');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

SET @sql = CONCAT('CREATE TABLE IF NOT EXISTS contatos (',
  'id_contato INT AUTO_INCREMENT PRIMARY KEY, ',
  'id_usuario ', @tipo_id_usuario, ' NULL, ',
  'nome VARCHAR(120) NOT NULL, email VARCHAR(160) NOT NULL, assunto VARCHAR(120) NULL, ',
  'mensagem VARCHAR(2000) NOT NULL, data_envio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, ',
  'status VARCHAR(30) NOT NULL DEFAULT ''Recebido'', ',
  'CONSTRAINT fk_contatos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)',
  ') ENGINE=InnoDB');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

SET @sql = CONCAT('CREATE TABLE IF NOT EXISTS sessoes (',
  'id_sessao INT AUTO_INCREMENT PRIMARY KEY, ',
  'id_usuario ', @tipo_id_usuario, ' NOT NULL, ',
  'token_hash CHAR(64) NOT NULL, ',
  'criada_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, ',
  'expira_em DATETIME NOT NULL, ',
  'CONSTRAINT uk_sessoes_token UNIQUE (token_hash), ',
  'CONSTRAINT fk_sessoes_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)',
  ') ENGINE=InnoDB');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

SET @sql = CONCAT('CREATE TABLE IF NOT EXISTS recuperacao_senha (',
  'id_recuperacao INT AUTO_INCREMENT PRIMARY KEY, ',
  'id_usuario ', @tipo_id_usuario, ' NOT NULL, ',
  'codigo_hash VARCHAR(100) NOT NULL, ',
  'criado_em DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, ',
  'expira_em DATETIME NOT NULL, ',
  'tentativas INT NOT NULL DEFAULT 0, ',
  'usado TINYINT(1) NOT NULL DEFAULT 0, ',
  'CONSTRAINT fk_recuperacao_senha_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario), ',
  'INDEX ix_recuperacao_usuario (id_usuario, usado)',
  ') ENGINE=InnoDB');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

-- historico_status antigo, sem a coluna observacao
SET @sql = IF((SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE()
  AND TABLE_NAME = 'historico_status' AND COLUMN_NAME = 'observacao') = 0,
  'ALTER TABLE historico_status ADD COLUMN observacao VARCHAR(255) NULL', 'DO 0');
PREPARE c FROM @sql; EXECUTE c; DEALLOCATE PREPARE c;

-- ---------- Dados mínimos ----------
-- Status "Cancelado" (o cliente cancela e o admin também)
INSERT INTO status_pedido (nome, descricao)
SELECT 'Cancelado', 'Pedido cancelado.' FROM DUAL
 WHERE NOT EXISTS (SELECT 1 FROM status_pedido WHERE LOWER(nome) = 'cancelado');

-- Usuários antigos viram CLIENTE (o admin é escolhido abaixo)
UPDATE usuarios SET papel = 'CLIENTE' WHERE papel IS NULL OR papel = '';

-- Fotos: não precisa preencher produtos.imagem. O app dá uma foto diferente para cada produto
-- pelo nome. Para trocar a foto de um produto, use a Área do administrador no app.

-- ---------------------------------------------------------------------
-- Administrador: troque o e-mail abaixo pelo de quem vai administrar
-- (a pessoa precisa ter se cadastrado pelo app antes) e rode só esta linha.
-- ---------------------------------------------------------------------
-- UPDATE usuarios SET papel = 'ADMIN' WHERE email = 'seu.email@exemplo.com';

-- Conferência: o que ficou faltando (deve voltar vazio)
SELECT e.t AS tabela, e.c AS coluna_faltando FROM (
  SELECT 'usuarios' t, 'papel' c UNION ALL SELECT 'usuarios', 'foto'
  UNION ALL SELECT 'produtos', 'preco_promocional' UNION ALL SELECT 'produtos', 'destaque'
  UNION ALL SELECT 'pedidos', 'id_forma_pagamento' UNION ALL SELECT 'pedidos', 'forma_pagamento'
  UNION ALL SELECT 'historico_status', 'observacao' UNION ALL SELECT 'contatos', 'mensagem'
  UNION ALL SELECT 'sessoes', 'token_hash' UNION ALL SELECT 'recuperacao_senha', 'codigo_hash'
  UNION ALL SELECT 'formas_pagamento', 'nome') e
LEFT JOIN information_schema.COLUMNS k
  ON k.TABLE_SCHEMA = DATABASE() AND k.TABLE_NAME = e.t AND k.COLUMN_NAME = e.c
WHERE k.COLUMN_NAME IS NULL;
