package com.umamifoods.api.service;

import java.time.LocalDateTime;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.dto.CadastroRequest;
import com.umamifoods.api.dto.LoginRequest;
import com.umamifoods.api.dto.LoginResponse;
import com.umamifoods.api.exception.CredenciaisInvalidasException;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.Endereco;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.EnderecoRepository;
import com.umamifoods.api.repository.UsuarioRepository;
import com.umamifoods.api.seguranca.LimitadorDeTentativas;
import com.umamifoods.api.seguranca.SessaoService;
import com.umamifoods.api.seguranca.UsuarioLogado;

@Service
public class AuthService {

    static final String PADRAO_EMAIL = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";

    private final UsuarioRepository usuarioRepository;
    private final EnderecoRepository enderecoRepository;
    private final PasswordEncoder passwordEncoder;
    private final SessaoService sessaoService;
    private final LimitadorDeTentativas limitador;

    // Hash de uma senha qualquer: quando o e-mail não existe, o BCrypt roda do mesmo jeito
    // e o tempo da resposta não revela quais e-mails têm conta.
    private final String hashFalso;

    public AuthService(
            UsuarioRepository usuarioRepository,
            EnderecoRepository enderecoRepository,
            PasswordEncoder passwordEncoder,
            SessaoService sessaoService,
            LimitadorDeTentativas limitador) {

        this.usuarioRepository = usuarioRepository;
        this.enderecoRepository = enderecoRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessaoService = sessaoService;
        this.limitador = limitador;
        this.hashFalso = passwordEncoder.encode("senha-falsa-para-igualar-o-tempo");
    }

    @Transactional
    public Usuario cadastrarUsuario(CadastroRequest dados) {

        if (dados == null || dados.getNome() == null || dados.getNome().trim().isEmpty()) {
            throw new RegraNegocioException("O nome é obrigatório.");
        }
        // Sem emoji: as tabelas da escola são latin1 e recusam esses caracteres
        String nome = PedidoService.semEmoji(dados.getNome().trim()).trim();
        if (nome.isEmpty() || nome.length() > 120) {
            throw new RegraNegocioException("O nome é obrigatório (até 120 caracteres).");
        }

        if (dados.getEmail() == null || dados.getEmail().trim().isEmpty()) {
            throw new RegraNegocioException("O e-mail é obrigatório.");
        }

        String email = dados.getEmail().trim().toLowerCase();

        if (email.length() > 160 || !email.matches(PADRAO_EMAIL)) {
            throw new RegraNegocioException("O formato do e-mail é inválido.");
        }

        if (dados.getSenha() == null || dados.getSenha().isEmpty()) {
            throw new RegraNegocioException("A senha é obrigatória.");
        }

        UsuarioService.validarNovaSenha(dados.getSenha(), dados.getConfirmarSenha());

        String telefone = dados.getTelefone() == null ? null : dados.getTelefone().replaceAll("\\D", "");
        if (telefone != null && !telefone.isEmpty() && (telefone.length() < 10 || telefone.length() > 11)) {
            throw new RegraNegocioException("Telefone inválido: use DDD + número.");
        }

        boolean comEndereco = temEndereco(dados);
        String cep = null;
        String estado = null;
        if (comEndereco) {
            cep = dados.getCep().replaceAll("\\D", "");
            if (cep.length() != 8) {
                throw new RegraNegocioException("O CEP precisa ter 8 dígitos.");
            }
            estado = dados.getEstado().trim().toUpperCase();
            if (!estado.matches("[A-Z]{2}")) {
                throw new RegraNegocioException("Informe o estado com 2 letras (ex.: RJ).");
            }
        }

        if (usuarioRepository.existsByEmail(email)) {
            throw new RegraNegocioException("Este e-mail já está cadastrado.");
        }

        Usuario usuario = new Usuario();

        usuario.setNome(nome);
        usuario.setEmail(email);
        usuario.setTelefone(telefone == null || telefone.isEmpty() ? null : telefone);
        usuario.setSenhaHash(passwordEncoder.encode(dados.getSenha()));
        usuario.setDataCadastro(LocalDateTime.now());
        usuario.setAtivo(true);
        usuario.setPapel("CLIENTE"); // ninguém vira ADMIN pelo cadastro

        usuario = usuarioRepository.save(usuario);

        if (comEndereco) {
            Endereco endereco = new Endereco();

            endereco.setUsuario(usuario);
            endereco.setCep(cep);
            endereco.setLogradouro(dados.getLogradouro().trim());
            endereco.setNumero(dados.getNumero().trim());
            endereco.setComplemento(dados.getComplemento());
            endereco.setBairro(dados.getBairro().trim());
            endereco.setCidade(dados.getCidade().trim());
            endereco.setEstado(estado);
            endereco.setPrincipal(true);

            enderecoRepository.save(endereco);
        }

        return usuario;
    }

    @Transactional
    public LoginResponse autenticarUsuario(LoginRequest dados) {

        if (dados == null || dados.getEmail() == null || dados.getEmail().trim().isEmpty()
                || dados.getSenha() == null || dados.getSenha().isEmpty()) {
            throw new RegraNegocioException("E-mail e senha são obrigatórios.");
        }

        String email = dados.getEmail().trim().toLowerCase();
        // A chave inclui o IP: quem erra a senha de outra pessoa trava só o próprio IP, não a conta da vítima.
        String chave = "login:" + email + "@" + UsuarioLogado.enderecoIp();
        limitador.registrar(chave);

        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);

        String hash = usuario == null ? hashFalso : usuario.getSenhaHash();
        boolean senhaConfere = hash != null && passwordEncoder.matches(dados.getSenha(), hash);

        if (usuario == null || !Boolean.TRUE.equals(usuario.getAtivo()) || !senhaConfere) {
            throw new CredenciaisInvalidasException();
        }

        limitador.limpar(chave);
        SessaoService.SessaoAberta sessao = sessaoService.abrir(usuario);

        LoginResponse resposta = new LoginResponse(
                usuario.getIdUsuario(),
                usuario.getNome(),
                usuario.getEmail(),
                "Login realizado com sucesso!");
        resposta.setPapel(usuario.isAdmin() ? "ADMIN" : "CLIENTE");
        resposta.setToken(sessao.getToken());
        resposta.setTokenExpiraEm(sessao.getExpiraEm());
        return resposta;
    }

    @Transactional
    public void sair() {
        sessaoService.encerrar(UsuarioLogado.tokenAtual());
    }

    private static boolean temEndereco(CadastroRequest dados) {
        return preenchido(dados.getCep()) && preenchido(dados.getLogradouro())
                && preenchido(dados.getNumero()) && preenchido(dados.getBairro())
                && preenchido(dados.getCidade()) && preenchido(dados.getEstado());
    }

    private static boolean preenchido(String texto) {
        return texto != null && !texto.trim().isEmpty();
    }
}
