package com.umamifoods.api.repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import jakarta.persistence.LockModeType;


import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.umamifoods.api.model.Pedido;

public interface PedidoRepository extends JpaRepository<Pedido, Integer> {

    List<Pedido> findByUsuario_IdUsuarioOrderByDataPedidoDesc(Integer idUsuario);

    List<Pedido> findAllByOrderByDataPedidoDesc();

    List<Pedido> findByStatus_NomeIgnoreCaseOrderByDataPedidoDesc(String nomeStatus);

    List<Pedido> findByDataPedidoGreaterThanEqual(LocalDateTime inicio);

    boolean existsByEndereco_IdEndereco(Integer idEndereco);

    List<Pedido> findTop5ByOrderByDataPedidoDesc();

    // Trava o pedido (SELECT ... FOR UPDATE): dois cancelamentos ao mesmo tempo não devolvem o estoque em dobro.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Pedido p WHERE p.idPedido = :id")
    Optional<Pedido> travarPorId(@Param("id") Integer id);
}
