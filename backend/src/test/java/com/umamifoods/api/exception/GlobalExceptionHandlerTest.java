package com.umamifoods.api.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.ResponseEntity;

class GlobalExceptionHandlerTest {

    private final GlobalExceptionHandler handler = new GlobalExceptionHandler();

    @Test
    void credenciaisInvalidasViram401ERegrasDeNegocio400ComAMensagem() {
        assertEquals(401, handler.tratarCredenciais(new CredenciaisInvalidasException()).getStatusCode().value());

        ResponseEntity<Map<String, String>> regra = handler.tratarRegra(new RegraNegocioException("Estoque insuficiente"));
        assertEquals(400, regra.getStatusCode().value());
        assertEquals("Estoque insuficiente", regra.getBody().get("erro"));

        assertEquals(403, handler.tratarAcessoNegado(new AcessoNegadoException("x")).getStatusCode().value());
        assertEquals(429, handler.tratarMuitasTentativas(new MuitasTentativasException("x")).getStatusCode().value());
    }

    @Test
    void textoTecnicoDeBibliotecaNaoVaiParaOCliente() {
        ResponseEntity<Map<String, String>> r = handler.tratarArgumentoInvalido(
                new IllegalArgumentException("Parameter value [abc] did not match expected type [java.lang.Integer]"));

        assertEquals(400, r.getStatusCode().value());
        assertFalse(r.getBody().get("erro").contains("java.lang"));
    }

    @Test
    void erroDeBancoNuncaMostraACausaNaResposta() {
        DataIntegrityViolationException erro = new DataIntegrityViolationException("x",
                new RuntimeException("Data truncated for column 'forma_pagamento'"));

        ResponseEntity<Map<String, String>> r = handler.tratarIntegridade(erro);

        assertEquals(409, r.getStatusCode().value());
        assertFalse(r.getBody().get("erro").contains("forma_pagamento"));
    }

    @Test
    void erroInesperadoNuncaVoltaComoInternalServerErrorSemTexto() {
        ResponseEntity<Map<String, String>> r = handler.tratarInesperado(new NullPointerException());

        assertEquals(500, r.getStatusCode().value());
        assertTrue(r.getBody().get("erro").startsWith("Erro inesperado"));
    }
}
