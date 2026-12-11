package com.umamifoods.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Arrays;
import java.util.Collections;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.umamifoods.api.dto.PedidoRequest;
import com.umamifoods.api.dto.PedidoResponse;
import com.umamifoods.api.exception.RecursoNaoEncontradoException;
import com.umamifoods.api.model.CarrinhoItem;
import com.umamifoods.api.model.FormaPagamento;
import com.umamifoods.api.model.HistoricoStatus;
import com.umamifoods.api.model.ItemPedido;
import com.umamifoods.api.model.Pedido;
import com.umamifoods.api.model.Produto;
import com.umamifoods.api.model.StatusPedido;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.CarrinhoRepository;
import com.umamifoods.api.repository.EnderecoRepository;
import com.umamifoods.api.repository.FormaPagamentoRepository;
import com.umamifoods.api.repository.HistoricoStatusRepository;
import com.umamifoods.api.repository.ItemPedidoRepository;
import com.umamifoods.api.repository.PedidoRepository;
import com.umamifoods.api.repository.ProdutoRepository;
import com.umamifoods.api.repository.StatusPedidoRepository;

class PedidoServiceTest {

    private PedidoRepository pedidos;
    private ItemPedidoRepository itens;
    private ProdutoRepository produtos;
    private EnderecoRepository enderecos;
    private StatusPedidoRepository status;
    private HistoricoStatusRepository historico;
    private CarrinhoRepository carrinho;
    private UsuarioService usuarios;
    private FormaPagamentoRepository formas;
    private PedidoService service;

    private final Usuario cliente = Fabrica.usuario(7);
    private final StatusPedido pendente = Fabrica.status(1, "Pendente");
    private final StatusPedido cancelado = Fabrica.status(6, "Cancelado");

    @BeforeEach
    void preparar() {
        pedidos = mock(PedidoRepository.class);
        itens = mock(ItemPedidoRepository.class);
        produtos = mock(ProdutoRepository.class);
        enderecos = mock(EnderecoRepository.class);
        status = mock(StatusPedidoRepository.class);
        historico = mock(HistoricoStatusRepository.class);
        carrinho = mock(CarrinhoRepository.class);
        usuarios = mock(UsuarioService.class);
        formas = mock(FormaPagamentoRepository.class);
        // Igual ao banco da escola: 1 = PIX, 2 = Cartao
        when(formas.findAllByOrderByIdFormaPagamentoAsc()).thenReturn(
                Arrays.asList(new FormaPagamento(1, "PIX"), new FormaPagamento(2, "Cartao")));
        service = new PedidoService(pedidos, itens, produtos, enderecos, status, historico, carrinho, usuarios,
                new FormaPagamentoService(formas));

        when(usuarios.buscarEntidade(7)).thenReturn(cliente);
        when(enderecos.findById(3)).thenReturn(Optional.of(Fabrica.endereco(3, cliente)));
        when(status.findFirstByNomeIgnoreCase("Pendente")).thenReturn(Optional.of(pendente));
        when(status.findFirstByNomeIgnoreCase("Cancelado")).thenReturn(Optional.of(cancelado));
        when(pedidos.save(any(Pedido.class))).thenAnswer(i -> {
            Pedido p = i.getArgument(0);
            if (p.getIdPedido() == null) {
                p.setIdPedido(100);
            }
            return p;
        });
        when(itens.findByPedido_IdPedido(any())).thenReturn(Collections.emptyList());
        when(historico.findByPedido_IdPedidoOrderByDataAlteracaoAsc(any())).thenReturn(Collections.emptyList());
        when(carrinho.findByIdUsuarioAndIdProduto(any(), any())).thenReturn(Optional.empty());
    }

    private void travar(Produto... lista) {
        when(produtos.travarParaAtualizar(any())).thenReturn(Arrays.asList(lista));
    }

    private static PedidoRequest pedido(String forma, int idProduto, int quantidade) {
        PedidoRequest.Item item = new PedidoRequest.Item();
        item.setIdProduto(idProduto);
        item.setQuantidade(quantidade);
        PedidoRequest r = new PedidoRequest();
        r.setIdUsuario(7);
        r.setIdEndereco(3);
        r.setFormaPagamento(forma);
        r.setItens(Collections.singletonList(item));
        return r;
    }

    @Test
    void criaPedidoComPrecoPromocionalBaixaEstoqueEFreteFixo() {
        Produto arroz = Fabrica.produto(1, 45.90, 39.90, 10);
        travar(arroz);

        PedidoResponse r = service.criar(pedido("PIX", 1, 2));

        assertEquals(79.80, r.getSubtotal());
        assertEquals(89.80, r.getTotal());
        assertEquals(8, arroz.getEstoque());
        assertEquals("Pendente", r.getStatus());
        assertTrue(r.isPodeCancelar());
        verify(historico).save(any(HistoricoStatus.class));
    }

    @Test
    void formaDePagamentoLongaECortadaNoTamanhoDaColuna() {
        travar(Fabrica.produto(1, 10.0, null, 10));
        StringBuilder longa = new StringBuilder("Cartão de crédito ");
        for (int i = 0; i < 10; i++) {
            longa.append("parcelado ");
        }

        PedidoResponse r = service.criar(pedido(longa.toString(), 1, 1));

        assertEquals(60, r.getFormaPagamento().length());
    }

