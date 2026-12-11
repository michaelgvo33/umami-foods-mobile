package com.umamifoods.api.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.dto.PedidoRequest;
import com.umamifoods.api.dto.PedidoResponse;
import com.umamifoods.api.exception.RecursoNaoEncontradoException;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.Endereco;
import com.umamifoods.api.model.FormaPagamento;
import com.umamifoods.api.model.HistoricoStatus;
import com.umamifoods.api.model.ItemPedido;
import com.umamifoods.api.model.Pedido;
import com.umamifoods.api.model.Produto;
import com.umamifoods.api.model.StatusPedido;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.CarrinhoRepository;
import com.umamifoods.api.repository.EnderecoRepository;
import com.umamifoods.api.repository.HistoricoStatusRepository;
import com.umamifoods.api.repository.ItemPedidoRepository;
import com.umamifoods.api.repository.PedidoRepository;
import com.umamifoods.api.repository.ProdutoRepository;
import com.umamifoods.api.repository.StatusPedidoRepository;
import com.umamifoods.api.seguranca.UsuarioLogado;

@Service
public class PedidoService {

    // Frete fixo para simplificar o trabalho
    private static final double FRETE = 10.0;
    private static final int LIMITE_FORMA_PAGAMENTO = 60;
    private static final int LIMITE_OBSERVACAO = 500;
    private static final int MAXIMO_ITENS = 50;
    // Limite por produto: sem ele, somar quantidades enormes estourava o int e virava pedido com total
    // negativo (o MySQL 5.7 da escola não aplica o CHECK quantidade > 0). Mesmo valor no app e no carrinho.
    public static final int MAXIMO_POR_PRODUTO = 99;

    static final List<String> CANCELAVEIS = Arrays.asList("pendente", "confirmado");
    static final List<String> FINALIZADOS = Arrays.asList("entregue", "cancelado");

    private final PedidoRepository pedidoRepository;
    private final ItemPedidoRepository itemPedidoRepository;
    private final ProdutoRepository produtoRepository;
    private final EnderecoRepository enderecoRepository;
    private final StatusPedidoRepository statusPedidoRepository;
    private final HistoricoStatusRepository historicoRepository;
    private final CarrinhoRepository carrinhoRepository;
    private final UsuarioService usuarioService;
    private final FormaPagamentoService formaPagamentoService;

    public PedidoService(PedidoRepository pedidoRepository,
            ItemPedidoRepository itemPedidoRepository,
            ProdutoRepository produtoRepository,
            EnderecoRepository enderecoRepository,
            StatusPedidoRepository statusPedidoRepository,
            HistoricoStatusRepository historicoRepository,
            CarrinhoRepository carrinhoRepository,
            UsuarioService usuarioService,
            FormaPagamentoService formaPagamentoService) {
        this.pedidoRepository = pedidoRepository;
        this.itemPedidoRepository = itemPedidoRepository;
        this.produtoRepository = produtoRepository;
        this.enderecoRepository = enderecoRepository;
        this.statusPedidoRepository = statusPedidoRepository;
        this.historicoRepository = historicoRepository;
        this.carrinhoRepository = carrinhoRepository;
        this.usuarioService = usuarioService;
        this.formaPagamentoService = formaPagamentoService;
    }

