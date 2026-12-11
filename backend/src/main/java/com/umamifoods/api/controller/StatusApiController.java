package com.umamifoods.api.controller;

import java.util.Collections;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import com.umamifoods.api.dto.StatusApiResponse;
import com.umamifoods.api.model.Usuario;
import com.umamifoods.api.seguranca.UsuarioLogado;
import com.umamifoods.api.service.StatusApiService;

@RestController
public class StatusApiController {

    private final StatusApiService statusApiService;

    public StatusApiController(StatusApiService statusApiService) {
        this.statusApiService = statusApiService;
    }

    // Rota pública, mas a origem do banco e a lista do que falta nele só aparecem para o ADMIN.
    @GetMapping("/api/status")
    public StatusApiResponse status() {
        StatusApiResponse resposta = statusApiService.verificar();
        Usuario logado = UsuarioLogado.atual();
        if (logado == null || !logado.isAdmin()) {
            resposta.setOrigem(null);
            resposta.setProblemas(Collections.emptyList());
        }
        return resposta;
    }
}