    @Test
    void pedidoGravaOIdDaFormaDePagamentoDoBancoDaEscola() {
        // Sem id_forma_pagamento o MySQL da escola recusava o pedido (era o Internal Server Error).
        Pedido[] gravado = new Pedido[1];
        when(pedidos.save(any(Pedido.class))).thenAnswer(i -> {
            Pedido p = i.getArgument(0);
            p.setIdPedido(100);
            gravado[0] = p;
            return p;
        });
        travar(Fabrica.produto(1, 10.0, null, 10));

        service.criar(pedido("PIX", 1, 1));
        assertEquals(1, gravado[0].getFormaPagamentoCadastrada().getIdFormaPagamento());

        travar(Fabrica.produto(1, 10.0, null, 10));
        PedidoResponse credito = service.criar(pedido("Crédito 3x", 1, 1));
        assertEquals(2, gravado[0].getFormaPagamentoCadastrada().getIdFormaPagamento());
        assertEquals("Crédito 3x", credito.getFormaPagamento());

        travar(Fabrica.produto(1, 10.0, null, 10));
        service.criar(pedido("Débito", 1, 1));
        assertEquals(2, gravado[0].getFormaPagamentoCadastrada().getIdFormaPagamento());
    }

    @Test
    void formaDePagamentoQueOBancoNaoTemERecusadaComMensagem() {
        travar(Fabrica.produto(1, 10.0, null, 10));

        IllegalArgumentException erro =
                assertThrows(IllegalArgumentException.class, () -> service.criar(pedido("Boleto", 1, 1)));
        assertTrue(erro.getMessage().startsWith("Forma de pagamento não aceita"));
        verify(pedidos, never()).save(any(Pedido.class));
    }

    @Test
    void emojiNaObservacaoESaiParaOBancoLatin1() {
        travar(Fabrica.produto(1, 10.0, null, 10));
        PedidoRequest r = pedido("PIX", 1, 1);
        r.setObservacao("Deixar na portaria \uD83D\uDE00 obrigado");

        PedidoResponse resposta = service.criar(r);

        assertEquals("Deixar na portaria  obrigado", resposta.getObservacao());
    }

    @Test
    void itemCompradoSaiDoCarrinho() {
        travar(Fabrica.produto(1, 10.0, null, 10));
        CarrinhoItem noCarrinho = new CarrinhoItem();
        when(carrinho.findByIdUsuarioAndIdProduto(7, 1)).thenReturn(Optional.of(noCarrinho));

        service.criar(pedido("Débito", 1, 1));

        verify(carrinho).delete(noCarrinho);
    }

    @Test
    void estoqueInsuficienteERecusado() {
        travar(Fabrica.produto(1, 10.0, null, 1));

        IllegalArgumentException erro =
                assertThrows(IllegalArgumentException.class, () -> service.criar(pedido("PIX", 1, 5)));
        assertTrue(erro.getMessage().startsWith("Estoque insuficiente"));
    }

    @Test
    void enderecoDeOutroUsuarioERecusado() {
        when(enderecos.findById(3)).thenReturn(Optional.of(Fabrica.endereco(3, Fabrica.usuario(99))));
        travar(Fabrica.produto(1, 10.0, null, 10));

        assertThrows(IllegalArgumentException.class, () -> service.criar(pedido("PIX", 1, 1)));
    }

    @Test
    void pedidoSemFormaDePagamentoERecusado() {
        assertThrows(IllegalArgumentException.class, () -> service.criar(pedido("   ", 1, 1)));
    }

    @Test
    void cancelarDevolveOEstoque() {
        Produto arroz = Fabrica.produto(1, 10.0, null, 5);
        Pedido p = new Pedido();
        p.setIdPedido(50);
        p.setUsuario(cliente);
        p.setStatus(pendente);
        ItemPedido item = new ItemPedido();
        item.setProduto(arroz);
        item.setQuantidade(3);
        when(pedidos.travarPorId(50)).thenReturn(Optional.of(p));
        when(itens.findByPedido_IdPedido(50)).thenReturn(Collections.singletonList(item));

        PedidoResponse r = service.cancelar(50);

        assertEquals("Cancelado", r.getStatus());
        assertEquals(8, arroz.getEstoque());
        assertFalse(r.isPodeCancelar());
    }

    @Test
    void pedidoEnviadoNaoPodeSerCanceladoPeloCliente() {
        Pedido p = new Pedido();
        p.setIdPedido(51);
        p.setUsuario(cliente);
        p.setStatus(Fabrica.status(4, "Enviado"));
        when(pedidos.travarPorId(51)).thenReturn(Optional.of(p));

        assertThrows(IllegalArgumentException.class, () -> service.cancelar(51));
        verify(produtos, never()).save(any());
    }

