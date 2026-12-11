package com.umamifoods.api.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Map;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.umamifoods.api.dto.RedefinirSenhaRequest;
import com.umamifoods.api.model.RecuperacaoSenha;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.RecuperacaoSenhaRepository;
import com.umamifoods.api.repository.UsuarioRepository;
import com.umamifoods.api.seguranca.LimitadorDeTentativas;
import com.umamifoods.api.seguranca.SessaoService;

class RecuperacaoSenhaServiceTest {

    private UsuarioRepository usuarios;
    private RecuperacaoSenhaRepository recuperacoes;
    private PasswordEncoder encoder;
    private SessaoService sessoes;
    private final Usuario kenji = Fabrica.usuario(7);

    @BeforeEach
    void preparar() {
        usuarios = mock(UsuarioRepository.class);
        recuperacoes = mock(RecuperacaoSenhaRepository.class);
        encoder = mock(PasswordEncoder.class);
        sessoes = mock(SessaoService.class);
        when(usuarios.findByEmail("cliente7@example.com")).thenReturn(Optional.of(kenji));
        when(usuarios.findByEmail("ninguem@example.com")).thenReturn(Optional.empty());
        when(recuperacoes.findByUsuario_IdUsuarioAndUsadoFalse(7)).thenReturn(Collections.emptyList());
        when(encoder.encode(anyString())).thenAnswer(i -> "hash:" + i.getArgument(0));
        when(encoder.matches(anyString(), anyString()))
                .thenAnswer(i -> ("hash:" + i.getArgument(0)).equals(i.getArgument(1)));
    }

    private RecuperacaoSenhaService service(boolean demonstracao) {
        return new RecuperacaoSenhaService(usuarios, recuperacoes, encoder,
                new LimitadorDeTentativas(100, 15), sessoes, demonstracao);
    }

    private static RecuperacaoSenha codigo(String codigo, LocalDateTime expira) {
        RecuperacaoSenha r = new RecuperacaoSenha();
        r.setCodigoHash("hash:" + codigo);
        r.setCriadoEm(LocalDateTime.now());
        r.setExpiraEm(expira);
        r.setTentativas(0);
        r.setUsado(false);
        return r;
    }

    private static RedefinirSenhaRequest pedido(String codigo) {
        RedefinirSenhaRequest r = new RedefinirSenhaRequest();
        r.setEmail("cliente7@example.com");
        r.setCodigo(codigo);
        r.setNovaSenha("NovaSenha1");
        r.setConfirmarSenha("NovaSenha1");
        return r;
    }

    @Test
    void modoDemonstracaoGeraCodigoDe6DigitosMasNuncaODevolveNaResposta() {
        Map<String, Object> r = service(true).solicitar("Cliente7@Example.com ");

        ArgumentCaptor<RecuperacaoSenha> salvo = ArgumentCaptor.forClass(RecuperacaoSenha.class);
        verify(recuperacoes).save(salvo.capture());
        assertTrue(salvo.getValue().getCodigoHash().matches("hash:\\d{6}"));
        assertFalse(r.toString().matches(".*\\b\\d{6}\\b.*"), "o código não pode aparecer na resposta");
        assertEquals(true, r.get("modoDemonstracao"));
    }

    @Test
    void foraDoModoDemonstracaoOCodigoTambemNaoVoltaNaResposta() {
        Map<String, Object> r = service(false).solicitar("cliente7@example.com");

        assertFalse(r.containsKey("codigoDemonstracao"));
        assertEquals(false, r.get("modoDemonstracao"));
    }

    @Test
    void emailInexistenteRecebeAMesmaRespostaSemGerarCodigo() {
        Map<String, Object> existe = service(true).solicitar("cliente7@example.com");
        Map<String, Object> naoExiste = service(true).solicitar("ninguem@example.com");

        assertEquals(existe, naoExiste);
        verify(recuperacoes).save(any());
    }

    @Test
    void codigoCertoTrocaASenhaEEncerraAsSessoes() {
        RecuperacaoSenha valido = codigo("123456", LocalDateTime.now().plusMinutes(10));
        when(recuperacoes.findFirstByUsuario_IdUsuarioAndUsadoFalseOrderByCriadoEmDesc(7))
                .thenReturn(Optional.of(valido));

        service(true).redefinir(pedido("123-456"));

        assertEquals("hash:NovaSenha1", kenji.getSenhaHash());
        assertTrue(valido.getUsado());
        verify(sessoes).encerrarTodas(eq(7));
    }

    @Test
    void codigoVencidoERecusado() {
        when(recuperacoes.findFirstByUsuario_IdUsuarioAndUsadoFalseOrderByCriadoEmDesc(7))
                .thenReturn(Optional.of(codigo("123456", LocalDateTime.now().minusMinutes(1))));

        assertThrows(IllegalArgumentException.class, () -> service(true).redefinir(pedido("123456")));
    }

    @Test
    void cincoErrosBloqueiamOCodigo() {
        RecuperacaoSenha valido = codigo("123456", LocalDateTime.now().plusMinutes(10));
        when(recuperacoes.findFirstByUsuario_IdUsuarioAndUsadoFalseOrderByCriadoEmDesc(7))
                .thenReturn(Optional.of(valido));
        RecuperacaoSenhaService service = service(true);

        for (int i = 0; i < RecuperacaoSenhaService.TENTATIVAS_POR_CODIGO; i++) {
            assertThrows(IllegalArgumentException.class, () -> service.redefinir(pedido("000000")));
        }

        assertTrue(valido.getUsado());
        assertEquals("hash", kenji.getSenhaHash());
    }
}
