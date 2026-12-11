package com.umamifoods.api.seguranca;

import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;
import org.springframework.web.servlet.HandlerInterceptor;
import org.springframework.web.servlet.HandlerMapping;

import com.umamifoods.api.exception.AcessoNegadoException;
import com.umamifoods.api.exception.NaoAutenticadoException;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.model.Usuario;

// A decisão usa a rota que o Spring escolheu (padrão e variáveis do caminho), e não o texto cru da URL:
// assim /api;x=1/admin/..., /api/%61dmin/... ou /api/carrinho/usuario/7;x=1 não enganam a checagem.
// Os services conferem o dono de novo (UsuarioLogado.exigirDonoOuAdmin) como segunda barreira.
@Component
public class AutenticacaoInterceptor implements HandlerInterceptor {

    // Plano B, quando o Spring não informa as variáveis do caminho.
    private static final Pattern DONO_NO_CAMINHO =
            Pattern.compile("^/api/(?:[a-z]+/usuario|perfil|usuarios)/(\\d+)(?:/.*)?$");

    private final SessaoService sessaoService;

    public AutenticacaoInterceptor(SessaoService sessaoService) {
        this.sessaoService = sessaoService;
    }

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        if ("OPTIONS".equalsIgnoreCase(request.getMethod())) {
            return true;
        }
        if (!(handler instanceof HandlerMethod)) {
            return true; // rota inexistente: segue para o 404, sem pedir login
        }

        String uri = request.getRequestURI();
        if (uriSuspeita(uri)) {
            throw new RegraNegocioException("Endereço inválido.");
        }

        String caminho = caminhoDaRota(request, uri);
        String token = extrairToken(request);
        Optional<Usuario> usuario = sessaoService.validar(token);
        usuario.ifPresent(u -> {
            request.setAttribute(UsuarioLogado.ATRIBUTO, u);
            request.setAttribute(UsuarioLogado.ATRIBUTO_TOKEN, token);
        });

        if (caminho.startsWith("/api/admin")) {
            Usuario logado = usuario.orElseThrow(() -> new NaoAutenticadoException(
                    "Entre com uma conta de administrador."));
            if (!logado.isAdmin()) {
                throw new AcessoNegadoException("Área exclusiva do administrador.");
            }
            return true;
        }

        if (ehPublica(caminho, request.getMethod())) {
            return true;
        }

        if (!usuario.isPresent()) {
            throw new NaoAutenticadoException("Sua sessão expirou. Entre novamente.");
        }

        Integer idDono = idDoDono(request, caminho);
        if (idDono != null) {
            UsuarioLogado.exigirDonoOuAdmin(idDono);
        }
        return true;
    }

    // Caminhos que o Tomcat/Spring interpretam diferente do texto cru (';', '%', '//', '.' e '..').
    static boolean uriSuspeita(String uri) {
        if (uri == null) {
            return false;
        }
        return uri.indexOf(';') >= 0 || uri.indexOf('%') >= 0 || uri.contains("//")
                || uri.contains("/./") || uri.contains("/../") || uri.endsWith("/.") || uri.endsWith("/..");
    }

    private static String caminhoDaRota(HttpServletRequest request, String uri) {
        Object padrao = request.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        if (padrao instanceof String && !((String) padrao).isEmpty()) {
            return (String) padrao;
        }
        String contexto = request.getContextPath() == null ? "" : request.getContextPath();
        return uri.substring(contexto.length());
    }

    @SuppressWarnings("unchecked")
    static Integer idDoDono(HttpServletRequest request, String caminho) {
        Object variaveis = request.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
        if (variaveis instanceof Map) {
            Map<String, String> mapa = (Map<String, String>) variaveis;
            String valor = mapa.get("idUsuario");
            if (valor == null && caminho.startsWith("/api/usuarios/")) {
                valor = mapa.get("id");
            }
            if (valor != null) {
                return lerId(valor);
            }
        }
        Matcher dono = DONO_NO_CAMINHO.matcher(caminho);
        return dono.matches() ? lerId(dono.group(1)) : null;
    }

    // Id ilegível vira -1: não é de ninguém, então só o ADMIN passa.
    private static Integer lerId(String texto) {
        try {
            return Integer.valueOf(texto);
        } catch (NumberFormatException e) {
            return -1;
        }
    }

    static boolean ehPublica(String caminho, String metodo) {
        if (caminho.startsWith("/api/auth/") && !caminho.equals("/api/auth/logout")) {
            return true;
        }
        if (caminho.equals("/api/status") || caminho.equals("/api/contatos")) {
            return true;
        }
        boolean leitura = "GET".equalsIgnoreCase(metodo);
        return leitura && (caminho.startsWith("/api/produtos") || caminho.startsWith("/api/categorias"));
    }

    private static String extrairToken(HttpServletRequest request) {
        String cabecalho = request.getHeader("Authorization");
        if (cabecalho == null || !cabecalho.regionMatches(true, 0, "Bearer ", 0, 7)) {
            return null;
        }
        return cabecalho.substring(7).trim();
    }
}
