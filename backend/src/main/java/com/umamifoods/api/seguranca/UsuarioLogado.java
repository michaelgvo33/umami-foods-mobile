package com.umamifoods.api.seguranca;

import jakarta.servlet.http.HttpServletRequest;

import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.umamifoods.api.exception.AcessoNegadoException;
import com.umamifoods.api.exception.NaoAutenticadoException;
import com.umamifoods.api.model.Usuario;

public final class UsuarioLogado {

    static final String ATRIBUTO = "umami.usuarioLogado";
    static final String ATRIBUTO_TOKEN = "umami.tokenDaRequisicao";

    private UsuarioLogado() {
    }

    public static Usuario atual() {
        HttpServletRequest request = requisicaoAtual();
        if (request == null) {
            return null;
        }
        Object usuario = request.getAttribute(ATRIBUTO);
        return usuario instanceof Usuario ? (Usuario) usuario : null;
    }

    public static String enderecoIp() {
        HttpServletRequest request = requisicaoAtual();
        String ip = request == null ? null : request.getRemoteAddr();
        return ip == null ? "?" : ip;
    }

    public static String tokenAtual() {
        HttpServletRequest request = requisicaoAtual();
        Object token = request == null ? null : request.getAttribute(ATRIBUTO_TOKEN);
        return token instanceof String ? (String) token : null;
    }

    public static void exigirDonoOuAdmin(Integer idDono) {
        HttpServletRequest request = requisicaoAtual();
        if (request == null) {
            return; // chamada fora de uma requisição HTTP (ex.: testes unitários dos services)
        }
        Usuario usuario = atual();
        if (usuario == null) {
            throw new NaoAutenticadoException("Sua sessão expirou. Entre novamente.");
        }
        if (usuario.isAdmin()) {
            return;
        }
        if (idDono == null || !idDono.equals(usuario.getIdUsuario())) {
            throw new AcessoNegadoException("Você não tem acesso a este recurso.");
        }
    }

    private static HttpServletRequest requisicaoAtual() {
        ServletRequestAttributes atributos =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        return atributos == null ? null : atributos.getRequest();
    }
}
