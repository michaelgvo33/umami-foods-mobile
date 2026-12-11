package com.umamifoods.api.service;

import java.time.LocalDateTime;

import org.springframework.stereotype.Service;

import com.umamifoods.api.dto.ContatoRequest;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.Contato;
import com.umamifoods.api.repository.ContatoRepository;
import com.umamifoods.api.repository.UsuarioRepository;

@Service
public class ContatoService {

    private final ContatoRepository contatoRepository;
    private final UsuarioRepository usuarioRepository;

    public ContatoService(ContatoRepository contatoRepository,
            UsuarioRepository usuarioRepository) {
        this.contatoRepository = contatoRepository;
        this.usuarioRepository = usuarioRepository;
    }

    public Contato enviar(ContatoRequest dados) {
        if (dados.getNome() == null || dados.getNome().trim().isEmpty()
                || dados.getEmail() == null || dados.getEmail().trim().isEmpty()
                || dados.getMensagem() == null || dados.getMensagem().trim().isEmpty()) {
            throw new RegraNegocioException(
                    "Nome, e-mail e mensagem são obrigatórios.");
        }

        if (dados.getMensagem().trim().length() > 2000 || dados.getNome().trim().length() > 120
                || (dados.getAssunto() != null && dados.getAssunto().length() > 120)) {
            throw new RegraNegocioException("Mensagem muito longa (até 2000 caracteres).");
        }
        if (!dados.getEmail().trim().matches(AuthService.PADRAO_EMAIL)) {
            throw new RegraNegocioException("Informe um e-mail válido.");
        }

        Contato contato = new Contato();
        contato.setNome(PedidoService.semEmoji(dados.getNome().trim()));
        contato.setEmail(dados.getEmail().trim());
        contato.setAssunto(PedidoService.semEmoji(dados.getAssunto()));
        contato.setMensagem(PedidoService.semEmoji(dados.getMensagem().trim()));
        contato.setDataEnvio(LocalDateTime.now());
        contato.setStatus("Recebido");

        com.umamifoods.api.model.Usuario logado = com.umamifoods.api.seguranca.UsuarioLogado.atual();
        if (logado != null) { // o id vem do login, não do corpo (ninguém assina como outro usuário)
            contato.setUsuario(usuarioRepository.findById(logado.getIdUsuario()).orElse(null));
        }

        return contatoRepository.save(contato);
    }
}
