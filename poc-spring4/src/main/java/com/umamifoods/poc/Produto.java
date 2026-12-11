package com.umamifoods.poc;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

// Só as colunas lidas na POC: sem ddl-auto, nada do banco é alterado por este mapeamento.
@Entity
@Table(name = "produtos")
public class Produto {

    @Id
    private Integer idProduto;

    private String nome;

    private Double preco;

    public Integer getIdProduto() {
        return idProduto;
    }

    public String getNome() {
        return nome;
    }

    public Double getPreco() {
        return preco;
    }
}
