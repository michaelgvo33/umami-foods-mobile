package com.umamifoods.api.service;

import java.sql.Connection;
import java.sql.DatabaseMetaData;
import java.sql.ResultSet;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

import javax.sql.DataSource;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import com.umamifoods.api.dto.StatusApiResponse;

@Service
public class StatusApiService {

    private static final Logger LOG = LoggerFactory.getLogger(StatusApiService.class);
    static final String VERSAO = "5.0";

    static final Map<String, List<String>> ESPERADO = new LinkedHashMap<>();

    static {
        ESPERADO.put("usuarios", Arrays.asList("id_usuario", "nome", "email", "senha_hash", "telefone",
                "data_cadastro", "ativo", "papel", "foto"));
        ESPERADO.put("enderecos", Arrays.asList("id_endereco", "id_usuario", "cep", "logradouro", "numero",
                "complemento", "bairro", "cidade", "estado", "principal"));
        ESPERADO.put("categorias", Arrays.asList("id_categoria", "nome", "descricao", "ativo"));
        ESPERADO.put("produtos", Arrays.asList("id_produto", "id_categoria", "nome", "descricao", "preco",
                "preco_promocional", "destaque", "imagem", "estoque", "unidade", "ativo", "data_cadastro"));
        ESPERADO.put("status_pedido", Arrays.asList("id_status", "nome", "descricao"));
        ESPERADO.put("formas_pagamento", Arrays.asList("id_forma_pagamento", "nome", "ativo"));
        ESPERADO.put("pedidos", Arrays.asList("id_pedido", "id_usuario", "id_endereco", "id_status",
                "id_forma_pagamento", "data_pedido", "subtotal", "frete", "total", "forma_pagamento", "endereco_cep",
                "endereco_logradouro", "endereco_numero", "endereco_complemento", "endereco_bairro",
                "endereco_cidade", "endereco_estado", "observacao", "oculto_cliente"));
        ESPERADO.put("itens_pedido", Arrays.asList("id_item", "id_pedido", "id_produto", "quantidade",
                "preco_unitario", "subtotal"));
        ESPERADO.put("historico_status", Arrays.asList("id_historico", "id_pedido", "id_status",
                "data_alteracao", "observacao"));
        ESPERADO.put("favoritos", Arrays.asList("id_favorito", "id_usuario", "id_produto", "data_adicao"));
        ESPERADO.put("carrinho_itens", Arrays.asList("id_carrinho_item", "id_usuario", "id_produto",
                "quantidade", "data_adicao"));
        ESPERADO.put("contatos", Arrays.asList("id_contato", "id_usuario", "nome", "email", "assunto",
                "mensagem", "data_envio", "status"));
        ESPERADO.put("sessoes", Arrays.asList("id_sessao", "id_usuario", "token_hash", "criada_em", "expira_em"));
        ESPERADO.put("recuperacao_senha", Arrays.asList("id_recuperacao", "id_usuario", "codigo_hash",
                "criado_em", "expira_em", "tentativas", "usado"));
    }

    private final DataSource dataSource;
    private final JdbcTemplate jdbc;
    private final boolean ajustarAutomaticamente;
    private final String origem;

    public StatusApiService(DataSource dataSource, JdbcTemplate jdbc,
            @Value("${umami.banco.ajustar-automaticamente:true}") boolean ajustarAutomaticamente,
            @Value("${umami.banco.origem:faculdade}") String origem) {
        this.dataSource = dataSource;
        this.jdbc = jdbc;
        this.ajustarAutomaticamente = ajustarAutomaticamente;
        this.origem = origem;
    }