    @Transactional
    public PedidoResponse criar(PedidoRequest dados) {
        if (dados == null) {
            throw new RegraNegocioException("Envie os dados do pedido.");
        }
        UsuarioLogado.exigirDonoOuAdmin(dados.getIdUsuario());
        Usuario usuario = usuarioService.buscarEntidade(dados.getIdUsuario());

        if (dados.getItens() == null || dados.getItens().isEmpty()) {
            throw new RegraNegocioException("O pedido precisa ter pelo menos um item.");
        }
        if (dados.getItens().size() > MAXIMO_ITENS) {
            throw new RegraNegocioException("O pedido pode ter no máximo " + MAXIMO_ITENS + " itens.");
        }
        String formaPagamento = normalizar(dados.getFormaPagamento(), LIMITE_FORMA_PAGAMENTO);
        if (formaPagamento == null) {
            throw new RegraNegocioException("A forma de pagamento é obrigatória.");
        }
        FormaPagamento formaCadastrada = formaPagamentoService.resolver(formaPagamento);
        if (dados.getIdEndereco() == null) {
            throw new RegraNegocioException("O idEndereco é obrigatório.");
        }

        Endereco endereco = enderecoRepository.findById(dados.getIdEndereco())
                .orElseThrow(() -> new RecursoNaoEncontradoException("Endereço não encontrado."));

        if (!endereco.getUsuario().getIdUsuario().equals(usuario.getIdUsuario())) {
            throw new RegraNegocioException("Este endereço não pertence ao usuário.");
        }

        Map<Integer, Integer> quantidades = new LinkedHashMap<>();
        for (PedidoRequest.Item itemDto : dados.getItens()) {
            if (itemDto == null || itemDto.getIdProduto() == null || itemDto.getQuantidade() == null
                    || itemDto.getQuantidade() <= 0 || itemDto.getQuantidade() > MAXIMO_POR_PRODUTO) {
                throw new RegraNegocioException(
                        "Cada item precisa de idProduto e quantidade de 1 a " + MAXIMO_POR_PRODUTO + ".");
            }
            quantidades.merge(itemDto.getIdProduto(), itemDto.getQuantidade(), Integer::sum);
        }
        // Conferido de novo depois de juntar os itens repetidos do mesmo produto.
        for (Integer quantidade : quantidades.values()) {
            if (quantidade > MAXIMO_POR_PRODUTO) {
                throw new RegraNegocioException(
                        "No máximo " + MAXIMO_POR_PRODUTO + " unidades de cada produto por pedido.");
            }
        }

        // Trava os produtos ANTES de gravar qualquer coisa: compras simultâneas esperam a vez
        // (antes davam "Deadlock found" = erro 500, e podiam vender acima do estoque).
        Map<Integer, Produto> produtos = new LinkedHashMap<>();
        for (Produto p : produtoRepository.travarParaAtualizar(new ArrayList<>(quantidades.keySet()))) {
            produtos.put(p.getIdProduto(), p);
        }
        for (Map.Entry<Integer, Integer> item : quantidades.entrySet()) {
            Produto produto = produtos.get(item.getKey());
            if (produto == null) {
                throw new RecursoNaoEncontradoException("Produto não encontrado: " + item.getKey());
            }
            if (!produto.isDisponivel() || produto.getPreco() == null) {
                throw new RegraNegocioException("Produto indisponível: " + produto.getNome());
            }
            if (produto.getEstoque() == null || produto.getEstoque() < item.getValue()) {
                throw new RegraNegocioException("Estoque insuficiente para: " + produto.getNome());
            }
        }

        StatusPedido statusInicial = statusInicial();

        // Pedido é salvo primeiro para ganhar um id; os valores são ajustados depois
        Pedido pedido = new Pedido();
        pedido.setUsuario(usuario);
        pedido.setEndereco(endereco);
        pedido.setStatus(statusInicial);
        pedido.setDataPedido(LocalDateTime.now());
        pedido.setFormaPagamento(formaPagamento);
        pedido.setFormaPagamentoCadastrada(formaCadastrada);
        pedido.setObservacao(normalizar(semEmoji(dados.getObservacao()), LIMITE_OBSERVACAO));
        pedido.setSubtotal(0.0);
        pedido.setFrete(FRETE);
        pedido.setTotal(FRETE);

        // Cópia do endereço no pedido (se o usuário mudar o endereço depois, o pedido não muda)
        pedido.setEnderecoCep(endereco.getCep());
        pedido.setEnderecoLogradouro(endereco.getLogradouro());
        pedido.setEnderecoNumero(endereco.getNumero());
        pedido.setEnderecoComplemento(endereco.getComplemento());
        pedido.setEnderecoBairro(endereco.getBairro());
        pedido.setEnderecoCidade(endereco.getCidade());
        pedido.setEnderecoEstado(endereco.getEstado());

        pedido = pedidoRepository.save(pedido);

        double subtotal = 0;
        for (Map.Entry<Integer, Integer> entrada : quantidades.entrySet()) {
            Produto produto = produtos.get(entrada.getKey());
            int quantidade = entrada.getValue();

            produto.setEstoque(produto.getEstoque() - quantidade);
            produtoRepository.save(produto);

            double precoUnitario = produto.getPrecoAtual();
            double itemSubtotal = arredondar(precoUnitario * quantidade);

            ItemPedido item = new ItemPedido();
            item.setPedido(pedido);
            item.setProduto(produto);
            item.setQuantidade(quantidade);
            item.setPrecoUnitario(precoUnitario);
            item.setSubtotal(itemSubtotal);
            itemPedidoRepository.save(item);

            subtotal += itemSubtotal;

            carrinhoRepository.findByIdUsuarioAndIdProduto(usuario.getIdUsuario(), produto.getIdProduto())
                    .ifPresent(carrinhoRepository::delete);
        }

        subtotal = arredondar(subtotal);
        pedido.setSubtotal(subtotal);
        pedido.setTotal(arredondar(subtotal + FRETE));
        pedido = pedidoRepository.save(pedido);

        registrarHistorico(pedido, statusInicial, "Pedido criado");
        return converter(pedido);
    }

