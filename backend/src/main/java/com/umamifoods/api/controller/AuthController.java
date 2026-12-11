package com.umamifoods.api.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.umamifoods.api.dto.CadastroRequest;
import com.umamifoods.api.dto.LoginRequest;
import com.umamifoods.api.dto.LoginResponse;
import com.umamifoods.api.dto.RecuperarSenhaRequest;
import com.umamifoods.api.dto.RedefinirSenhaRequest;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.service.AuthService;
import com.umamifoods.api.service.RecuperacaoSenhaService;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final RecuperacaoSenhaService recuperacaoSenhaService;

    public AuthController(AuthService authService, RecuperacaoSenhaService recuperacaoSenhaService) {
        this.authService = authService;
        this.recuperacaoSenhaService = recuperacaoSenhaService;
    }

    @PostMapping("/cadastro")
    public ResponseEntity<String> cadastrar(@RequestBody CadastroRequest dados) {
        Usuario usuario = authService.cadastrarUsuario(dados);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body("Usuário cadastrado com sucesso! ID: " + usuario.getIdUsuario());
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest dados) {
        return ResponseEntity.ok(authService.autenticarUsuario(dados));
    }

    @PostMapping("/logout")
    public ResponseEntity<Map<String, String>> logout() {
        authService.sair();
        return ResponseEntity.ok(Map.of("mensagem", "Sessão encerrada."));
    }

    @PostMapping("/recuperar-senha")
    public ResponseEntity<Map<String, Object>> recuperarSenha(@RequestBody RecuperarSenhaRequest dados) {
        return ResponseEntity.ok(recuperacaoSenhaService.solicitar(dados == null ? null : dados.getEmail()));
    }

    @PostMapping("/redefinir-senha")
    public ResponseEntity<Map<String, String>> redefinirSenha(@RequestBody RedefinirSenhaRequest dados) {
        recuperacaoSenhaService.redefinir(dados);
        return ResponseEntity.ok(Map.of("mensagem", "Senha alterada! Entre com a nova senha."));
    }
}
