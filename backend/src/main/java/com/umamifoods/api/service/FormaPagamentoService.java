/*
 * Traduz a forma de pagamento escolhida no app ("PIX", "Crédito 3x", "Débito") para um registro da tabela
 * formas_pagamento. O banco da escola exige pedidos.id_forma_pagamento (NOT NULL, chave estrangeira):
 * sem ele o MySQL recusava o pedido ("Field 'id_forma_pagamento' doesn't have a default value"),
 * e era esse o "Internal Server Error" ao finalizar com PIX ou cartão.
 */

package com.umamifoods.api.service;

import java.text.Normalizer;
import java.util.List;

import org.springframework.stereotype.Service;

import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.FormaPagamento;
import com.umamifoods.api.repository.FormaPagamentoRepository;

@Service
public class FormaPagamentoService {

    enum Tipo { PIX, CREDITO, DEBITO, CARTAO, OUTRO }

    private final FormaPagamentoRepository repository;

    public FormaPagamentoService(FormaPagamentoRepository repository) {
        this.repository = repository;
    }

    public FormaPagamento resolver(String formaPagamento) {
        List<FormaPagamento> cadastradas = repository.findAllByOrderByIdFormaPagamentoAsc();
        if (cadastradas.isEmpty()) {
            throw new RegraNegocioException(
                    "Nenhuma forma de pagamento cadastrada no banco (tabela formas_pagamento).");
        }
        FormaPagamento escolhida = escolher(formaPagamento, cadastradas);
        if (escolhida == null) {
            throw new RegraNegocioException("Forma de pagamento não aceita: " + formaPagamento
                    + ". Use PIX ou cartão.");
        }
        return escolhida;
    }

    // Regra pura (testável): a mais específica primeiro ("Cartão de crédito"), depois a genérica ("Cartao").
    static FormaPagamento escolher(String formaPagamento, List<FormaPagamento> cadastradas) {
        Tipo tipo = tipoDe(formaPagamento);
        if (tipo == Tipo.OUTRO) {
            for (FormaPagamento f : cadastradas) {
                if (f.isDisponivel() && semAcento(f.getNome()).equals(semAcento(formaPagamento))) {
                    return f;
                }
            }
            return null;
        }
        if (tipo == Tipo.PIX) {
            return primeiraQueContem(cadastradas, "pix");
        }
        if (tipo == Tipo.CREDITO) {
            FormaPagamento credito = primeiraQueContem(cadastradas, "cred");
            return credito != null ? credito : primeiraQueContem(cadastradas, "cart");
        }
        if (tipo == Tipo.DEBITO) {
            FormaPagamento debito = primeiraQueContem(cadastradas, "deb");
            return debito != null ? debito : primeiraQueContem(cadastradas, "cart");
        }
        FormaPagamento cartao = primeiraQueContem(cadastradas, "cart");
        if (cartao != null) {
            return cartao;
        }
        FormaPagamento credito = primeiraQueContem(cadastradas, "cred");
        return credito != null ? credito : primeiraQueContem(cadastradas, "deb");
    }

    static Tipo tipoDe(String texto) {
        String t = semAcento(texto);
        if (t.contains("pix")) {
            return Tipo.PIX;
        }
        if (t.contains("cred")) {
            return Tipo.CREDITO;
        }
        if (t.contains("deb")) {
            return Tipo.DEBITO;
        }
        if (t.contains("cart")) {
            return Tipo.CARTAO;
        }
        return Tipo.OUTRO;
    }

    private static FormaPagamento primeiraQueContem(List<FormaPagamento> cadastradas, String trecho) {
        for (FormaPagamento f : cadastradas) {
            if (f.isDisponivel() && semAcento(f.getNome()).contains(trecho)) {
                return f;
            }
        }
        return null;
    }

    static String semAcento(String texto) {
        if (texto == null) {
            return "";
        }
        return Normalizer.normalize(texto, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase()
                .trim();
    }
}