    @Test
    void pedidoEntregueNaoMudaMaisDeStatus() {
        Pedido p = new Pedido();
        p.setIdPedido(52);
        p.setUsuario(cliente);
        p.setStatus(Fabrica.status(5, "Entregue"));
        when(pedidos.travarPorId(52)).thenReturn(Optional.of(p));
        when(status.findById(2)).thenReturn(Optional.of(Fabrica.status(2, "Confirmado")));

        assertThrows(IllegalArgumentException.class, () -> service.alterarStatus(52, 2, null, null));
    }

    @Test
    void mesmoProdutoDuasVezesViraUmItemSo() {
        Produto arroz = Fabrica.produto(1, 10.0, null, 10);
        travar(arroz);
        PedidoRequest.Item outro = new PedidoRequest.Item();
        outro.setIdProduto(1);
        outro.setQuantidade(2);
        PedidoRequest r = pedido("PIX", 1, 1);
        r.setItens(Arrays.asList(r.getItens().get(0), outro));

        PedidoResponse resposta = service.criar(r);

        assertEquals(30.0, resposta.getSubtotal());
        assertEquals(7, arroz.getEstoque());
        verify(itens).save(any(ItemPedido.class));
    }

    @Test
    void quantidadeAcimaDoLimitePorProdutoERecusada() {
        travar(Fabrica.produto(1, 10.0, null, 500));

        assertThrows(IllegalArgumentException.class,
                () -> service.criar(pedido("PIX", 1, PedidoService.MAXIMO_POR_PRODUTO + 1)));
        verify(pedidos, never()).save(any());
    }

    @Test
    void itensRepetidosQueSomadosPassamDoLimiteSaoRecusados() {
        travar(Fabrica.produto(1, 10.0, null, 500));
        PedidoRequest r = pedido("PIX", 1, 60);
        PedidoRequest.Item outro = new PedidoRequest.Item();
        outro.setIdProduto(1);
        outro.setQuantidade(60);
        r.setItens(Arrays.asList(r.getItens().get(0), outro));

        assertThrows(IllegalArgumentException.class, () -> service.criar(r));
        verify(pedidos, never()).save(any());
    }

    @Test
    void quantidadesEnormesNaoEstouramOIntNemGeramTotalNegativo() {
        Produto arroz = Fabrica.produto(1, 10.0, null, 50);
        travar(arroz);
        PedidoRequest r = pedido("PIX", 1, Integer.MAX_VALUE);
        PedidoRequest.Item outro = new PedidoRequest.Item();
        outro.setIdProduto(1);
        outro.setQuantidade(Integer.MAX_VALUE);
        r.setItens(Arrays.asList(r.getItens().get(0), outro));

        assertThrows(IllegalArgumentException.class, () -> service.criar(r));
        assertEquals(50, arroz.getEstoque());
        verify(pedidos, never()).save(any());
    }

    @Test
    void produtoInexistenteERecusadoAntesDeGravarOPedido() {
        travar();

        assertThrows(RecursoNaoEncontradoException.class, () -> service.criar(pedido("PIX", 99, 1)));
        verify(pedidos, never()).save(any());
    }

    @Test
    void limparHistoricoSoEscondeOsFinalizadosEMantemOsRegistros() {
        Pedido entregue = new Pedido();
        entregue.setIdPedido(60);
        entregue.setUsuario(cliente);
        entregue.setStatus(Fabrica.status(5, "Entregue"));
        Pedido aberto = new Pedido();
        aberto.setIdPedido(61);
        aberto.setUsuario(cliente);
        aberto.setStatus(pendente);
        when(pedidos.findByUsuario_IdUsuarioOrderByDataPedidoDesc(7)).thenReturn(Arrays.asList(entregue, aberto));

        assertEquals(1, service.limparHistorico(7));
        assertTrue(entregue.getOcultoCliente());
        assertFalse(Boolean.TRUE.equals(aberto.getOcultoCliente()));
        verify(pedidos, never()).deleteAll(any());
        assertEquals(0, service.limparHistorico(7));
    }

    @Test
    void pedidosEscondidosNaoAparecemNaListaDoCliente() {
        Pedido escondido = new Pedido();
        escondido.setIdPedido(62);
        escondido.setUsuario(cliente);
        escondido.setStatus(Fabrica.status(5, "Entregue"));
        escondido.setOcultoCliente(true);
        Pedido visivel = new Pedido();
        visivel.setIdPedido(63);
        visivel.setUsuario(cliente);
        visivel.setStatus(pendente);
        visivel.setEnderecoLogradouro("Rua A");
        when(pedidos.findByUsuario_IdUsuarioOrderByDataPedidoDesc(7)).thenReturn(Arrays.asList(escondido, visivel));
        when(itens.findByPedido_IdPedidoIn(any())).thenReturn(Collections.emptyList());
        when(historico.findByPedido_IdPedidoInOrderByDataAlteracaoAsc(any())).thenReturn(Collections.emptyList());

        assertEquals(1, service.listarPorUsuario(7).size());
    }

    @Test
    void normalizarTrocaVazioPorNuloECorta() {
        assertEquals(null, PedidoService.normalizar("   ", 10));
        assertEquals("abc", PedidoService.normalizar("  abc ", 10));
        assertEquals("abcde", PedidoService.normalizar("abcdefgh", 5));
    }
}
