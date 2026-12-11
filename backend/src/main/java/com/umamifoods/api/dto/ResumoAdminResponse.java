package com.umamifoods.api.dto;

import java.util.List;
import java.util.Map;

public class ResumoAdminResponse {

    private long pedidosHoje;
    private long pedidosEmAberto;
    private Double faturamentoMes;
    private Double ticketMedioMes;
    private long pedidosMes;
    private long clientesAtivos;
    private long produtosAtivos;
    private Map<String, Long> pedidosPorStatus;
    private List<ProdutoResponse> estoqueBaixo;
    private List<PedidoResponse> ultimosPedidos;

    public ResumoAdminResponse() {
    }

    public long getPedidosHoje() {
        return pedidosHoje;
    }

    public void setPedidosHoje(long pedidosHoje) {
        this.pedidosHoje = pedidosHoje;
    }

    public long getPedidosEmAberto() {
        return pedidosEmAberto;
    }

    public void setPedidosEmAberto(long pedidosEmAberto) {
        this.pedidosEmAberto = pedidosEmAberto;
    }

    public Double getFaturamentoMes() {
        return faturamentoMes;
    }

    public void setFaturamentoMes(Double faturamentoMes) {
        this.faturamentoMes = faturamentoMes;
    }

    public Double getTicketMedioMes() {
        return ticketMedioMes;
    }

    public void setTicketMedioMes(Double ticketMedioMes) {
        this.ticketMedioMes = ticketMedioMes;
    }

    public long getPedidosMes() {
        return pedidosMes;
    }

    public void setPedidosMes(long pedidosMes) {
        this.pedidosMes = pedidosMes;
    }

    public long getClientesAtivos() {
        return clientesAtivos;
    }

    public void setClientesAtivos(long clientesAtivos) {
        this.clientesAtivos = clientesAtivos;
    }

    public long getProdutosAtivos() {
        return produtosAtivos;
    }

    public void setProdutosAtivos(long produtosAtivos) {
        this.produtosAtivos = produtosAtivos;
    }

    public Map<String, Long> getPedidosPorStatus() {
        return pedidosPorStatus;
    }

    public void setPedidosPorStatus(Map<String, Long> pedidosPorStatus) {
        this.pedidosPorStatus = pedidosPorStatus;
    }

    public List<ProdutoResponse> getEstoqueBaixo() {
        return estoqueBaixo;
    }

    public void setEstoqueBaixo(List<ProdutoResponse> estoqueBaixo) {
        this.estoqueBaixo = estoqueBaixo;
    }

    public List<PedidoResponse> getUltimosPedidos() {
        return ultimosPedidos;
    }

    public void setUltimosPedidos(List<PedidoResponse> ultimosPedidos) {
        this.ultimosPedidos = ultimosPedidos;
    }
}
