package com.umamifoods.api.service;

import com.umamifoods.api.model.Categoria;
import com.umamifoods.api.model.Endereco;
import com.umamifoods.api.model.Produto;
import com.umamifoods.api.model.StatusPedido;
import com.umamifoods.api.model.Usuario;

final class Fabrica {

    private Fabrica() {
    }

    static Usuario usuario(int id) {
        Usuario u = new Usuario();
        u.setIdUsuario(id);
        u.setNome("Cliente " + id);
        u.setEmail("cliente" + id + "@example.com");
        u.setAtivo(true);
        u.setPapel("CLIENTE");
        u.setSenhaHash("hash");
        return u;
    }

    static Produto produto(int id, double preco, Double promocional, int estoque) {
        Categoria c = new Categoria();
        c.setIdCategoria(1);
        c.setNome("Arroz e Nori");
        Produto p = new Produto();
        p.setIdProduto(id);
        p.setNome("Produto " + id);
        p.setPreco(preco);
        p.setPrecoPromocional(promocional);
        p.setEstoque(estoque);
        p.setAtivo(true);
        p.setDestaque(promocional != null);
        p.setCategoria(c);
        p.setImagem("https://images.unsplash.com/photo-" + id);
        return p;
    }

    static Endereco endereco(int id, Usuario dono) {
        Endereco e = new Endereco();
        e.setIdEndereco(id);
        e.setUsuario(dono);
        e.setCep("20040020");
        e.setLogradouro("Rua da Assembleia");
        e.setNumero("120");
        e.setBairro("Centro");
        e.setCidade("Rio de Janeiro");
        e.setEstado("RJ");
        e.setPrincipal(true);
        return e;
    }

    static StatusPedido status(int id, String nome) {
        StatusPedido s = new StatusPedido();
        s.setIdStatus(id);
        s.setNome(nome);
        return s;
    }
}
