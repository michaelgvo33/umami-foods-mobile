package com.umamifoods.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import com.umamifoods.api.model.CarrinhoItem;
import com.umamifoods.api.repository.CarrinhoRepository;
import com.umamifoods.api.repository.ProdutoRepository;
import com.umamifoods.api.repository.UsuarioRepository;

class CarrinhoServiceTest {

    private CarrinhoRepository carrinho;
    private CarrinhoService service;

    @BeforeEach
    void preparar() {
        carrinho = mock(CarrinhoRepository.class);
        ProdutoRepository produtos = mock(ProdutoRepository.class);
        UsuarioRepository usuarios = mock(UsuarioRepository.class);
        service = new CarrinhoService(carrinho, produtos, usuarios);
        when(usuarios.findById(7)).thenReturn(Optional.of(Fabrica.usuario(7)));
        when(produtos.findById(1)).thenReturn(Optional.of(Fabrica.produto(1, 10.0, null, 500)));
    }

    private static CarrinhoItem item(int quantidade) {
        CarrinhoItem i = new CarrinhoItem();
        i.setIdUsuario(7);
        i.setIdProduto(1);
        i.setQuantidade(quantidade);
        return i;
    }

    @Test
    void carrinhoNaoPassaDoLimitePorProdutoMesmoComEstoque() {
        when(carrinho.findByIdUsuarioAndIdProduto(7, 1)).thenReturn(Optional.of(item(90)));

        assertThrows(IllegalArgumentException.class, () -> service.adicionar(7, 1, 10));
        assertThrows(IllegalArgumentException.class,
                () -> service.atualizarQuantidade(7, 1, PedidoService.MAXIMO_POR_PRODUTO + 1));
        verify(carrinho, never()).save(any());
    }

    @Test
    void dentroDoLimiteAQuantidadeESomada() {
        when(carrinho.findByIdUsuarioAndIdProduto(7, 1)).thenReturn(Optional.of(item(40)));

        service.adicionar(7, 1, 59);

        ArgumentCaptor<CarrinhoItem> salvo = ArgumentCaptor.forClass(CarrinhoItem.class);
        verify(carrinho).save(salvo.capture());
        assertEquals(99, salvo.getValue().getQuantidade());
    }
}