    public StatusApiResponse verificar() {
        StatusApiResponse r = new StatusApiResponse();
        r.setApi("ok");
        r.setVersao(VERSAO);
        r.setOrigem(origem);
        List<String> problemas = new ArrayList<>();
        try (Connection conexao = dataSource.getConnection()) {
            DatabaseMetaData meta = conexao.getMetaData();
            String banco = conexao.getCatalog();
            for (Map.Entry<String, List<String>> tabela : ESPERADO.entrySet()) {
                Set<String> colunas = colunasDe(meta, banco, tabela.getKey());
                if (colunas.isEmpty()) {
                    problemas.add("Tabela ausente: " + tabela.getKey());
                    continue;
                }
                for (String coluna : tabela.getValue()) {
                    if (!colunas.contains(coluna)) {
                        problemas.add("Coluna ausente: " + tabela.getKey() + "." + coluna);
                    }
                }
            }
            String tipoPagamento = tipoDaColuna(meta, banco, "pedidos", "forma_pagamento");
            if (tipoPagamento != null && !tipoPagamento.startsWith("varchar") && !tipoPagamento.startsWith("text")) {
                problemas.add("pedidos.forma_pagamento é " + tipoPagamento + ": precisa ser VARCHAR(60)");
            } else if (tipoPagamento != null && tipoPagamento.startsWith("varchar")
                    && tamanhoDaColuna(meta, banco, "pedidos", "forma_pagamento") < 30) {
                problemas.add("pedidos.forma_pagamento é curta demais: precisa ser VARCHAR(60)");
            }
            r.setBanco(problemas.isEmpty() ? "ok" : "incompleto");
        } catch (Exception e) {
            r.setBanco("indisponível");
            problemas.add("Sem conexão com o banco: " + GlobalExceptionHandlerSupport.causa(e));
        }
        r.setProblemas(problemas);
        return r;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void avisarNaSubida() {
        if (ajustarAutomaticamente) {
            ajustarBanco();
        }
        StatusApiResponse r = verificar();
        if (r.getProblemas().isEmpty()) {
            LOG.info("Banco de dados conferido: todas as tabelas e colunas esperadas existem.");
        } else {
            LOG.warn("ATENÇÃO: o banco não tem tudo o que a API usa. Rode database/03-atualizar-banco-existente.sql. "
                    + "Faltando: {}", r.getProblemas());
        }
    }

    // Chaves estrangeiras das tabelas que a API cria. No banco da escola os ids são INT UNSIGNED e o Hibernate
    // cria INT, então o MySQL recusa a chave; aqui o tipo é igualado e a chave é criada.
    static final String[][] CHAVES = {
        {"historico_status", "id_pedido", "pedidos", "id_pedido"},
        {"historico_status", "id_status", "status_pedido", "id_status"},
        {"sessoes", "id_usuario", "usuarios", "id_usuario"},
        {"recuperacao_senha", "id_usuario", "usuarios", "id_usuario"},
        {"contatos", "id_usuario", "usuarios", "id_usuario"},
    };

    /*
     * Ajustes seguros (nunca apagam dados):
     *  - forma_pagamento ENUM/curta vira VARCHAR(60);
     *  - garante o status "Cancelado" (cancelamento pelo cliente e pelo admin);
     *  - garante PIX e Cartao em formas_pagamento e preenche id_forma_pagamento de pedidos antigos;
     *  - usuários antigos sem papel viram CLIENTE;
     *  - cria as chaves estrangeiras das tabelas novas com o mesmo tipo do banco (INT ou INT UNSIGNED).
     */
    void ajustarBanco() {
        tentar("formas de pagamento", this::ajustarFormasPagamento);
        tentar("coluna pedidos.oculto_cliente", () -> {
            if (!existeColuna("pedidos", "oculto_cliente")) {
                jdbc.execute("ALTER TABLE pedidos ADD COLUMN oculto_cliente TINYINT(1) NULL DEFAULT 0");
                LOG.warn("Ajuste no banco: coluna pedidos.oculto_cliente criada.");
            }
        });
        tentar("papel dos usuários", () -> {
            int n = jdbc.update("UPDATE usuarios SET papel = 'CLIENTE' WHERE papel IS NULL OR papel = ''");
            if (n > 0) {
                LOG.warn("Ajuste no banco: {} usuário(s) sem papel viraram CLIENTE.", n);
            }
        });
        for (String[] chave : CHAVES) {
            tentar("chave " + chave[0] + "." + chave[1], () -> garantirChave(chave[0], chave[1], chave[2], chave[3]));
        }
        ajustarPagamentoEStatus();
    }

    private void tentar(String oQue, Runnable ajuste) {
        try {
            ajuste.run();
        } catch (Exception e) {
            LOG.warn("Ajuste do banco ({}) não foi feito: {}", oQue, GlobalExceptionHandlerSupport.causa(e));
        }
    }

    private void ajustarFormasPagamento() {
        Integer quantas = jdbc.queryForObject("SELECT COUNT(*) FROM formas_pagamento", Integer.class);
        if (quantas != null && quantas == 0) {
            jdbc.update("INSERT INTO formas_pagamento (nome, descricao, ativo) VALUES "
                    + "('PIX', 'Pagamento instantâneo', 1), ('Cartao', 'Cartão de crédito ou débito', 1)");
            LOG.warn("Ajuste no banco: formas de pagamento PIX e Cartao cadastradas.");
        }
        if (existeColuna("pedidos", "forma_pagamento")) {
            int n = jdbc.update("UPDATE pedidos SET id_forma_pagamento = (SELECT MIN(f.id_forma_pagamento) "
                    + "FROM formas_pagamento f WHERE LOWER(f.nome) LIKE '%pix%') "
                    + "WHERE id_forma_pagamento IS NULL AND LOWER(forma_pagamento) LIKE '%pix%'");
            n += jdbc.update("UPDATE pedidos SET id_forma_pagamento = (SELECT MIN(f.id_forma_pagamento) "
                    + "FROM formas_pagamento f WHERE LOWER(f.nome) LIKE '%cart%' OR LOWER(f.nome) LIKE '%cr%dito%') "
                    + "WHERE id_forma_pagamento IS NULL AND forma_pagamento IS NOT NULL");
            if (n > 0) {
                LOG.warn("Ajuste no banco: {} pedido(s) antigo(s) ganharam id_forma_pagamento.", n);
            }
        }
    }

    private boolean existeColuna(String tabela, String coluna) {
        Integer n = jdbc.queryForObject("SELECT COUNT(*) FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() "
                + "AND TABLE_NAME = ? AND COLUMN_NAME = ?", Integer.class, tabela, coluna);
        return n != null && n > 0;
    }

    private String tipoCompleto(String tabela, String coluna) {
        return jdbc.query("SELECT COLUMN_TYPE, IS_NULLABLE FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = DATABASE() "
                + "AND TABLE_NAME = ? AND COLUMN_NAME = ?",
                rs -> rs.next() ? rs.getString(1) + "|" + rs.getString(2) : null, tabela, coluna);
    }

    void garantirChave(String tabela, String coluna, String tabelaRef, String colunaRef) {
        Integer existe = jdbc.queryForObject("SELECT COUNT(*) FROM information_schema.KEY_COLUMN_USAGE "
                + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ? "
                + "AND REFERENCED_TABLE_NAME = ?", Integer.class, tabela, coluna, tabelaRef);
        if (existe != null && existe > 0) {
            return;
        }
        String tipo = tipoCompleto(tabela, coluna);
        String tipoRef = tipoCompleto(tabelaRef, colunaRef);
        if (tipo == null || tipoRef == null) {
            return;
        }
        String[] atual = tipo.split("\\|");
        String desejado = tipoRef.split("\\|")[0];
        if (!atual[0].equalsIgnoreCase(desejado)) {
            if (!desejado.matches("(?i)(tiny|small|medium|big)?int(\\(\\d+\\))?( unsigned)?")) {
                return;
            }
            jdbc.execute("ALTER TABLE " + tabela + " MODIFY " + coluna + " " + desejado
                    + ("NO".equalsIgnoreCase(atual[1]) ? " NOT NULL" : " NULL"));
        }
        jdbc.execute("ALTER TABLE " + tabela + " ADD CONSTRAINT fk_" + tabela + "_" + colunaRef.replace("id_", "")
                + " FOREIGN KEY (" + coluna + ") REFERENCES " + tabelaRef + " (" + colunaRef + ")");
        LOG.warn("Ajuste no banco: chave estrangeira {}.{} -> {} criada.", tabela, coluna, tabelaRef);
    }

    private void ajustarPagamentoEStatus() {
        try {
            String tipo = jdbc.query(
                    "SELECT DATA_TYPE, IFNULL(CHARACTER_MAXIMUM_LENGTH, 0) FROM information_schema.COLUMNS "
                            + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'pedidos' "
                            + "AND COLUMN_NAME = 'forma_pagamento'",
                    rs -> rs.next() ? rs.getString(1) + ":" + rs.getLong(2) : null);
            if (tipo != null) {
                String[] partes = tipo.split(":");
                boolean curta = "varchar".equalsIgnoreCase(partes[0]) && Long.parseLong(partes[1]) < 60;
                if ("enum".equalsIgnoreCase(partes[0]) || curta) {
                    jdbc.execute("ALTER TABLE pedidos MODIFY forma_pagamento VARCHAR(60) NULL");
                    LOG.warn("Ajuste no banco: pedidos.forma_pagamento era {} e virou VARCHAR(60).", partes[0]);
                }
            }
            Integer cancelado = jdbc.queryForObject(
                    "SELECT COUNT(*) FROM status_pedido WHERE LOWER(nome) = 'cancelado'", Integer.class);
            if (cancelado != null && cancelado == 0) {
                jdbc.update("INSERT INTO status_pedido (nome, descricao) VALUES ('Cancelado', 'Pedido cancelado')");
                LOG.warn("Ajuste no banco: status \"Cancelado\" cadastrado.");
            }
        } catch (Exception e) {
            LOG.warn("Não foi possível ajustar o banco automaticamente ({}). "
                    + "Rode database/03-atualizar-banco-existente.sql.", GlobalExceptionHandlerSupport.causa(e));
        }
    }

    private static String tipoDaColuna(DatabaseMetaData meta, String banco, String tabela, String coluna)
            throws Exception {
        try (ResultSet rs = meta.getColumns(banco, null, tabela, coluna)) {
            return rs.next() ? rs.getString("TYPE_NAME").toLowerCase() : null;
        }
    }

    private static int tamanhoDaColuna(DatabaseMetaData meta, String banco, String tabela, String coluna)
            throws Exception {
        try (ResultSet rs = meta.getColumns(banco, null, tabela, coluna)) {
            return rs.next() ? rs.getInt("COLUMN_SIZE") : 0;
        }
    }

    private static Set<String> colunasDe(DatabaseMetaData meta, String banco, String tabela) throws Exception {
        Set<String> colunas = new HashSet<>();
        try (ResultSet rs = meta.getColumns(banco, null, tabela, null)) {
            while (rs.next()) {
                colunas.add(rs.getString("COLUMN_NAME").toLowerCase());
            }
        }
        return colunas;
    }

    static final class GlobalExceptionHandlerSupport {
        private GlobalExceptionHandlerSupport() {
        }

        static String causa(Throwable erro) {
            Throwable atual = erro;
            while (atual.getCause() != null && atual.getCause() != atual) {
                atual = atual.getCause();
            }
            return atual.getMessage() == null ? atual.getClass().getSimpleName() : atual.getMessage();
        }
    }
}
