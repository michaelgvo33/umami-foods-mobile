package com.umamifoods.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.umamifoods.api.dto.ProdutoRequest;
import com.umamifoods.api.dto.ProdutoResponse;
import com.umamifoods.api.exception.RecursoNaoEncontradoException;
import com.umamifoods.api.model.Produto;
import com.umamifoods.api.repository.CategoriaRepository;
import com.umamifoods.api.repository.ProdutoRepository;

class ProdutoServiceTest {

    private ProdutoRepository produtos;
    private ProdutoService service;

    @BeforeEach
    void preparar() {
        produtos = mock(ProdutoRepository.class);
        service = new ProdutoService(produtos, mock(CategoriaRepository.class));
        when(produtos.save(any(Produto.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    void converterCalculaPrecoAtualEDescontoDaPromocao() {
        ProdutoResponse r = ProdutoService.converter(Fabrica.produto(1, 45.90, 39.90, 10));

        assertTrue(r.isEmPromocao());
        assertEquals(39.90, r.getPrecoAtual());
        assertEquals(45.90, r.getPreco());
        assertEquals(13, r.getPercentualDesconto());
    }

    @Test
    void promocionalMaiorQueOPrecoNaoContaComoPromocao() {
        ProdutoResponse r = ProdutoService.converter(Fabrica.produto(1, 10.0, 12.0, 10));

        assertFalse(r.isEmPromocao());
        assertNull(r.getPrecoPromocional());
        assertEquals(10.0, r.getPrecoAtual());
    }

    @Test
    void destaquesIgnoramProdutoSemEstoqueEColocamPromocoesPrimeiro() {
        Produto semPromo = Fabrica.produto(1, 20.0, null, 5);
        semPromo.setDestaque(true);
        Produto esgotado = Fabrica.produto(2, 20.0, 15.0, 0);
        Produto emPromo = Fabrica.produto(3, 20.0, 15.0, 5);
        when(produtos.findByDestaqueTrueAndAtivoTrue()).thenReturn(Arrays.asList(semPromo, esgotado, emPromo));

        List<ProdutoResponse> lista = service.listarDestaques();

        assertEquals(2, lista.size());
        assertEquals(3, lista.get(0).getIdProduto());
    }

    @Test
    void produtoInativoNaoApareceParaOCliente() {
        Produto inativo = Fabrica.produto(1, 20.0, null, 5);
        inativo.setAtivo(null);
        when(produtos.findById(1)).thenReturn(Optional.of(inativo));

        assertThrows(RecursoNaoEncontradoException.class, () -> service.buscar(1));
    }

    @Test
    void adminNaoPodeColocarPromocaoMaiorQueOPreco() {
        when(produtos.findById(1)).thenReturn(Optional.of(Fabrica.produto(1, 20.0, null, 5)));
        ProdutoRequest dados = new ProdutoRequest();
        dados.setPrecoPromocional(25.0);

        assertThrows(IllegalArgumentException.class, () -> service.atualizar(1, dados));
    }

    @Test
    void precoPromocionalZeroTiraDaPromocao() {
        when(produtos.findById(1)).thenReturn(Optional.of(Fabrica.produto(1, 20.0, 15.0, 5)));
        ProdutoRequest dados = new ProdutoRequest();
        dados.setPrecoPromocional(0.0);

        ProdutoResponse r = service.atualizar(1, dados);

        assertFalse(r.isEmPromocao());
        assertEquals(20.0, r.getPrecoAtual());
    }

    @Test
    void imagemPrecisaSerHttps() {
        when(produtos.findById(1)).thenReturn(Optional.of(Fabrica.produto(1, 20.0, null, 5)));
        ProdutoRequest dados = new ProdutoRequest();
        dados.setImagem("javascript:alert(1)");

        assertThrows(IllegalArgumentException.class, () -> service.atualizar(1, dados));
    }

    @Test
    void estoqueNegativoERecusado() {
        when(produtos.findById(1)).thenReturn(Optional.of(Fabrica.produto(1, 20.0, null, 5)));
        ProdutoRequest dados = new ProdutoRequest();
        dados.setEstoque(-1);

        assertThrows(IllegalArgumentException.class, () -> service.atualizar(1, dados));
    }
}
