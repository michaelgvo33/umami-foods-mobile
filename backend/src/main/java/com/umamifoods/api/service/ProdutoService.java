package com.umamifoods.api.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.dto.ProdutoRequest;
import com.umamifoods.api.dto.ProdutoResponse;
import com.umamifoods.api.exception.RecursoNaoEncontradoException;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.Categoria;
import com.umamifoods.api.model.Produto;
import com.umamifoods.api.repository.CategoriaRepository;
import com.umamifoods.api.repository.ProdutoRepository;

@Service
public class ProdutoService {

    private final ProdutoRepository produtoRepository;
    private final CategoriaRepository categoriaRepository;

    public ProdutoService(ProdutoRepository produtoRepository, CategoriaRepository categoriaRepository) {
        this.produtoRepository = produtoRepository;
        this.categoriaRepository = categoriaRepository;
    }

    public List<ProdutoResponse> listar(Integer idCategoria, String busca) {
        List<Produto> produtos;
        if (busca != null && !busca.trim().isEmpty()) {
            produtos = produtoRepository.findByAtivoTrueAndNomeContainingIgnoreCase(busca.trim());
        } else if (idCategoria == null) {
            produtos = produtoRepository.findByAtivoTrue();
        } else {
            produtos = produtoRepository.findByCategoria_IdCategoriaAndAtivoTrue(idCategoria);
        }

        List<ProdutoResponse> lista = new ArrayList<>();
        for (Produto p : produtos) {
            if (idCategoria == null || pertence(p, idCategoria)) {
                lista.add(converter(p));
            }
        }
        return lista;
    }

    public List<ProdutoResponse> listar(Integer idCategoria) {
        return listar(idCategoria, null);
    }

    public List<ProdutoResponse> listarDestaques() {
        List<ProdutoResponse> lista = new ArrayList<>();
        for (Produto p : produtoRepository.findByDestaqueTrueAndAtivoTrue()) {
            if (p.getEstoque() != null && p.getEstoque() > 0) {
                lista.add(converter(p));
            }
        }
        lista.sort((a, b) -> Boolean.compare(b.isEmPromocao(), a.isEmPromocao()));
        return lista;
    }

    public ProdutoResponse buscar(Integer id) {
        Produto produto = produtoRepository.findById(id)
                .filter(Produto::isDisponivel)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado."));
        return converter(produto);
    }

    public List<ProdutoResponse> listarTodos() {
        List<ProdutoResponse> lista = new ArrayList<>();
        for (Produto p : produtoRepository.findAllByOrderByNomeAsc()) {
            lista.add(converter(p));
        }
        return lista;
    }

    @Transactional
    public ProdutoResponse criar(ProdutoRequest dados) {
        Produto produto = new Produto();
        produto.setDataCadastro(LocalDateTime.now());
        produto.setAtivo(true);
        produto.setDestaque(false);
        preencher(produto, dados, true);
        return converter(produtoRepository.save(produto));
    }

    @Transactional
    public ProdutoResponse atualizar(Integer id, ProdutoRequest dados) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Produto não encontrado."));
        preencher(produto, dados, false);
        return converter(produtoRepository.save(produto));
    }

    // Na criação todos os campos principais são obrigatórios; na edição, campo nulo = não mexe.
    private void preencher(Produto produto, ProdutoRequest dados, boolean criacao) {
        if (dados == null) {
            throw new RegraNegocioException("Envie os dados do produto.");
        }
        if (criacao || dados.getNome() != null) {
            String nome = dados.getNome() == null ? "" : dados.getNome().trim();
            if (nome.isEmpty() || nome.length() > 120) {
                throw new RegraNegocioException("O nome é obrigatório (até 120 caracteres).");
            }
            produto.setNome(nome);
        }
        if (criacao || dados.getIdCategoria() != null) {
            if (dados.getIdCategoria() == null) {
                throw new RegraNegocioException("A categoria é obrigatória.");
            }
            Categoria categoria = categoriaRepository.findById(dados.getIdCategoria())
                    .orElseThrow(() -> new RegraNegocioException("Categoria não encontrada."));
            produto.setCategoria(categoria);
        }
        if (criacao || dados.getPreco() != null) {
            if (dados.getPreco() == null || dados.getPreco() <= 0) {
                throw new RegraNegocioException("O preço deve ser maior que zero.");
            }
            produto.setPreco(arredondar(dados.getPreco()));
        }
        if (dados.getPrecoPromocional() != null) {
            double promocional = dados.getPrecoPromocional();
            if (promocional <= 0) {
                produto.setPrecoPromocional(null);
            } else if (promocional >= produto.getPreco()) {
                throw new RegraNegocioException("O preço promocional precisa ser menor que o preço normal.");
            } else {
                produto.setPrecoPromocional(arredondar(promocional));
            }
        }
        if (criacao || dados.getEstoque() != null) {
            if (dados.getEstoque() == null || dados.getEstoque() < 0) {
                throw new RegraNegocioException("O estoque não pode ser negativo.");
            }
            produto.setEstoque(dados.getEstoque());
        }
        if (dados.getDescricao() != null) {
            produto.setDescricao(limitar(dados.getDescricao().trim(), 500));
        }
        if (dados.getUnidade() != null && !dados.getUnidade().trim().isEmpty()) {
            produto.setUnidade(limitar(dados.getUnidade().trim(), 20));
        } else if (criacao) {
            produto.setUnidade("UN"); // no banco da escola a unidade é obrigatória
        }
        if (dados.getImagem() != null) {
            String imagem = dados.getImagem().trim();
            if (!imagem.isEmpty() && !imagem.matches("^https://[^\\s\"'<>]{5,490}$")) {
                throw new RegraNegocioException("A imagem precisa ser um endereço https:// válido.");
            }
            produto.setImagem(imagem.isEmpty() ? null : imagem);
        }
        if (dados.getDestaque() != null) {
            produto.setDestaque(dados.getDestaque());
        }
        if (dados.getAtivo() != null) {
            produto.setAtivo(dados.getAtivo());
        }
    }

    public static ProdutoResponse converter(Produto p) {
        ProdutoResponse r = new ProdutoResponse();
        r.setIdProduto(p.getIdProduto());
        r.setNome(p.getNome());
        r.setDescricao(p.getDescricao());
        r.setPreco(p.getPreco());
        r.setEmPromocao(p.isEmPromocao());
        r.setPrecoPromocional(p.isEmPromocao() ? p.getPrecoPromocional() : null);
        r.setPrecoAtual(p.getPrecoAtual());
        r.setPercentualDesconto(p.isEmPromocao()
                ? (int) Math.round((1 - p.getPrecoPromocional() / p.getPreco()) * 100)
                : 0);
        r.setDestaque(Boolean.TRUE.equals(p.getDestaque()));
        r.setImagem(p.getImagem());
        r.setEstoque(p.getEstoque());
        r.setUnidade(p.getUnidade());
        r.setAtivo(p.isDisponivel());
        if (p.getCategoria() != null) {
            r.setIdCategoria(p.getCategoria().getIdCategoria());
            r.setNomeCategoria(p.getCategoria().getNome());
        }
        return r;
    }

    private static boolean pertence(Produto p, Integer idCategoria) {
        return p.getCategoria() != null && idCategoria.equals(p.getCategoria().getIdCategoria());
    }

    private static String limitar(String texto, int maximo) {
        return texto.length() > maximo ? texto.substring(0, maximo) : texto;
    }

    private static double arredondar(double valor) {
        return Math.round(valor * 100.0) / 100.0;
    }
}