    public List<PedidoResponse> listarPorUsuario(Integer idUsuario) {
        usuarioService.buscarEntidade(idUsuario);

        List<Pedido> visiveis = new ArrayList<>();
        for (Pedido pedido : pedidoRepository.findByUsuario_IdUsuarioOrderByDataPedidoDesc(idUsuario)) {
            if (!Boolean.TRUE.equals(pedido.getOcultoCliente())) {
                visiveis.add(pedido);
            }
        }
        return converterLista(visiveis);
    }

    @Transactional
    public int limparHistorico(Integer idUsuario) {
        UsuarioLogado.exigirDonoOuAdmin(idUsuario);
        usuarioService.buscarEntidade(idUsuario);

                List<Pedido> finalizados = new ArrayList<>();
        for (Pedido pedido : pedidoRepository.findByUsuario_IdUsuarioOrderByDataPedidoDesc(idUsuario)) {
            if (FINALIZADOS.contains(nomeDoStatus(pedido)) && !Boolean.TRUE.equals(pedido.getOcultoCliente())) {
                finalizados.add(pedido);
            }
        }
        if (finalizados.isEmpty()) {
            return 0;
        }
        // Só esconde do cliente: apagar tiraria o pedido do faturamento e do ticket médio do administrador.
        for (Pedido pedido : finalizados) {
            pedido.setOcultoCliente(true);
        }
        pedidoRepository.saveAll(finalizados);
        return finalizados.size();
    }

    public PedidoResponse buscar(Integer idPedido) {
        Pedido pedido = buscarEntidade(idPedido);
        UsuarioLogado.exigirDonoOuAdmin(pedido.getUsuario().getIdUsuario());
        return converter(pedido);
    }

    @Transactional
    public PedidoResponse cancelar(Integer idPedido) {
        Pedido pedido = buscarEntidadeTravada(idPedido);
        UsuarioLogado.exigirDonoOuAdmin(pedido.getUsuario().getIdUsuario());

        if (!CANCELAVEIS.contains(nomeDoStatus(pedido))) {
            throw new RegraNegocioException(
                    "Este pedido já está \"" + pedido.getStatus().getNome() + "\" e não pode mais ser cancelado.");
        }
        StatusPedido cancelado = statusPedidoRepository.findFirstByNomeIgnoreCase("Cancelado")
                .orElseThrow(() -> new RegraNegocioException(
                        "O status \"Cancelado\" não está cadastrado na tabela status_pedido."));
        devolverEstoque(pedido);
        pedido.setStatus(cancelado);
        pedido = pedidoRepository.save(pedido);
        registrarHistorico(pedido, cancelado, "Cancelado pelo cliente");
        return converter(pedido);
    }

    public List<PedidoResponse> ultimosCinco() {
        return converterLista(pedidoRepository.findTop5ByOrderByDataPedidoDesc());
    }


    public List<PedidoResponse> listarTodos(String status) {
        List<Pedido> pedidos = status == null || status.trim().isEmpty()
                ? pedidoRepository.findAllByOrderByDataPedidoDesc()
                : pedidoRepository.findByStatus_NomeIgnoreCaseOrderByDataPedidoDesc(status.trim());
        return converterLista(pedidos);
    }

