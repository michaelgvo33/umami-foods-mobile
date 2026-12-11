package com.umamifoods.api.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.umamifoods.api.model.StatusPedido;

public interface StatusPedidoRepository extends JpaRepository<StatusPedido, Integer> {

    Optional<StatusPedido> findFirstByOrderByIdStatusAsc();

    Optional<StatusPedido> findFirstByNomeIgnoreCase(String nome);
}
