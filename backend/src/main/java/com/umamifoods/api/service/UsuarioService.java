package com.umamifoods.api.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.umamifoods.api.dto.AlterarSenhaRequest;
import com.umamifoods.api.dto.PerfilRequest;
import com.umamifoods.api.dto.PerfilResponse;
import com.umamifoods.api.exception.RecursoNaoEncontradoException;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.UsuarioRepository;
import com.umamifoods.api.seguranca.SessaoService;

@Service
public class UsuarioService {

    // ~1,5 MB de texto base64 (~1,1 MB de imagem). O app já envia a foto reduzida (512 px, JPEG).
    static final int TAMANHO_MAXIMO_FOTO = 1_500_000;
    private static final String PADRAO_FOTO = "^data:image/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=\\r\\n]+$";

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final SessaoService sessaoService;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder,
            SessaoService sessaoService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessaoService = sessaoService;
    }

    public Usuario buscarEntidade(Integer idUsuario) {
        if (idUsuario == null) {
            throw new RegraNegocioException("O idUsuario é obrigatório.");
        }
        com.umamifoods.api.seguranca.UsuarioLogado.exigirDonoOuAdmin(idUsuario);
        Usuario usuario = usuarioRepository.findById(idUsuario)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado."));
        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            throw new RecursoNaoEncontradoException("Usuário não encontrado.");
        }
        return usuario;
    }

    public PerfilResponse buscarPerfil(Integer idUsuario) {
        return converter(buscarEntidade(idUsuario));
    }

    public PerfilResponse atualizarPerfil(Integer idUsuario, PerfilRequest dados) {
        Usuario usuario = buscarEntidade(idUsuario);
        if (dados == null || dados.getNome() == null || dados.getNome().trim().isEmpty()) {
            throw new RegraNegocioException("O nome é obrigatório.");
        }
        if (dados.getNome().trim().length() > 120) {
            throw new RegraNegocioException("O nome pode ter no máximo 120 caracteres.");
        }
        String telefone = dados.getTelefone() == null ? null : dados.getTelefone().replaceAll("\\D", "");
        if (telefone != null && !telefone.isEmpty() && (telefone.length() < 10 || telefone.length() > 11)) {
            throw new RegraNegocioException("Telefone inválido: use DDD + número.");
        }
        usuario.setNome(dados.getNome().trim());
        usuario.setTelefone(telefone == null || telefone.isEmpty() ? null : telefone);
        return converter(usuarioRepository.save(usuario));
    }

    @Transactional
    public PerfilResponse atualizarFoto(Integer idUsuario, String foto) {
        Usuario usuario = buscarEntidade(idUsuario);
        if (foto == null || foto.trim().isEmpty()) {
            throw new RegraNegocioException("Envie a foto.");
        }
        String limpa = foto.trim();
        if (limpa.length() > TAMANHO_MAXIMO_FOTO) {
            throw new RegraNegocioException("A foto é grande demais. Escolha outra ou recorte a imagem.");
        }
        if (!limpa.matches(PADRAO_FOTO)) {
            throw new RegraNegocioException("Formato de foto inválido. Use JPEG, PNG ou WEBP.");
        }
        usuario.setFoto(limpa);
        return converter(usuarioRepository.save(usuario));
    }

    @Transactional
    public PerfilResponse removerFoto(Integer idUsuario) {
        Usuario usuario = buscarEntidade(idUsuario);
        usuario.setFoto(null);
        return converter(usuarioRepository.save(usuario));
    }

    @Transactional
    public void alterarSenha(Integer idUsuario, AlterarSenhaRequest dados) {
        Usuario usuario = buscarEntidade(idUsuario);
        if (dados == null || dados.getSenhaAtual() == null
                || !passwordEncoder.matches(dados.getSenhaAtual(), usuario.getSenhaHash())) {
            throw new RegraNegocioException("A senha atual está incorreta.");
        }
        validarNovaSenha(dados.getNovaSenha(), dados.getConfirmarSenha());
        usuario.setSenhaHash(passwordEncoder.encode(dados.getNovaSenha()));
        usuarioRepository.save(usuario);
        sessaoService.encerrarOutras(idUsuario, com.umamifoods.api.seguranca.UsuarioLogado.tokenAtual());
    }

    // Não apaga do banco: apenas marca como inativo (o login deixa de funcionar)
    @Transactional
    public void desativar(Integer idUsuario) {
        Usuario usuario = buscarEntidade(idUsuario);
        usuario.setAtivo(false);
        usuarioRepository.save(usuario);
        sessaoService.encerrarTodas(idUsuario);
    }

    // Mesma regra do app: 8+ caracteres, com letra e número.
    public static void validarNovaSenha(String senha, String confirmacao) {
        if (senha == null || senha.length() < 8 || senha.length() > 72) {
            throw new RegraNegocioException("A senha deve ter de 8 a 72 caracteres.");
        }
        if (!senha.matches(".*[A-Za-z].*") || !senha.matches(".*\\d.*")) {
            throw new RegraNegocioException("A senha deve ter letras e números.");
        }
        if (!senha.equals(confirmacao)) {
            throw new RegraNegocioException("As senhas não são iguais.");
        }
    }

    public static PerfilResponse converter(Usuario u) {
        PerfilResponse r = new PerfilResponse();
        r.setIdUsuario(u.getIdUsuario());
        r.setNome(u.getNome());
        r.setEmail(u.getEmail());
        r.setTelefone(u.getTelefone());
        r.setDataCadastro(u.getDataCadastro());
        r.setPapel(u.isAdmin() ? "ADMIN" : "CLIENTE");
        r.setFoto(u.getFoto());
        return r;
    }
}
