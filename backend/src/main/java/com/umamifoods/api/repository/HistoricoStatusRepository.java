package com.umamifoods.api.repository;

import java.util.Collection;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.umamifoods.api.model.HistoricoStatus;

public interface HistoricoStatusRepository extends JpaRepository<HistoricoStatus, Integer> {

    List<HistoricoStatus> findByPedido_IdPedidoOrderByDataAlteracaoAsc(Integer idPedido);

    List<HistoricoStatus> findByPedido_IdPedidoInOrderByDataAlteracaoAsc(Collection<Integer> idsPedidos);
}
