package com.umamifoods.api.repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.umamifoods.api.model.Sessao;

public interface SessaoRepository extends JpaRepository<Sessao, Integer> {

    Optional<Sessao> findByTokenHash(String tokenHash);

    @Modifying
    @Query("DELETE FROM Sessao s WHERE s.usuario.idUsuario = :idUsuario")
    int apagarDoUsuario(@Param("idUsuario") Integer idUsuario);

    @Modifying
    @Query("DELETE FROM Sessao s WHERE s.usuario.idUsuario = :idUsuario AND s.tokenHash <> :tokenHash")
    int apagarDoUsuarioExceto(@Param("idUsuario") Integer idUsuario, @Param("tokenHash") String tokenHash);

    @Modifying
    @Query("DELETE FROM Sessao s WHERE s.expiraEm < :agora")
    int apagarVencidas(@Param("agora") LocalDateTime agora);
}
