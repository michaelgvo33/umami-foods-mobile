package com.umamifoods.api.config;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.sql.SQLException;

import org.junit.jupiter.api.Test;

class EscolhaDoBancoTest {

    @Test
    void motivosEmPortugues() {
        assertEquals("usuário ou senha recusados",
                EscolhaDoBanco.motivo(new SQLException("Access denied for user 'umami_app'@'localhost'")));
        assertEquals("o banco não existe", EscolhaDoBanco.motivo(new SQLException("Unknown database 'umami'")));
        assertEquals("servidor não respondeu",
                EscolhaDoBanco.motivo(new SQLException("Communications link failure\n\nThe last packet...")));
    }

    @Test
    void semEnderecoNaoTentaConectar() {
        assertEquals("endereço não configurado", EscolhaDoBanco.testar(new EscolhaDoBanco.Conexao(" ", "u", "s")));
    }

    @Test
    void servidorInexistenteRespondeRapido() {
        long inicio = System.currentTimeMillis();
        String motivo = EscolhaDoBanco.testar(
                new EscolhaDoBanco.Conexao("jdbc:mysql://escola.invalida:3306/x", "u", "s"));
        assertEquals("servidor não respondeu", motivo);
        assertEquals(true, System.currentTimeMillis() - inicio < 10_000, "o teste da conexão passou de 10 s");
    }
}