    @Transactional
    public PedidoResponse alterarStatus(Integer idPedido, Integer idStatus, String nomeStatus, String observacao) {
        Pedido pedido = buscarEntidadeTravada(idPedido);

        StatusPedido novo;
        if (idStatus != null) {
            novo = statusPedidoRepository.findById(idStatus)
                    .orElseThrow(() -> new RegraNegocioException("Status não encontrado."));
        } else if (nomeStatus != null && !nomeStatus.trim().isEmpty()) {
            novo = statusPedidoRepository.findFirstByNomeIgnoreCase(nomeStatus.trim())
                    .orElseThrow(() -> new RegraNegocioException("Status não encontrado: " + nomeStatus));
        } else {
            throw new RegraNegocioException("Informe o novo status (idStatus ou status).");
        }

        if (FINALIZADOS.contains(nomeDoStatus(pedido))) {
            throw new RegraNegocioException(
                    "Pedido " + pedido.getStatus().getNome().toLowerCase() + " não muda mais de status.");
        }
        if (novo.getIdStatus().equals(pedido.getStatus().getIdStatus())) {
            return converter(pedido);
        }
        if ("cancelado".equalsIgnoreCase(novo.getNome())) {
            devolverEstoque(pedido);
        }

        pedido.setStatus(novo);
        pedido = pedidoRepository.save(pedido);
        registrarHistorico(pedido, novo, normalizar(observacao, 255));
        return converter(pedido);
    }

    Pedido buscarEntidade(Integer idPedido) {
        if (idPedido == null) {
            throw new RegraNegocioException("O idPedido é obrigatório.");
        }
        return pedidoRepository.findById(idPedido)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado."));
    }

    // Igual a buscarEntidade, mas trava a linha até o fim da transação (cancelar/mudar status sem corrida).
    Pedido buscarEntidadeTravada(Integer idPedido) {
        if (idPedido == null) {
            throw new RegraNegocioException("O idPedido é obrigatório.");
        }
        return pedidoRepository.travarPorId(idPedido)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Pedido não encontrado."));
    }

    private StatusPedido statusInicial() {
        return statusPedidoRepository.findFirstByNomeIgnoreCase("Pendente")
                .or(() -> statusPedidoRepository.findFirstByOrderByIdStatusAsc())
                .orElseThrow(() -> new RegraNegocioException(
                        "Nenhum status de pedido cadastrado no banco (tabela status_pedido)."));
    }

    private void devolverEstoque(Pedido pedido) {
                List<ItemPedido> doPedido = itemPedidoRepository.findByPedido_IdPedido(pedido.getIdPedido());
        // Trava os produtos (mesma ordem da compra): devolver e vender ao mesmo tempo não perde unidades
        List<Integer> idsProdutos = new ArrayList<>();
        for (ItemPedido item : doPedido) {
            idsProdutos.add(item.getProduto().getIdProduto());
        }
        Map<Integer, Produto> travados = new HashMap<>();
        if (!idsProdutos.isEmpty()) {
            for (Produto p : produtoRepository.travarParaAtualizar(idsProdutos)) {
                travados.put(p.getIdProduto(), p);
            }
        }
        for (ItemPedido item : doPedido) {
            Produto produto = travados.getOrDefault(item.getProduto().getIdProduto(), item.getProduto());
            int atual = produto.getEstoque() == null ? 0 : produto.getEstoque();
            produto.setEstoque(atual + item.getQuantidade());
            produtoRepository.save(produto);
        }
    }

    private void registrarHistorico(Pedido pedido, StatusPedido status, String observacao) {
        HistoricoStatus historico = new HistoricoStatus();
        historico.setPedido(pedido);
        historico.setStatus(status);
        historico.setDataAlteracao(LocalDateTime.now());
        historico.setObservacao(observacao);
        historicoRepository.save(historico);
    }

    // Lista de pedidos com 3 consultas no total (pedidos, itens, histórico), e não 2 por pedido.
    List<PedidoResponse> converterLista(List<Pedido> pedidos) {
        List<PedidoResponse> lista = new ArrayList<>();
        if (pedidos.isEmpty()) {
            return lista;
        }
        List<Integer> ids = new ArrayList<>();
        for (Pedido p : pedidos) {
            ids.add(p.getIdPedido());
        }
        Map<Integer, List<ItemPedido>> itens = new HashMap<>();
        for (ItemPedido i : itemPedidoRepository.findByPedido_IdPedidoIn(ids)) {
            itens.computeIfAbsent(i.getPedido().getIdPedido(), k -> new ArrayList<>()).add(i);
        }
        Map<Integer, List<HistoricoStatus>> historicos = new HashMap<>();
        for (HistoricoStatus h : historicoRepository.findByPedido_IdPedidoInOrderByDataAlteracaoAsc(ids)) {
            historicos.computeIfAbsent(h.getPedido().getIdPedido(), k -> new ArrayList<>()).add(h);
        }
        for (Pedido p : pedidos) {
            lista.add(converter(p,
                    itens.getOrDefault(p.getIdPedido(), Collections.emptyList()),
                    historicos.getOrDefault(p.getIdPedido(), Collections.emptyList())));
        }
        return lista;
    }

