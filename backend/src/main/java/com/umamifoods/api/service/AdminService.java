package com.umamifoods.api.service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.umamifoods.api.dto.ClienteResponse;
import com.umamifoods.api.dto.ContatoResponse;
import com.umamifoods.api.dto.PedidoResponse;
import com.umamifoods.api.dto.ProdutoResponse;
import com.umamifoods.api.dto.ResumoAdminResponse;
import com.umamifoods.api.dto.StatusResponse;
import com.umamifoods.api.model.Contato;
import com.umamifoods.api.model.Pedido;
import com.umamifoods.api.model.Produto;
import com.umamifoods.api.model.StatusPedido;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.ContatoRepository;
import com.umamifoods.api.repository.PedidoRepository;
import com.umamifoods.api.repository.ProdutoRepository;
import com.umamifoods.api.repository.StatusPedidoRepository;
import com.umamifoods.api.repository.UsuarioRepository;

@Service
public class AdminService {

    static final int LIMITE_ESTOQUE_BAIXO = 10;

    private final PedidoRepository pedidoRepository;
    private final ProdutoRepository produtoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ContatoRepository contatoRepository;
    private final StatusPedidoRepository statusPedidoRepository;
    private final PedidoService pedidoService;

    public AdminService(PedidoRepository pedidoRepository, ProdutoRepository produtoRepository,
            UsuarioRepository usuarioRepository, ContatoRepository contatoRepository,
            StatusPedidoRepository statusPedidoRepository, PedidoService pedidoService) {
        this.pedidoRepository = pedidoRepository;
        this.produtoRepository = produtoRepository;
        this.usuarioRepository = usuarioRepository;
        this.contatoRepository = contatoRepository;
        this.statusPedidoRepository = statusPedidoRepository;
        this.pedidoService = pedidoService;
    }

    public ResumoAdminResponse resumo() {
        LocalDate hoje = LocalDate.now();
        LocalDateTime inicioDoMes = hoje.withDayOfMonth(1).atStartOfDay();
        LocalDateTime inicioDeHoje = hoje.atStartOfDay();

        Map<String, Long> porStatus = new LinkedHashMap<>();
        for (StatusPedido s : statusPedidoRepository.findAll()) {
            porStatus.put(s.getNome(), 0L);
        }

        long emAberto = 0;
        for (Pedido p : pedidoRepository.findAll()) {
            String nome = p.getStatus().getNome();
            porStatus.merge(nome, 1L, Long::sum);
            if (!PedidoService.FINALIZADOS.contains(nome.trim().toLowerCase())) {
                emAberto++;
            }
        }

        long pedidosMes = 0;
        long pedidosHoje = 0;
        double faturamento = 0;
        for (Pedido p : pedidoRepository.findByDataPedidoGreaterThanEqual(inicioDoMes)) {
            if ("cancelado".equalsIgnoreCase(p.getStatus().getNome().trim())) {
                continue;
            }
            pedidosMes++;
            faturamento += p.getTotal() == null ? 0 : p.getTotal();
            if (!p.getDataPedido().isBefore(inicioDeHoje)) {
                pedidosHoje++;
            }
        }

        List<ProdutoResponse> estoqueBaixo = new ArrayList<>();
        for (Produto p : produtoRepository.findByAtivoTrueAndEstoqueLessThanEqualOrderByEstoqueAsc(LIMITE_ESTOQUE_BAIXO)) {
            estoqueBaixo.add(ProdutoService.converter(p));
        }

        List<PedidoResponse> ultimos = pedidoService.ultimosCinco();

        ResumoAdminResponse r = new ResumoAdminResponse();
        r.setPedidosHoje(pedidosHoje);
        r.setPedidosEmAberto(emAberto);
        r.setPedidosMes(pedidosMes);
        r.setFaturamentoMes(arredondar(faturamento));
        r.setTicketMedioMes(pedidosMes == 0 ? 0.0 : arredondar(faturamento / pedidosMes));
        r.setClientesAtivos(usuarioRepository.countByAtivoTrue());
        r.setProdutosAtivos(produtoRepository.countByAtivoTrue());
        r.setPedidosPorStatus(porStatus);
        r.setEstoqueBaixo(estoqueBaixo);
        r.setUltimosPedidos(ultimos.size() > 5 ? ultimos.subList(0, 5) : ultimos);
        return r;
    }

    public List<ClienteResponse> listarClientes() {
        Map<Integer, long[]> pedidosPorCliente = new LinkedHashMap<>();
        Map<Integer, Double> gastoPorCliente = new LinkedHashMap<>();
        for (Pedido p : pedidoRepository.findAll()) {
            Integer id = p.getUsuario().getIdUsuario();
            pedidosPorCliente.computeIfAbsent(id, k -> new long[1])[0]++;
            if (!"cancelado".equalsIgnoreCase(p.getStatus().getNome().trim())) {
                gastoPorCliente.merge(id, p.getTotal() == null ? 0 : p.getTotal(), Double::sum);
            }
        }

        List<ClienteResponse> lista = new ArrayList<>();
        for (Usuario u : usuarioRepository.findAllByOrderByNomeAsc()) {
            ClienteResponse c = new ClienteResponse();
            c.setIdUsuario(u.getIdUsuario());
            c.setNome(u.getNome());
            c.setEmail(u.getEmail());
            c.setTelefone(u.getTelefone());
            c.setDataCadastro(u.getDataCadastro());
            c.setAtivo(Boolean.TRUE.equals(u.getAtivo()));
            c.setPapel(u.isAdmin() ? "ADMIN" : "CLIENTE");
            long[] qtd = pedidosPorCliente.get(u.getIdUsuario());
            c.setQuantidadePedidos(qtd == null ? 0 : qtd[0]);
            c.setTotalGasto(arredondar(gastoPorCliente.getOrDefault(u.getIdUsuario(), 0.0)));
            lista.add(c);
        }
        return lista;
    }

    public List<ContatoResponse> listarContatos() {
        List<ContatoResponse> lista = new ArrayList<>();
        for (Contato c : contatoRepository.findAllByOrderByDataEnvioDesc()) {
            ContatoResponse r = new ContatoResponse();
            r.setIdContato(c.getIdContato());
            r.setNome(c.getNome());
            r.setEmail(c.getEmail());
            r.setAssunto(c.getAssunto());
            r.setMensagem(c.getMensagem());
            r.setDataEnvio(c.getDataEnvio());
            r.setStatus(c.getStatus());
            lista.add(r);
        }
        return lista;
    }

    public List<StatusResponse> listarStatus() {
        List<StatusResponse> lista = new ArrayList<>();
        for (StatusPedido s : statusPedidoRepository.findAll()) {
            StatusResponse r = new StatusResponse();
            r.setIdStatus(s.getIdStatus());
            r.setNome(s.getNome());
            r.setDescricao(s.getDescricao());
            lista.add(r);
        }
        lista.sort((a, b) -> a.getIdStatus().compareTo(b.getIdStatus()));
        return lista;
    }

    private static double arredondar(double valor) {
        return Math.round(valor * 100.0) / 100.0;
    }
}
