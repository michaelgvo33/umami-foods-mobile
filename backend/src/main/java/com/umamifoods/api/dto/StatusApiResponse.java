package com.umamifoods.api.dto;

import java.util.List;

public class StatusApiResponse {

    private String api;
    private String banco;
    private String origem;
    private String versao;
    private List<String> problemas;

    public StatusApiResponse() {
    }

    public String getApi() {
        return api;
    }

    public void setApi(String api) {
        this.api = api;
    }

    public String getBanco() {
        return banco;
    }

    public void setBanco(String banco) {
        this.banco = banco;
    }

    public String getOrigem() {
        return origem;
    }

    public void setOrigem(String origem) {
        this.origem = origem;
    }

    public String getVersao() {
        return versao;
    }

    public void setVersao(String versao) {
        this.versao = versao;
    }

    public List<String> getProblemas() {
        return problemas;
    }

    public void setProblemas(List<String> problemas) {
        this.problemas = problemas;
    }
}
