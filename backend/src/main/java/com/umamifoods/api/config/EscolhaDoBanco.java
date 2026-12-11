package com.umamifoods.api.config;

import java.nio.file.Files;
import java.text.Normalizer;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.sql.Connection;
import java.sql.Driver;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Properties;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.core.Ordered;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.support.EncodedResource;
import org.springframework.jdbc.datasource.init.ScriptUtils;

// Testa a conexão antes de o Spring ligar, para trocar o erro gigante do Hikari por uma mensagem em português.
// Modos (umami.banco.modo): faculdade (padrão; sem conexão a API não sobe), local (banco "umami" deste
// computador, criado na primeira vez com database/01, 02 e 05) e auto (tenta a faculdade e cai no local).
public class EscolhaDoBanco implements EnvironmentPostProcessor, Ordered {

    public static final String ORIGEM = "umami.banco.origem";

    private static final String DRIVER = "com.mysql.cj.jdbc.Driver";

    @Override
    public int getOrder() {
        return Ordered.LOWEST_PRECEDENCE; // depois de o application.properties ser lido
    }

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment env, SpringApplication application) {
        String modo = env.getProperty("umami.banco.modo", "faculdade").trim().toLowerCase(Locale.ROOT);
        Conexao faculdade = new Conexao(env.getProperty("spring.datasource.url"),
                env.getProperty("spring.datasource.username"), env.getProperty("spring.datasource.password"));
        Conexao local = new Conexao(env.getProperty("umami.banco.local.url"),
                env.getProperty("umami.banco.local.usuario"), env.getProperty("umami.banco.local.senha"));

        if ("faculdade".equals(modo)) {
            imprimir("[Umami] Conectando no banco da faculdade...");
            String erro = testar(faculdade);
            if (erro != null) {
                desistirDaFaculdade(erro);
            }
            usar(env, "faculdade", null);
            return;
        }

        String erroFaculdade = null;
        if (!"local".equals(modo)) {
            imprimir("[Umami] Procurando o banco da faculdade...");
            erroFaculdade = testar(faculdade);
            if (erroFaculdade == null) {
                usar(env, "faculdade", null);
                return;
            }
            imprimir("[Umami] Banco da faculdade: " + erroFaculdade + ". Vou usar o banco do seu computador.");
        }

        String erroLocal = testar(local);
        if (erroLocal != null) {
            desistir(erroFaculdade, erroLocal);
        }
        prepararBancoLocal(local);
        usar(env, "local", local);
    }

    private static void usar(ConfigurableEnvironment env, String origem, Conexao local) {
        Map<String, Object> valores = new HashMap<>();
        valores.put(ORIGEM, origem);
        if (local != null) {
            valores.put("spring.datasource.url", local.url);
            valores.put("spring.datasource.username", local.usuario);
            valores.put("spring.datasource.password", local.senha);
        }
        env.getPropertySources().addFirst(new MapPropertySource("umamiEscolhaDoBanco", valores));

        String nome = "local".equals(origem) ? "SEU COMPUTADOR (banco umami)" : "FACULDADE";
        imprimir("");
        imprimir("==============================================================");
        imprimir("  BANCO DE DADOS EM USO: " + nome);
        imprimir("==============================================================");
        imprimir("");
    }

    static String testar(Conexao c) {
        if (c.url == null || c.url.trim().isEmpty()) {
            return "endereço não configurado";
        }
        try (Connection conexao = conectar(c)) {
            return conexao == null ? "endereço inválido" : null;
        } catch (SQLException e) {
            return motivo(e);
        } catch (ReflectiveOperationException e) {
            return "driver do MySQL não encontrado";
        }
    }

    private static Connection conectar(Conexao c) throws SQLException, ReflectiveOperationException {
        Driver driver = (Driver) Class.forName(DRIVER).getDeclaredConstructor().newInstance();
        Properties p = new Properties();
        p.setProperty("user", c.usuario == null ? "" : c.usuario);
        p.setProperty("password", c.senha == null ? "" : c.senha);
        p.setProperty("connectTimeout", "4000");
        p.setProperty("socketTimeout", "60000");
        return driver.connect(c.url, p);
    }

    static String motivo(SQLException e) {
        String msg = String.valueOf(e.getMessage());
        if (msg.contains("Access denied")) {
            return "usuário ou senha recusados";
        }
        if (msg.contains("Unknown database")) {
            return "o banco não existe";
        }
        if (msg.contains("Communications link failure") || msg.contains("Connection refused")
                || msg.contains("UnknownHost") || msg.contains("timed out")) {
            return "servidor não respondeu";
        }
        return msg.split("\\R")[0];
    }

    private static void prepararBancoLocal(Conexao local) {
        Path pasta = pastaDosScripts();
        try (Connection conexao = conectar(local)) {
            try (Statement fuso = conexao.createStatement()) {
                fuso.execute("SET time_zone = '-03:00'");
            }
            if (!existeTabela(conexao, "usuarios")) {
                if (pasta == null) {
                    imprimir("[Umami] Pasta database/ não encontrada: as tabelas serão criadas vazias.");
                    return;
                }
                imprimir("[Umami] Primeira vez neste computador: criando as tabelas e os produtos...");
                rodar(conexao, pasta.resolve("01-estrutura.sql"));
                rodar(conexao, pasta.resolve("02-dados-iniciais.sql"));
            }
            if (pasta != null && semAdministrador(conexao)) {
                imprimir("[Umami] Criando o administrador (database/05-administrador.sql)...");
                rodar(conexao, pasta.resolve("05-administrador.sql"));
            }
        } catch (Exception e) {
            imprimir("[Umami] Aviso: não consegui preparar o banco do computador: " + e.getMessage());
        }
    }

    private static boolean existeTabela(Connection conexao, String tabela) throws SQLException {
        try (Statement st = conexao.createStatement();
                ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM information_schema.TABLES "
                        + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = '" + tabela + "'")) {
            return rs.next() && rs.getInt(1) > 0;
        }
    }

    private static boolean semAdministrador(Connection conexao) throws SQLException {
        try (Statement st = conexao.createStatement();
                ResultSet coluna = st.executeQuery("SELECT COUNT(*) FROM information_schema.COLUMNS "
                        + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'usuarios' AND COLUMN_NAME = 'papel'")) {
            if (!coluna.next() || coluna.getInt(1) == 0) {
                return true;
            }
        }
        try (Statement st = conexao.createStatement();
                ResultSet rs = st.executeQuery("SELECT COUNT(*) FROM usuarios WHERE papel = 'ADMIN'")) {
            return rs.next() && rs.getInt(1) == 0;
        }
    }

    private static void rodar(Connection conexao, Path script) {
        ScriptUtils.executeSqlScript(conexao, new EncodedResource(new FileSystemResource(script), "UTF-8"));
    }

    // A API roda de dentro de backend/ (npm start); os scripts ficam em ../database.
    private static Path pastaDosScripts() {
        String atual = System.getProperty("user.dir", ".");
        for (Path p : new Path[] { Paths.get(atual, "..", "database"), Paths.get(atual, "database") }) {
            if (Files.isRegularFile(p.resolve("01-estrutura.sql"))) {
                return p.normalize();
            }
        }
        return null;
    }

    private static void desistirDaFaculdade(String erro) {
        imprimir("");
        imprimir("==============================================================");
        imprimir("  NÃO CONSEGUI CONECTAR NO BANCO DA FACULDADE: " + erro);
        imprimir("");
        imprimir("  O QUE FAZER:");
        if (erro.startsWith("endereço não configurado")) {
            imprimir("  Crie o arquivo .env na pasta principal do projeto (copie o .env.example)");
            imprimir("  e preencha DB_URL, DB_USER e DB_PASSWORD.");
        } else if (erro.startsWith("usuário ou senha")) {
            imprimir("  Confira DB_USER e DB_PASSWORD no arquivo .env.");
        } else if (erro.startsWith("servidor não respondeu")) {
            imprimir("  O servidor responde na rede do SENAC (ou pela VPN). Confira a conexão");
            imprimir("  e o DB_URL do arquivo .env.");
        } else {
            imprimir("  Confira o DB_URL do arquivo .env.");
        }
        imprimir("  Para usar o banco deste computador, ponha UMAMI_BANCO_MODO=local no .env.");
        imprimir("==============================================================");
        imprimir("");
        System.exit(1);
    }

    private static void desistir(String erroFaculdade, String erroLocal) {
        imprimir("");
        imprimir("==============================================================");
        imprimir("  NÃO CONSEGUI CONECTAR EM NENHUM BANCO DE DADOS");
        if (erroFaculdade != null) {
            imprimir("  - Faculdade: " + erroFaculdade + " (fora do SENAC ele não responde)");
        }
        imprimir("  - Seu computador: " + erroLocal);
        imprimir("");
        imprimir("  O QUE FAZER:");
        if (erroLocal.startsWith("usuário ou senha")) {
            imprimir("  Abra o HeidiSQL na conexão do SEU computador, carregue o arquivo");
            imprimir("  database/00-usuario-local.sql e aperte F9 (só uma vez).");
        } else if (erroLocal.startsWith("servidor não respondeu")) {
            imprimir("  O MySQL do seu computador está desligado. Ligue assim:");
            imprimir("  Windows + R > services.msc > MySQL84 (ou MySQL80) > Iniciar.");
        } else {
            imprimir("  Confira o MySQL do seu computador e o arquivo database/00-usuario-local.sql.");
        }
        imprimir("  Depois rode de novo: npm start");
        imprimir("==============================================================");
        imprimir("");
        System.exit(1);
    }

    // Sem acentos no terminal: o console do Windows (cmd/PowerShell) costuma trocar "não" por "nÆo".
    private static void imprimir(String texto) {
        System.out.println(Normalizer.normalize(texto, Normalizer.Form.NFD).replaceAll("\\p{M}", ""));
    }

    static final class Conexao {
        final String url;
        final String usuario;
        final String senha;

        Conexao(String url, String usuario, String senha) {
            this.url = url;
            this.usuario = usuario;
            this.senha = senha;
        }
    }
}
