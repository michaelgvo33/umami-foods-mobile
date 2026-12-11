package com.umamifoods.api.dto;

import java.math.BigDecimal;
import java.math.RoundingMode;

public class CarrinhoItemResponse {

    private Integer idProduto;
    private String nome;
    private BigDecimal preco;
    private BigDecimal precoOriginal;
    private boolean emPromocao;
    private Integer quantidade;
    private BigDecimal subtotal;
    private String imagem;
    private String unidade;
    private Integer estoque;
    private Integer idCategoria;
    private String nomeCategoria;

    public CarrinhoItemResponse() {
    }

    public CarrinhoItemResponse(Integer idProduto, String nome, Double preco, Integer quantidade) {
        this.idProduto = idProduto;
        this.nome = nome;
        this.quantidade = quantidade;
        this.preco = BigDecimal.valueOf(preco == null ? 0.0 : preco).setScale(2, RoundingMode.HALF_UP);
        this.precoOriginal = this.preco;
        this.subtotal = this.preco.multiply(BigDecimal.valueOf(quantidade == null ? 0 : quantidade))
                .setScale(2, RoundingMode.HALF_UP);
    }

    public Integer getIdProduto() {
        return idProduto;
    }

    public void setIdProduto(Integer idProduto) {
        this.idProduto = idProduto;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public BigDecimal getPreco() {
        return preco;
    }

    public void setPreco(BigDecimal preco) {
        this.preco = preco;
    }

    public BigDecimal getPrecoOriginal() {
        return precoOriginal;
    }

    public void setPrecoOriginal(BigDecimal precoOriginal) {
        this.precoOriginal = precoOriginal;
    }

    public boolean isEmPromocao() {
        return emPromocao;
    }

    public void setEmPromocao(boolean emPromocao) {
        this.emPromocao = emPromocao;
    }

    public Integer getQuantidade() {
        return quantidade;
    }

    public void setQuantidade(Integer quantidade) {
        this.quantidade = quantidade;
    }

    public BigDecimal getSubtotal() {
        return subtotal;
    }

    public void setSubtotal(BigDecimal subtotal) {
        this.subtotal = subtotal;
    }

    public String getImagem() {
        return imagem;
    }

    public void setImagem(String imagem) {
        this.imagem = imagem;
    }

    public String getUnidade() {
        return unidade;
    }

    public void setUnidade(String unidade) {
        this.unidade = unidade;
    }

    public Integer getEstoque() {
        return estoque;
    }

    public void setEstoque(Integer estoque) {
        this.estoque = estoque;
    }

    public Integer getIdCategoria() {
        return idCategoria;
    }

    public void setIdCategoria(Integer idCategoria) {
        this.idCategoria = idCategoria;
    }

    public String getNomeCategoria() {
        return nomeCategoria;
    }

    public void setNomeCategoria(String nomeCategoria) {
        this.nomeCategoria = nomeCategoria;
    }
}
