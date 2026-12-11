package com.umamifoods.api.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.dto.RedefinirSenhaRequest;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.RecuperacaoSenha;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.RecuperacaoSenhaRepository;
import com.umamifoods.api.repository.UsuarioRepository;
import com.umamifoods.api.seguranca.LimitadorDeTentativas;
import com.umamifoods.api.seguranca.SessaoService;
import com.umamifoods.api.seguranca.UsuarioLogado;

@Service
public class RecuperacaoSenhaService {

    private static final Logger LOG = LoggerFactory.getLogger(RecuperacaoSenhaService.class);
    private static final SecureRandom ALEATORIO = new SecureRandom();
    static final int MINUTOS_VALIDADE = 15;
    static final int TENTATIVAS_POR_CODIGO = 5;
    static final String MENSAGEM_ENVIO =
            "Se o e-mail estiver cadastrado, você receberá um código de 6 dígitos válido por 15 minutos.";
    private static final String CODIGO_INVALIDO = "Código inválido ou vencido. Peça um novo código.";

    private final UsuarioRepository usuarioRepository;
    private final RecuperacaoSenhaRepository recuperacaoRepository;
    private final PasswordEncoder passwordEncoder;
    private final LimitadorDeTentativas limitador;
    private final SessaoService sessaoService;
    private final boolean modoDemonstracao;

    public RecuperacaoSenhaService(UsuarioRepository usuarioRepository,
            RecuperacaoSenhaRepository recuperacaoRepository,
            PasswordEncoder passwordEncoder,
            LimitadorDeTentativas limitador,
            SessaoService sessaoService,
            @Value("${umami.recuperacao.modo-demonstracao:false}") boolean modoDemonstracao) {
        this.usuarioRepository = usuarioRepository;
        this.recuperacaoRepository = recuperacaoRepository;
        this.passwordEncoder = passwordEncoder;
        this.limitador = limitador;
        this.sessaoService = sessaoService;
        this.modoDemonstracao = modoDemonstracao;
    }

    @Transactional
    public Map<String, Object> solicitar(String emailInformado) {
        String email = normalizarEmail(emailInformado);
        // Com o IP na chave, quem pede códigos para o e-mail de outra pessoa trava só o próprio IP.
        limitador.registrar("recuperar:" + email + "@" + UsuarioLogado.enderecoIp());

        // A resposta é igual exista ou não a conta, para não revelar quais e-mails estão cadastrados.
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("mensagem", MENSAGEM_ENVIO);
        resposta.put("minutosValidade", MINUTOS_VALIDADE);
        resposta.put("modoDemonstracao", modoDemonstracao);

        Optional<Usuario> usuario = usuarioRepository.findByEmail(email)
                .filter(u -> Boolean.TRUE.equals(u.getAtivo()));
        if (!usuario.isPresent()) {
            return resposta;
        }

        for (RecuperacaoSenha antigo : recuperacaoRepository
                .findByUsuario_IdUsuarioAndUsadoFalse(usuario.get().getIdUsuario())) {
            antigo.setUsado(true);
            recuperacaoRepository.save(antigo);
        }

        String codigo = String.format("%06d", ALEATORIO.nextInt(1_000_000));
        LocalDateTime agora = LocalDateTime.now();

        RecuperacaoSenha recuperacao = new RecuperacaoSenha();
        recuperacao.setUsuario(usuario.get());
        recuperacao.setCodigoHash(passwordEncoder.encode(codigo));
        recuperacao.setCriadoEm(agora);
        recuperacao.setExpiraEm(agora.plusMinutes(MINUTOS_VALIDADE));
        recuperacao.setTentativas(0);
        recuperacao.setUsado(false);
        recuperacaoRepository.save(recuperacao);

        // Sem servidor de e-mail, o código vai só para o terminal da API. Na resposta HTTP, qualquer pessoa
        // poderia trocar a senha de qualquer conta, inclusive a do administrador.
        if (modoDemonstracao) {
            LOG.warn("[modo demonstração] Código de recuperação para {}: {} (vale {} minutos)",
                    email, codigo, MINUTOS_VALIDADE);
        }
        return resposta;
    }

    // noRollbackFor: sem isso o throw abaixo desfaz o contador de tentativas e o limite de 5 nunca vale.
    @Transactional(noRollbackFor = IllegalArgumentException.class)
    public void redefinir(RedefinirSenhaRequest dados) {
        if (dados == null) {
            throw new RegraNegocioException("Envie e-mail, código e nova senha.");
        }
        String email = normalizarEmail(dados.getEmail());
        String codigo = dados.getCodigo() == null ? "" : dados.getCodigo().replaceAll("\\D", "");
        if (codigo.length() != 6) {
            throw new RegraNegocioException("O código tem 6 dígitos.");
        }
        UsuarioService.validarNovaSenha(dados.getNovaSenha(), dados.getConfirmarSenha());

        Usuario usuario = usuarioRepository.findByEmail(email)
                .filter(u -> Boolean.TRUE.equals(u.getAtivo()))
                .orElseThrow(() -> new RegraNegocioException(CODIGO_INVALIDO));

        RecuperacaoSenha recuperacao = recuperacaoRepository
                .findFirstByUsuario_IdUsuarioAndUsadoFalseOrderByCriadoEmDesc(usuario.getIdUsuario())
                .filter(r -> r.isValido(LocalDateTime.now()))
                .orElseThrow(() -> new RegraNegocioException(CODIGO_INVALIDO));

        if (!passwordEncoder.matches(codigo, recuperacao.getCodigoHash())) {
            int tentativas = recuperacao.getTentativas() == null ? 1 : recuperacao.getTentativas() + 1;
            recuperacao.setTentativas(tentativas);
            if (tentativas >= TENTATIVAS_POR_CODIGO) {
                recuperacao.setUsado(true);
            }
            recuperacaoRepository.save(recuperacao);
            throw new RegraNegocioException(tentativas >= TENTATIVAS_POR_CODIGO
                    ? "Código bloqueado por excesso de tentativas. Peça um novo código."
                    : "Código incorreto. Confira e tente de novo.");
        }

        recuperacao.setUsado(true);
        recuperacaoRepository.save(recuperacao);

        usuario.setSenhaHash(passwordEncoder.encode(dados.getNovaSenha()));
        usuarioRepository.save(usuario);
        sessaoService.encerrarTodas(usuario.getIdUsuario());
        limitador.limpar("login:" + email + "@" + UsuarioLogado.enderecoIp());
    }

    private static String normalizarEmail(String email) {
        String limpo = email == null ? "" : email.trim().toLowerCase();
        if (limpo.isEmpty() || limpo.length() > 160 || !limpo.matches(AuthService.PADRAO_EMAIL)) {
            throw new RegraNegocioException("Informe um e-mail válido.");
        }
        return limpo;
    }
}
