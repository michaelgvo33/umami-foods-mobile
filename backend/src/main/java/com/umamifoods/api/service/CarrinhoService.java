package com.umamifoods.api.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.dto.CarrinhoItemResponse;
import com.umamifoods.api.dto.CarrinhoResponse;
import com.umamifoods.api.exception.RecursoNaoEncontradoException;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.CarrinhoItem;
import com.umamifoods.api.model.Produto;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.CarrinhoRepository;
import com.umamifoods.api.repository.ProdutoRepository;
import com.umamifoods.api.repository.UsuarioRepository;

@Service
public class CarrinhoService {

    private final CarrinhoRepository carrinhoRepository;
    private final ProdutoRepository produtoRepository;
    private final UsuarioRepository usuarioRepository;

    public CarrinhoService(
            CarrinhoRepository carrinhoRepository,
            ProdutoRepository produtoRepository,
            UsuarioRepository usuarioRepository) {

        this.carrinhoRepository = carrinhoRepository;
        this.produtoRepository = produtoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    // Consulta o carrinho de um usuário. Produtos que saíram de linha são retirados do carrinho
    // (antes, um único produto inativo derrubava o carrinho inteiro com 404).
    @Transactional
    public CarrinhoResponse listar(Integer idUsuario) {
        validarUsuario(idUsuario);

        List<CarrinhoItemResponse> respostas = new ArrayList<>();
        for (CarrinhoItem item : carrinhoRepository.findByIdUsuario(idUsuario)) {
            Produto produto = produtoRepository.findById(item.getIdProduto())
                    .filter(Produto::isDisponivel)
                    .orElse(null);
            if (produto == null) {
                carrinhoRepository.delete(item);
                continue;
            }
            respostas.add(converter(produto, item.getQuantidade()));
        }
        return new CarrinhoResponse(idUsuario, respostas);
    }

    static CarrinhoItemResponse converter(Produto produto, Integer quantidade) {
        CarrinhoItemResponse r = new CarrinhoItemResponse(
                produto.getIdProduto(), produto.getNome(), produto.getPrecoAtual(), quantidade);
        r.setPrecoOriginal(BigDecimal.valueOf(produto.getPreco()).setScale(2, RoundingMode.HALF_UP));
        r.setEmPromocao(produto.isEmPromocao());
        r.setImagem(produto.getImagem());
        r.setUnidade(produto.getUnidade());
        r.setEstoque(produto.getEstoque());
        if (produto.getCategoria() != null) {
            r.setIdCategoria(produto.getCategoria().getIdCategoria());
            r.setNomeCategoria(produto.getCategoria().getNome());
        }
        return r;
    }

    @Transactional
    public void adicionar(
            Integer idUsuario,
            Integer idProduto,
            Integer quantidade) {

        validarUsuario(idUsuario);

        if (quantidade == null || quantidade <= 0) {
            throw new RegraNegocioException(
                    "A quantidade deve ser maior que zero.");
        }

        Produto produto = produtoRepository.findById(idProduto)
                .filter(Produto::isDisponivel)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Produto não encontrado ou inativo."));

        if (quantidade > estoqueDe(produto)) {
            throw new RegraNegocioException(
                    "Quantidade solicitada maior que o estoque disponível.");
        }

        CarrinhoItem item = carrinhoRepository
                .findByIdUsuarioAndIdProduto(idUsuario, idProduto)
                .orElse(null);

        int novaQuantidade = quantidade;

        if (item != null) {
            novaQuantidade += item.getQuantidade();
        } else {
            item = new CarrinhoItem();
            item.setIdUsuario(idUsuario);
            item.setIdProduto(idProduto);
        }

        if (novaQuantidade > estoqueDe(produto)) {
            throw new RegraNegocioException(
                    "Quantidade total no carrinho maior que o estoque disponível.");
        }
        validarLimite(novaQuantidade);

        item.setQuantidade(novaQuantidade);
        carrinhoRepository.save(item);
    }

    private void validarUsuario(Integer idUsuario) {
        com.umamifoods.api.seguranca.UsuarioLogado.exigirDonoOuAdmin(idUsuario);

        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Usuário não encontrado."));

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            throw new RegraNegocioException(
                    "O usuário está inativo.");
        }
    }
    @Transactional
    public void atualizarQuantidade(
            Integer idUsuario,
            Integer idProduto,
            Integer quantidade) {

        validarUsuario(idUsuario);

        if (quantidade == null || quantidade <= 0) {
            throw new RegraNegocioException(
                    "A quantidade deve ser maior que zero.");
        }

        CarrinhoItem item = carrinhoRepository
                .findByIdUsuarioAndIdProduto(idUsuario, idProduto)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Produto não encontrado no carrinho."));

        Produto produto = produtoRepository.findById(idProduto)
                .filter(Produto::isDisponivel)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Produto não encontrado ou inativo."));

        if (quantidade > estoqueDe(produto)) {
            throw new RegraNegocioException(
                    "Quantidade solicitada maior que o estoque disponível.");
        }
        validarLimite(quantidade);

        item.setQuantidade(quantidade);
        carrinhoRepository.save(item);
    }

    @Transactional
    public void remover(Integer idUsuario, Integer idProduto) {

        validarUsuario(idUsuario);

        CarrinhoItem item = carrinhoRepository
                .findByIdUsuarioAndIdProduto(idUsuario, idProduto)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Produto não encontrado no carrinho."));

        carrinhoRepository.delete(item);
    }

    @Transactional
    public void limpar(Integer idUsuario) {

        validarUsuario(idUsuario);

        carrinhoRepository.deleteByIdUsuario(idUsuario);
    }

    private static void validarLimite(int quantidade) {
        if (quantidade > PedidoService.MAXIMO_POR_PRODUTO) {
            throw new RegraNegocioException(
                    "No máximo " + PedidoService.MAXIMO_POR_PRODUTO + " unidades de cada produto no carrinho.");
        }
    }

    private static int estoqueDe(Produto produto) {
        return produto.getEstoque() == null ? 0 : produto.getEstoque();
    }
}
