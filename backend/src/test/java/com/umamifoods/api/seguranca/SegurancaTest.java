package com.umamifoods.api.seguranca;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import org.springframework.web.method.HandlerMethod;

import com.umamifoods.api.exception.AcessoNegadoException;
import com.umamifoods.api.exception.MuitasTentativasException;
import com.umamifoods.api.exception.NaoAutenticadoException;
import com.umamifoods.api.model.Usuario;

class SegurancaTest {

    @AfterEach
    void limparRequisicao() {
        RequestContextHolder.resetRequestAttributes();
    }

    private static void requisicaoCom(Usuario logado) {
        MockHttpServletRequest request = new MockHttpServletRequest();
        if (logado != null) {
            request.setAttribute(UsuarioLogado.ATRIBUTO, logado);
        }
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(request));
    }

    private static Usuario usuario(int id, String papel) {
        Usuario u = new Usuario();
        u.setIdUsuario(id);
        u.setPapel(papel);
        return u;
    }

    @Test
    void requisicaoSemLoginNaoPassaPelaChecagemDeDono() {
        requisicaoCom(null);
        assertThrows(NaoAutenticadoException.class, () -> UsuarioLogado.exigirDonoOuAdmin(7));
    }

    @Test
    void soODonoOuOAdminAcessamORecurso() {
        requisicaoCom(usuario(7, "CLIENTE"));
        assertDoesNotThrow(() -> UsuarioLogado.exigirDonoOuAdmin(7));
        assertThrows(AcessoNegadoException.class, () -> UsuarioLogado.exigirDonoOuAdmin(8));

        requisicaoCom(usuario(1, "ADMIN"));
        assertDoesNotThrow(() -> UsuarioLogado.exigirDonoOuAdmin(8));
    }

    @Test
    void rotasPublicas() {
        assertTrue(AutenticacaoInterceptor.ehPublica("/api/auth/login", "POST"));
        assertTrue(AutenticacaoInterceptor.ehPublica("/api/auth/recuperar-senha", "POST"));
        assertTrue(AutenticacaoInterceptor.ehPublica("/api/produtos/3", "GET"));
        assertTrue(AutenticacaoInterceptor.ehPublica("/api/categorias", "GET"));
        assertTrue(AutenticacaoInterceptor.ehPublica("/api/status", "GET"));
    }

    @Test
    void rotasProtegidas() {
        assertFalse(AutenticacaoInterceptor.ehPublica("/api/auth/logout", "POST"));
        assertFalse(AutenticacaoInterceptor.ehPublica("/api/produtos", "POST"));
        assertFalse(AutenticacaoInterceptor.ehPublica("/api/pedidos/usuario/1", "GET"));
        assertFalse(AutenticacaoInterceptor.ehPublica("/api/perfil/1", "GET"));
        assertFalse(AutenticacaoInterceptor.ehPublica("/api/carrinho/usuario/1", "GET"));
    }

    @Test
    void enderecoInexistenteNaoPassaPelaAutenticacao() throws Exception {
        AutenticacaoInterceptor interceptor = new AutenticacaoInterceptor(mock(SessaoService.class));
        HttpServletRequest request = requisicao("/api/endereco-que-nao-existe");

        assertTrue(interceptor.preHandle(request, mock(HttpServletResponse.class), new Object()));
    }

    @Test
    void rotaProtegidaSemLoginContinuaBloqueada() throws Exception {
        AutenticacaoInterceptor interceptor = new AutenticacaoInterceptor(mock(SessaoService.class));
        HttpServletRequest request = requisicao("/api/pedidos/usuario/1");
        HandlerMethod rota = new HandlerMethod(new Object(), Object.class.getMethod("toString"));

        assertThrows(NaoAutenticadoException.class,
                () -> interceptor.preHandle(request, mock(HttpServletResponse.class), rota));
    }

    @Test
    void enderecosQueEnganamAChecagemSaoRecusados() throws Exception {
        assertTrue(AutenticacaoInterceptor.uriSuspeita("/api;x=1/admin/resumo"));
        assertTrue(AutenticacaoInterceptor.uriSuspeita("/api/%61dmin/resumo"));
        assertTrue(AutenticacaoInterceptor.uriSuspeita("/api//admin/resumo"));
        assertTrue(AutenticacaoInterceptor.uriSuspeita("/api/produtos/../admin/resumo"));
        assertTrue(AutenticacaoInterceptor.uriSuspeita("/api/carrinho/usuario/7;x=1"));
        assertFalse(AutenticacaoInterceptor.uriSuspeita("/api/carrinho/usuario/7"));

        AutenticacaoInterceptor interceptor = new AutenticacaoInterceptor(mock(SessaoService.class));
        HandlerMethod rota = new HandlerMethod(new Object(), Object.class.getMethod("toString"));
        assertThrows(IllegalArgumentException.class, () -> interceptor.preHandle(
                requisicao("/api;x=1/admin/resumo"), mock(HttpServletResponse.class), rota));
    }

    @Test
    void idDoDonoVemDasVariaveisDoCaminhoQueOSpringLeu() {
        HttpServletRequest request = requisicao("/api/carrinho/usuario/7");
        when(request.getAttribute(org.springframework.web.servlet.HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE))
                .thenReturn(java.util.Collections.singletonMap("idUsuario", "7"));
        assertEquals(7, AutenticacaoInterceptor.idDoDono(request, "/api/carrinho/usuario/{idUsuario}"));

        HttpServletRequest outro = requisicao("/api/usuarios/9");
        when(outro.getAttribute(org.springframework.web.servlet.HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE))
                .thenReturn(java.util.Collections.singletonMap("id", "9"));
        assertEquals(9, AutenticacaoInterceptor.idDoDono(outro, "/api/usuarios/{id}"));

        assertEquals(5, AutenticacaoInterceptor.idDoDono(requisicao("/api/perfil/5"), "/api/perfil/5"));
        assertEquals(null, AutenticacaoInterceptor.idDoDono(requisicao("/api/pedidos/12"), "/api/pedidos/12"));
    }

    private static HttpServletRequest requisicao(String caminho) {
        HttpServletRequest request = mock(HttpServletRequest.class);
        when(request.getMethod()).thenReturn("GET");
        when(request.getRequestURI()).thenReturn(caminho);
        when(request.getContextPath()).thenReturn("");
        return request;
    }

    @Test
    void limitadorBloqueiaDepoisDoMaximoELiberaAposAcerto() {
        LimitadorDeTentativas limitador = new LimitadorDeTentativas(3, 15);
        limitador.registrar("login:a");
        limitador.registrar("login:a");
        limitador.registrar("login:a");

        assertThrows(MuitasTentativasException.class, () -> limitador.registrar("login:a"));
        assertDoesNotThrow(() -> limitador.registrar("login:b"));

        limitador.limpar("login:a");
        assertDoesNotThrow(() -> limitador.registrar("login:a"));
    }

    @Test
    void hashDoTokenEDeterministicoEDiferentePorToken() {
        String a = SessaoService.sha256("token-a");
        assertEquals(64, a.length());
        assertEquals(a, SessaoService.sha256("token-a"));
        assertNotEquals(a, SessaoService.sha256("token-b"));
    }
}
