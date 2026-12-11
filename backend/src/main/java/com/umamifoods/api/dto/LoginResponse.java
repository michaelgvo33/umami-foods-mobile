package com.umamifoods.api.dto;

public class LoginResponse {

    private Integer idUsuario;
    private String nome;
    private String email;
    private String papel;
    private String token;
    private java.time.LocalDateTime tokenExpiraEm;
    private String mensagem;

    public LoginResponse() {
    }

    public LoginResponse(Integer idUsuario, String nome, String email, String mensagem) {
        this.idUsuario = idUsuario;
        this.nome = nome;
        this.email = email;
        this.mensagem = mensagem;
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

    public String getPapel() {
        return papel;
    }

    public void setPapel(String papel) {
        this.papel = papel;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public java.time.LocalDateTime getTokenExpiraEm() {
        return tokenExpiraEm;
    }

    public void setTokenExpiraEm(java.time.LocalDateTime tokenExpiraEm) {
        this.tokenExpiraEm = tokenExpiraEm;
    }

    public String getMensagem() {
        return mensagem;
    }

    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }
}
