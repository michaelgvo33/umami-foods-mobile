package com.umamifoods.api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.umamifoods.api.dto.AlterarStatusRequest;
import com.umamifoods.api.dto.ClienteResponse;
import com.umamifoods.api.dto.ContatoResponse;
import com.umamifoods.api.dto.PedidoResponse;
import com.umamifoods.api.dto.ProdutoRequest;
import com.umamifoods.api.dto.ProdutoResponse;
import com.umamifoods.api.dto.ResumoAdminResponse;
import com.umamifoods.api.dto.StatusResponse;
import com.umamifoods.api.exception.RegraNegocioException;
import com.umamifoods.api.service.AdminService;
import com.umamifoods.api.service.PedidoService;
import com.umamifoods.api.service.ProdutoService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;
    private final PedidoService pedidoService;
    private final ProdutoService produtoService;

    public AdminController(AdminService adminService, PedidoService pedidoService, ProdutoService produtoService) {
        this.adminService = adminService;
        this.pedidoService = pedidoService;
        this.produtoService = produtoService;
    }

    @GetMapping("/resumo")
    public ResumoAdminResponse resumo() {
        return adminService.resumo();
    }

    @GetMapping("/pedidos")
    public List<PedidoResponse> pedidos(@RequestParam(required = false) String status) {
        return pedidoService.listarTodos(status);
    }

    @PutMapping("/pedidos/{id}/status")
    public PedidoResponse alterarStatus(@PathVariable Integer id, @RequestBody AlterarStatusRequest dados) {
        if (dados == null) {
            throw new RegraNegocioException("Informe o novo status.");
        }
        return pedidoService.alterarStatus(id, dados.getIdStatus(), dados.getStatus(), dados.getObservacao());
    }

    @GetMapping("/status")
    public List<StatusResponse> status() {
        return adminService.listarStatus();
    }

    @GetMapping("/produtos")
    public List<ProdutoResponse> produtos() {
        return produtoService.listarTodos();
    }

    @PostMapping("/produtos")
    public ResponseEntity<ProdutoResponse> criarProduto(@RequestBody ProdutoRequest dados) {
        return ResponseEntity.status(HttpStatus.CREATED).body(produtoService.criar(dados));
    }

    @PutMapping("/produtos/{id}")
    public ProdutoResponse atualizarProduto(@PathVariable Integer id, @RequestBody ProdutoRequest dados) {
        return produtoService.atualizar(id, dados);
    }

    @GetMapping("/clientes")
    public List<ClienteResponse> clientes() {
        return adminService.listarClientes();
    }

    @GetMapping("/contatos")
    public List<ContatoResponse> contatos() {
        return adminService.listarContatos();
    }
}
