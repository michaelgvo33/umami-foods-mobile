-- Versão 4.5: "Limpar histórico" do cliente passa a ESCONDER o pedido (antes apagava).
-- A API tenta criar esta coluna sozinha na subida; rode este script se o usuário do banco não tiver ALTER.
ALTER TABLE pedidos ADD COLUMN oculto_cliente TINYINT(1) NULL DEFAULT 0;
