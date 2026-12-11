/*
 * Sessão por token: no login gera um token aleatório (256 bits), grava só o SHA-256 dele na tabela sessoes
 * (uma linha por aparelho) e valida o token a cada requisição. O token em texto só existe no app.
 */

package com.umamifoods.api.seguranca;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.model.Sessao;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.SessaoRepository;

@Service
public class SessaoService {

    private static final SecureRandom ALEATORIO = new SecureRandom();

    private final SessaoRepository sessaoRepository;
    private final int horasDeValidade;

    public SessaoService(SessaoRepository sessaoRepository,
            @Value("${umami.sessao.horas-validade:168}") int horasDeValidade) {
        this.sessaoRepository = sessaoRepository;
        this.horasDeValidade = horasDeValidade;
    }

    public static final class SessaoAberta {
        private final String token;
        private final LocalDateTime expiraEm;

        SessaoAberta(String token, LocalDateTime expiraEm) {
            this.token = token;
            this.expiraEm = expiraEm;
        }

        public String getToken() {
            return token;
        }

        public LocalDateTime getExpiraEm() {
            return expiraEm;
        }
    }

    @Transactional
    public SessaoAberta abrir(Usuario usuario) {
        byte[] bytes = new byte[32];
        ALEATORIO.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        LocalDateTime agora = LocalDateTime.now();
        sessaoRepository.apagarVencidas(agora);

        Sessao sessao = new Sessao();
        sessao.setUsuario(usuario);
        sessao.setTokenHash(sha256(token));
        sessao.setCriadaEm(agora);
        sessao.setExpiraEm(agora.plusHours(horasDeValidade));
        sessaoRepository.save(sessao);
        return new SessaoAberta(token, sessao.getExpiraEm());
    }

    public Optional<Usuario> validar(String token) {
        if (token == null || token.trim().isEmpty() || token.length() > 200) {
            return Optional.empty();
        }
        LocalDateTime agora = LocalDateTime.now();
        return sessaoRepository.findByTokenHash(sha256(token.trim()))
                .filter(s -> agora.isBefore(s.getExpiraEm()))
                .map(Sessao::getUsuario)
                .filter(u -> Boolean.TRUE.equals(u.getAtivo()));
    }

    @Transactional
    public void encerrar(String token) {
        if (token != null) {
            sessaoRepository.findByTokenHash(sha256(token.trim())).ifPresent(sessaoRepository::delete);
        }
    }

    @Transactional
    public void encerrarOutras(Integer idUsuario, String tokenAtual) {
        if (tokenAtual == null || tokenAtual.trim().isEmpty()) {
            sessaoRepository.apagarDoUsuario(idUsuario);
            return;
        }
        sessaoRepository.apagarDoUsuarioExceto(idUsuario, sha256(tokenAtual.trim()));
    }

    @Transactional
    public void encerrarTodas(Integer idUsuario) {
        sessaoRepository.apagarDoUsuario(idUsuario);
    }

    static String sha256(String texto) {
        try {
            byte[] hash = MessageDigest.getInstance("SHA-256").digest(texto.getBytes(StandardCharsets.UTF_8));
            StringBuilder hex = new StringBuilder();
            for (byte b : hash) {
                hex.append(String.format("%02x", b));
            }
            return hex.toString();
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponível", e);
        }
    }
}
