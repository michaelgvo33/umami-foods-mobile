package com.umamifoods.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;

import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;

import com.umamifoods.api.model.FormaPagamento;

class FormaPagamentoServiceTest {

    private static final List<FormaPagamento> ESCOLA =
            Arrays.asList(new FormaPagamento(1, "PIX"), new FormaPagamento(2, "Cartao"));

    @Test
    void textosDoAppViramOsIdsDoBancoDaEscola() {
        assertEquals(1, FormaPagamentoService.escolher("PIX", ESCOLA).getIdFormaPagamento());
        assertEquals(1, FormaPagamentoService.escolher("pix", ESCOLA).getIdFormaPagamento());
        assertEquals(2, FormaPagamentoService.escolher("Crédito 3x", ESCOLA).getIdFormaPagamento());
        assertEquals(2, FormaPagamentoService.escolher("Débito", ESCOLA).getIdFormaPagamento());
        assertEquals(2, FormaPagamentoService.escolher("Cartão", ESCOLA).getIdFormaPagamento());
    }

    @Test
    void preferePagamentoEspecificoQuandoOBancoTem() {
        List<FormaPagamento> detalhado = Arrays.asList(new FormaPagamento(1, "PIX"),
                new FormaPagamento(2, "Cartão de crédito"), new FormaPagamento(3, "Cartão de débito"));
        assertEquals(2, FormaPagamentoService.escolher("Crédito 2x", detalhado).getIdFormaPagamento());
        assertEquals(3, FormaPagamentoService.escolher("Débito", detalhado).getIdFormaPagamento());
    }

    @Test
    void formaInativaOuDesconhecidaNaoEEscolhida() {
        FormaPagamento pixInativo = new FormaPagamento(1, "PIX");
        pixInativo.setAtivo(false);
        assertNull(FormaPagamentoService.escolher("PIX", Arrays.asList(pixInativo, new FormaPagamento(2, "Cartao"))));
        assertNull(FormaPagamentoService.escolher("Boleto", ESCOLA));
        assertEquals(3, FormaPagamentoService.escolher("Boleto",
                Arrays.asList(new FormaPagamento(3, "Boleto"))).getIdFormaPagamento());
    }
}
