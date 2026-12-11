package com.umamifoods.api.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.umamifoods.api.model.ItemPedido;

public interface ItemPedidoRepository extends JpaRepository<ItemPedido, Integer> {

    List<ItemPedido> findByPedido_IdPedido(Integer idPedido);

    // Itens de vários pedidos em uma consulta só (listas de pedidos sem o problema N+1)
    List<ItemPedido> findByPedido_IdPedidoIn(Collection<Integer> idsPedidos);
}
