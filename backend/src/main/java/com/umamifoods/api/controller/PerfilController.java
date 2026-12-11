package com.umamifoods.api.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.umamifoods.api.dto.AlterarSenhaRequest;
import com.umamifoods.api.dto.FotoRequest;
import com.umamifoods.api.dto.PerfilRequest;
import com.umamifoods.api.dto.PerfilResponse;
import com.umamifoods.api.service.UsuarioService;

@RestController
@RequestMapping("/api/perfil")
public class PerfilController {

    private final UsuarioService usuarioService;

    public PerfilController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @GetMapping("/{idUsuario}")
    public PerfilResponse buscar(@PathVariable Integer idUsuario) {
        return usuarioService.buscarPerfil(idUsuario);
    }

    @PutMapping("/{idUsuario}")
    public PerfilResponse atualizar(@PathVariable Integer idUsuario, @RequestBody PerfilRequest dados) {
        return usuarioService.atualizarPerfil(idUsuario, dados);
    }

    @PutMapping("/{idUsuario}/foto")
    public PerfilResponse atualizarFoto(@PathVariable Integer idUsuario, @RequestBody FotoRequest dados) {
        return usuarioService.atualizarFoto(idUsuario, dados == null ? null : dados.getFoto());
    }

    @DeleteMapping("/{idUsuario}/foto")
    public PerfilResponse removerFoto(@PathVariable Integer idUsuario) {
        return usuarioService.removerFoto(idUsuario);
    }

    @PutMapping("/{idUsuario}/senha")
    public ResponseEntity<Map<String, String>> alterarSenha(@PathVariable Integer idUsuario,
            @RequestBody AlterarSenhaRequest dados) {
        usuarioService.alterarSenha(idUsuario, dados);
        return ResponseEntity.ok(Map.of("mensagem", "Senha alterada com sucesso."));
    }
}
