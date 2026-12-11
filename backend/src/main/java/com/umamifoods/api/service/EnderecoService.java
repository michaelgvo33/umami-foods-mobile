package com.umamifoods.api.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.dto.EnderecoRequest;
import com.umamifoods.api.exception.RecursoNaoEncontradoException;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.Endereco;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.EnderecoRepository;
import com.umamifoods.api.repository.PedidoRepository;
import com.umamifoods.api.seguranca.UsuarioLogado;

@Service
public class EnderecoService {

    private final EnderecoRepository enderecoRepository;
    private final UsuarioService usuarioService;
    private final PedidoRepository pedidoRepository;

    public EnderecoService(EnderecoRepository enderecoRepository,
            UsuarioService usuarioService,
            PedidoRepository pedidoRepository) {
        this.enderecoRepository = enderecoRepository;
        this.usuarioService = usuarioService;
        this.pedidoRepository = pedidoRepository;
    }

    public List<Endereco> listar(Integer idUsuario) {
        usuarioService.buscarEntidade(idUsuario);
        return enderecoRepository.findByUsuario_IdUsuario(idUsuario);
    }

    @Transactional
    public Endereco cadastrar(Integer idUsuario, EnderecoRequest dados) {
        Usuario usuario = usuarioService.buscarEntidade(idUsuario);

        Endereco endereco = new Endereco();
        endereco.setUsuario(usuario);
        preencher(endereco, dados);

        if (Boolean.TRUE.equals(endereco.getPrincipal())) {
            removerPrincipalAntigo(idUsuario);
        }

        return enderecoRepository.save(endereco);
    }

    @Transactional
    public Endereco atualizar(Integer idEndereco, EnderecoRequest dados) {
        Endereco endereco = buscarDoUsuarioLogado(idEndereco);
        preencher(endereco, dados);

        if (Boolean.TRUE.equals(endereco.getPrincipal())) {
            removerPrincipalAntigo(endereco.getUsuario().getIdUsuario());
        }

        return enderecoRepository.save(endereco);
    }

    private void removerPrincipalAntigo(Integer idUsuario) {
        for (Endereco e : enderecoRepository.findByUsuario_IdUsuario(idUsuario)) {
            e.setPrincipal(false);
            enderecoRepository.save(e);
        }
    }

    private void preencher(Endereco endereco, EnderecoRequest dados) {
        if (dados == null) {
            throw new RegraNegocioException("Envie os dados do endereço.");
        }
        if (dados.getCep() == null || dados.getCep().trim().isEmpty()
                || dados.getLogradouro() == null || dados.getLogradouro().trim().isEmpty()
                || dados.getNumero() == null || dados.getNumero().trim().isEmpty()
                || dados.getBairro() == null || dados.getBairro().trim().isEmpty()
                || dados.getCidade() == null || dados.getCidade().trim().isEmpty()) {
            throw new RegraNegocioException(
                    "CEP, logradouro, número, bairro e cidade são obrigatórios.");
        }
        // No banco da escola bairro e estado são NOT NULL: validar aqui evita o erro do MySQL.
        String estado = dados.getEstado() == null ? "" : dados.getEstado().trim().toUpperCase();
        if (!estado.matches("[A-Z]{2}")) {
            throw new RegraNegocioException("Informe o estado com 2 letras (ex.: RJ).");
        }

        String cep = dados.getCep().replaceAll("\\D", "");
        if (cep.length() != 8) {
            throw new RegraNegocioException("O CEP precisa ter 8 dígitos.");
        }
        endereco.setCep(cep);
        endereco.setLogradouro(dados.getLogradouro().trim());
        endereco.setNumero(dados.getNumero().trim());
        endereco.setComplemento(dados.getComplemento());
        endereco.setBairro(dados.getBairro().trim());
        endereco.setCidade(dados.getCidade().trim());
        endereco.setEstado(estado);
        endereco.setPrincipal(Boolean.TRUE.equals(dados.getPrincipal()));
    }

    // Exclui um endereço que ainda não foi usado em pedidos (os pedidos guardam uma cópia, mas a chave aponta para ele).
    @Transactional
    public void excluir(Integer idEndereco) {
        Endereco endereco = buscarDoUsuarioLogado(idEndereco);
        if (pedidoRepository.existsByEndereco_IdEndereco(idEndereco)) {
            throw new RegraNegocioException(
                    "Este endereço já foi usado em pedidos e não pode ser excluído. Você pode editá-lo.");
        }
        boolean eraPrincipal = Boolean.TRUE.equals(endereco.getPrincipal());
        Integer idUsuario = endereco.getUsuario().getIdUsuario();
        enderecoRepository.delete(endereco);

        if (eraPrincipal) {
            List<Endereco> restantes = enderecoRepository.findByUsuario_IdUsuario(idUsuario);
            if (!restantes.isEmpty()) {
                restantes.get(0).setPrincipal(true);
                enderecoRepository.save(restantes.get(0));
            }
        }
    }

    private Endereco buscarDoUsuarioLogado(Integer idEndereco) {
        Endereco endereco = enderecoRepository.findById(idEndereco)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Endereço não encontrado."));
        UsuarioLogado.exigirDonoOuAdmin(endereco.getUsuario().getIdUsuario());
        return endereco;
    }
}
