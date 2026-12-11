package com.umamifoods.api.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.umamifoods.api.model.RecuperacaoSenha;

public interface RecuperacaoSenhaRepository extends JpaRepository<RecuperacaoSenha, Integer> {

    Optional<RecuperacaoSenha> findFirstByUsuario_IdUsuarioAndUsadoFalseOrderByCriadoEmDesc(Integer idUsuario);

    List<RecuperacaoSenha> findByUsuario_IdUsuarioAndUsadoFalse(Integer idUsuario);
}
