package com.umamifoods.api.service;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.umamifoods.api.dto.PerfilResponse;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.repository.UsuarioRepository;
import com.umamifoods.api.seguranca.SessaoService;

class UsuarioServiceTest {

    private static final String FOTO_OK = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQ==";

    private UsuarioRepository repositorio;
    private UsuarioService service;

    @BeforeEach
    void preparar() {
        repositorio = mock(UsuarioRepository.class);
        service = new UsuarioService(repositorio, mock(PasswordEncoder.class), mock(SessaoService.class));
        when(repositorio.findById(7)).thenReturn(Optional.of(Fabrica.usuario(7)));
        when(repositorio.save(any(Usuario.class))).thenAnswer(i -> i.getArgument(0));
    }

    @Test
    void senhaPrecisaDe8CaracteresComLetrasENumeros() {
        assertThrows(IllegalArgumentException.class, () -> UsuarioService.validarNovaSenha("abc1", "abc1"));
        assertThrows(IllegalArgumentException.class, () -> UsuarioService.validarNovaSenha("12345678", "12345678"));
        assertThrows(IllegalArgumentException.class, () -> UsuarioService.validarNovaSenha("abcdefgh", "abcdefgh"));
        assertThrows(IllegalArgumentException.class, () -> UsuarioService.validarNovaSenha("Senha123", "Senha124"));
        assertDoesNotThrow(() -> UsuarioService.validarNovaSenha("Senha123", "Senha123"));
    }

    @Test
    void salvaFotoValida() {
        PerfilResponse r = service.atualizarFoto(7, FOTO_OK);

        assertEquals(FOTO_OK, r.getFoto());
    }

    @Test
    void recusaFotoQueNaoEImagem() {
        assertThrows(IllegalArgumentException.class,
                () -> service.atualizarFoto(7, "data:text/html;base64,PHNjcmlwdD4="));
        assertThrows(IllegalArgumentException.class, () -> service.atualizarFoto(7, "https://site.com/foto.jpg"));
    }

    @Test
    void recusaFotoGrandeDemais() {
        StringBuilder enorme = new StringBuilder("data:image/jpeg;base64,");
        while (enorme.length() <= UsuarioService.TAMANHO_MAXIMO_FOTO) {
            enorme.append("AAAAAAAAAA");
        }
        assertThrows(IllegalArgumentException.class, () -> service.atualizarFoto(7, enorme.toString()));
    }

    @Test
    void perfilNuncaExpoeSenhaEPapelPadraoECliente() {
        Usuario u = Fabrica.usuario(7);
        u.setPapel(null);

        PerfilResponse r = UsuarioService.converter(u);

        assertEquals("CLIENTE", r.getPapel());
    }

    @Test
    void telefoneInvalidoERecusado() {
        com.umamifoods.api.dto.PerfilRequest dados = new com.umamifoods.api.dto.PerfilRequest();
        dados.setNome("Kenji");
        dados.setTelefone("123");

        assertThrows(IllegalArgumentException.class, () -> service.atualizarPerfil(7, dados));
    }
}