    PedidoResponse converter(Pedido p) {
        return converter(p,
                itemPedidoRepository.findByPedido_IdPedido(p.getIdPedido()),
                historicoRepository.findByPedido_IdPedidoOrderByDataAlteracaoAsc(p.getIdPedido()));
    }

    private PedidoResponse converter(Pedido p, List<ItemPedido> itensDoPedido, List<HistoricoStatus> historicoDoPedido) {
        PedidoResponse r = new PedidoResponse();
        r.setIdPedido(p.getIdPedido());
        r.setDataPedido(p.getDataPedido());
        r.setIdStatus(p.getStatus().getIdStatus());
        r.setStatus(p.getStatus().getNome());
        r.setPodeCancelar(CANCELAVEIS.contains(nomeDoStatus(p)));
        r.setSubtotal(p.getSubtotal());
        r.setFrete(p.getFrete());
        r.setTotal(p.getTotal());
        // Pedido feito fora do app (só com id_forma_pagamento) mostra o nome cadastrado.
        r.setFormaPagamento(p.getFormaPagamento() != null || p.getFormaPagamentoCadastrada() == null
                ? p.getFormaPagamento()
                : p.getFormaPagamentoCadastrada().getNome());
        r.setObservacao(p.getObservacao());
        r.setEndereco(p.getEnderecoLogradouro() + ", " + p.getEnderecoNumero()
                + " - " + p.getEnderecoBairro() + ", " + p.getEnderecoCidade()
                + "/" + p.getEnderecoEstado() + " - CEP " + p.getEnderecoCep());
        if (p.getUsuario() != null) {
            r.setIdUsuario(p.getUsuario().getIdUsuario());
            r.setNomeCliente(p.getUsuario().getNome());
            r.setEmailCliente(p.getUsuario().getEmail());
        }

        List<PedidoResponse.Item> itens = new ArrayList<>();
        for (ItemPedido i : itensDoPedido) {
            PedidoResponse.Item item = new PedidoResponse.Item();
            item.setIdProduto(i.getProduto().getIdProduto());
            item.setNomeProduto(i.getProduto().getNome());
            item.setImagem(i.getProduto().getImagem());
            item.setQuantidade(i.getQuantidade());
            item.setPrecoUnitario(i.getPrecoUnitario());
            item.setSubtotal(i.getSubtotal());
            itens.add(item);
        }
        r.setItens(itens);

        List<String> historico = new ArrayList<>();
        List<PedidoResponse.Etapa> linhaDoTempo = new ArrayList<>();
        for (HistoricoStatus h : historicoDoPedido) {
            historico.add(h.getDataAlteracao() + " - " + h.getStatus().getNome());
            PedidoResponse.Etapa etapa = new PedidoResponse.Etapa();
            etapa.setStatus(h.getStatus().getNome());
            etapa.setData(h.getDataAlteracao());
            etapa.setObservacao(h.getObservacao());
            linhaDoTempo.add(etapa);
        }
        r.setHistorico(historico);
        r.setLinhaDoTempo(linhaDoTempo);
        return r;
    }

    private static String nomeDoStatus(Pedido p) {
        return p.getStatus() == null || p.getStatus().getNome() == null
                ? ""
                : p.getStatus().getNome().trim().toLowerCase();
    }

    // Tira espaços, troca vazio por null e corta no tamanho da coluna (evita erro de "Data too long").
    static String normalizar(String texto, int limite) {
        if (texto == null || texto.trim().isEmpty()) {
            return null;
        }
        String limpo = texto.trim();
        return limpo.length() > limite ? limpo.substring(0, limite) : limpo;
    }

    // Tira emojis: o banco da escola usa latin1 e recusa esses caracteres ("Incorrect string value").
    public static String semEmoji(String texto) {
        if (texto == null) {
            return null;
        }
        StringBuilder limpo = new StringBuilder();
        texto.codePoints()
                .filter(c -> !Character.isSupplementaryCodePoint(c))
                .forEach(limpo::appendCodePoint);
        return limpo.toString();
    }

    // Evita números como 10.299999 nos valores em dinheiro
    private double arredondar(double valor) {
        return Math.round(valor * 100.0) / 100.0;
    }
}
