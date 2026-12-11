package com.umamifoods.api.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "formas_pagamento")
public class FormaPagamento {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idFormaPagamento;

    @Column(nullable = false, length = 50, unique = true)
    private String nome;

    private String descricao;

    @Column(columnDefinition = "TINYINT(1) DEFAULT 1")
    private Boolean ativo;

    public FormaPagamento() {
    }

    public FormaPagamento(Integer idFormaPagamento, String nome) {
        this.idFormaPagamento = idFormaPagamento;
        this.nome = nome;
        this.ativo = true;
    }

    // Forma inativa (ativo = 0) não pode ser usada em pedido novo; nulo conta como ativa.
    public boolean isDisponivel() {
        return !Boolean.FALSE.equals(ativo);
    }

    public Integer getIdFormaPagamento() {
        return idFormaPagamento;
    }

    public void setIdFormaPagamento(Integer idFormaPagamento) {
        this.idFormaPagamento = idFormaPagamento;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getDescricao() {
        return descricao;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public Boolean getAtivo() {
        return ativo;
    }

    public void setAtivo(Boolean ativo) {
        this.ativo = ativo;
    }
}
