package com.umamifoods.api.dto;

public class ClienteResponse {

    private Integer idUsuario;
    private String nome;
    private String email;
    private String telefone;
    private java.time.LocalDateTime dataCadastro;
    private boolean ativo;
    private String papel;
    private long quantidadePedidos;
    private Double totalGasto;

    public ClienteResponse() {
    }

    public Integer getIdUsuario() {
        return idUsuario;
    }

    public void setIdUsuario(Integer idUsuario) {
        this.idUsuario = idUsuario;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getTelefone() {
        return telefone;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }

    public java.time.LocalDateTime getDataCadastro() {
        return dataCadastro;
    }

    public void setDataCadastro(java.time.LocalDateTime dataCadastro) {
        this.dataCadastro = dataCadastro;
    }

    public boolean isAtivo() {
        return ativo;
    }

    public void setAtivo(boolean ativo) {
        this.ativo = ativo;
    }

    public String getPapel() {
        return papel;
    }

    public void setPapel(String papel) {
        this.papel = papel;
    }

    public long getQuantidadePedidos() {
        return quantidadePedidos;
    }

    public void setQuantidadePedidos(long quantidadePedidos) {
        this.quantidadePedidos = quantidadePedidos;
    }

    public Double getTotalGasto() {
        return totalGasto;
    }

    public void setTotalGasto(Double totalGasto) {
        this.totalGasto = totalGasto;
    }
}
