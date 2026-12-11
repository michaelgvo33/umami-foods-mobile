-- =====================================================================
-- Umami Foods · 01 · Estrutura do banco (MySQL 8)
-- Cria TODAS as tabelas do zero (14, no mesmo formato do banco da escola), já com as colunas novas da versão 3
-- (papel e foto do usuário, sessões por aparelho, promoção e destaque do produto,
-- recuperação de senha). Use em um banco NOVO e vazio.
-- Para um banco que JÁ EXISTE (o da escola), use 03-atualizar-banco-existente.sql.
-- =====================================================================

SET NAMES utf8mb4;
-- Horário do Brasil (UTC-3) para os DEFAULT CURRENT_TIMESTAMP deste script.
SET time_zone = '-03:00';

CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario      INT AUTO_INCREMENT PRIMARY KEY,
  nome            VARCHAR(120) NOT NULL,
  email           VARCHAR(160) NOT NULL,
  senha_hash      VARCHAR(100) NOT NULL,
  telefone        VARCHAR(20),
  data_cadastro   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ativo           BOOLEAN NOT NULL DEFAULT TRUE,
  papel           VARCHAR(20) NOT NULL DEFAULT 'CLIENTE',   -- CLIENTE ou ADMIN
  foto            MEDIUMTEXT NULL,                          -- foto de perfil (data URI JPEG, até ~1,5 MB)
  atualizado_em  DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_usuarios_email UNIQUE (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS enderecos (
  id_endereco  INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario   INT NOT NULL,
  cep          VARCHAR(9) NOT NULL,
  logradouro   VARCHAR(160) NOT NULL,
  numero       VARCHAR(20) NOT NULL,
  complemento  VARCHAR(80),
  bairro       VARCHAR(80),
  cidade       VARCHAR(80) NOT NULL,
  estado       CHAR(2),
  principal    BOOLEAN NOT NULL DEFAULT FALSE,
  atualizado_em  DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_enderecos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS categorias (
  id_categoria INT AUTO_INCREMENT PRIMARY KEY,
  nome         VARCHAR(80) NOT NULL,
  descricao    VARCHAR(255),
  ativo        BOOLEAN NOT NULL DEFAULT TRUE,
  atualizado_em  DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS produtos (
  id_produto        INT AUTO_INCREMENT PRIMARY KEY,
  id_categoria      INT NOT NULL,
  nome              VARCHAR(120) NOT NULL,
  descricao         VARCHAR(500),
  preco             DECIMAL(10,2) NOT NULL,
  preco_promocional DECIMAL(10,2) NULL,                    -- preenchido = produto em promoção
  destaque          BOOLEAN NOT NULL DEFAULT FALSE,        -- aparece no carrossel "Promoções do mês"
  imagem            VARCHAR(500),                          -- URL da foto (uma por produto)
  estoque           INT NOT NULL DEFAULT 0,
  unidade           VARCHAR(20),
  ativo             BOOLEAN NOT NULL DEFAULT TRUE,
  data_cadastro     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em  DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_produtos_categoria FOREIGN KEY (id_categoria) REFERENCES categorias (id_categoria),
  CONSTRAINT ck_produtos_preco CHECK (preco >= 0),
  CONSTRAINT ck_produtos_estoque CHECK (estoque >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS status_pedido (
  id_status INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(40) NOT NULL,
  descricao VARCHAR(160)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS formas_pagamento (
  id_forma_pagamento INT AUTO_INCREMENT PRIMARY KEY,
  nome      VARCHAR(50) NOT NULL,
  descricao VARCHAR(255),
  ativo     BOOLEAN NOT NULL DEFAULT TRUE,
  CONSTRAINT uk_formas_pagamento_nome UNIQUE (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS pedidos (
  id_pedido            INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario           INT NOT NULL,
  id_endereco          INT NOT NULL,
  id_status            INT NOT NULL,
  id_forma_pagamento   INT NOT NULL,                 -- igual ao banco da escola (1 = PIX, 2 = Cartao)
  data_pedido          DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  subtotal             DECIMAL(10,2) NOT NULL DEFAULT 0,
  frete                DECIMAL(10,2) NOT NULL DEFAULT 0,
  total                DECIMAL(10,2) NOT NULL DEFAULT 0,
  forma_pagamento      VARCHAR(60) NOT NULL,
  endereco_cep         VARCHAR(9),
  endereco_logradouro  VARCHAR(160),
  endereco_numero      VARCHAR(20),
  endereco_complemento VARCHAR(80),
  endereco_bairro      VARCHAR(80),
  endereco_cidade      VARCHAR(80),
  endereco_estado      CHAR(2),
  observacao           VARCHAR(500),
  atualizado_em  DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pedidos_usuario  FOREIGN KEY (id_usuario)  REFERENCES usuarios (id_usuario),
  CONSTRAINT fk_pedidos_endereco FOREIGN KEY (id_endereco) REFERENCES enderecos (id_endereco),
  CONSTRAINT fk_pedidos_status   FOREIGN KEY (id_status)   REFERENCES status_pedido (id_status),
  CONSTRAINT fk_pedidos_forma_pagamento FOREIGN KEY (id_forma_pagamento) REFERENCES formas_pagamento (id_forma_pagamento),
  INDEX ix_pedidos_usuario_data (id_usuario, data_pedido)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS itens_pedido (
  id_item         INT AUTO_INCREMENT PRIMARY KEY,
  id_pedido       INT NOT NULL,
  id_produto      INT NOT NULL,
  quantidade      INT NOT NULL,
  preco_unitario  DECIMAL(10,2) NOT NULL,
  subtotal        DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_itens_pedido  FOREIGN KEY (id_pedido)  REFERENCES pedidos (id_pedido),
  CONSTRAINT fk_itens_produto FOREIGN KEY (id_produto) REFERENCES produtos (id_produto),
  CONSTRAINT ck_itens_quantidade CHECK (quantidade > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS historico_status (
  id_historico   INT AUTO_INCREMENT PRIMARY KEY,
  id_pedido      INT NOT NULL,
  id_status      INT NOT NULL,
  data_alteracao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  observacao     VARCHAR(255),
  CONSTRAINT fk_historico_pedido FOREIGN KEY (id_pedido) REFERENCES pedidos (id_pedido),
  CONSTRAINT fk_historico_status FOREIGN KEY (id_status) REFERENCES status_pedido (id_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS favoritos (
  id_favorito INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario  INT NOT NULL,
  id_produto  INT NOT NULL,
  data_adicao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_favoritos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario),
  CONSTRAINT fk_favoritos_produto FOREIGN KEY (id_produto) REFERENCES produtos (id_produto),
  CONSTRAINT uk_favoritos_usuario_produto UNIQUE (id_usuario, id_produto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS carrinho_itens (
  id_carrinho_item INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario       INT NOT NULL,
  id_produto       INT NOT NULL,
  quantidade       INT NOT NULL DEFAULT 1,
  data_adicao      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em  DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_carrinho_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario),
  CONSTRAINT fk_carrinho_produto FOREIGN KEY (id_produto) REFERENCES produtos (id_produto),
  CONSTRAINT uk_carrinho_usuario_produto UNIQUE (id_usuario, id_produto)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS contatos (
  id_contato INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NULL,
  nome       VARCHAR(120) NOT NULL,
  email      VARCHAR(160) NOT NULL,
  assunto    VARCHAR(120),
  mensagem   VARCHAR(2000) NOT NULL,
  data_envio DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status     VARCHAR(30) NOT NULL DEFAULT 'Recebido',
  atualizado_em  DATETIME NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_contatos_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Sessões de login: uma por aparelho. Guarda só o SHA-256 do token (o token em si fica no app).
CREATE TABLE IF NOT EXISTS sessoes (
  id_sessao  INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario INT NOT NULL,
  token_hash CHAR(64) NOT NULL,
  criada_em  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expira_em  DATETIME NOT NULL,
  CONSTRAINT uk_sessoes_token UNIQUE (token_hash),
  CONSTRAINT fk_sessoes_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Recuperação de senha: um código de 6 dígitos (guardado só como hash BCrypt), válido por 15 minutos.
CREATE TABLE IF NOT EXISTS recuperacao_senha (
  id_recuperacao INT AUTO_INCREMENT PRIMARY KEY,
  id_usuario     INT NOT NULL,
  codigo_hash    VARCHAR(100) NOT NULL,
  criado_em      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expira_em      DATETIME NOT NULL,
  tentativas     INT NOT NULL DEFAULT 0,
  usado          BOOLEAN NOT NULL DEFAULT FALSE,
  CONSTRAINT fk_recuperacao_usuario FOREIGN KEY (id_usuario) REFERENCES usuarios (id_usuario),
  INDEX ix_recuperacao_usuario (id_usuario, usado)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
