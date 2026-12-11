package com.umamifoods.api.repository;

import java.util.Collection;
import java.util.List;

import jakarta.persistence.LockModeType;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.umamifoods.api.model.Produto;

public interface ProdutoRepository extends JpaRepository<Produto, Integer> {

    List<Produto> findByAtivoTrue();

    List<Produto> findByCategoria_IdCategoriaAndAtivoTrue(Integer idCategoria);

    List<Produto> findByDestaqueTrueAndAtivoTrue();

    List<Produto> findAllByOrderByNomeAsc();

    List<Produto> findByAtivoTrueAndNomeContainingIgnoreCase(String trecho);

    List<Produto> findByAtivoTrueAndEstoqueLessThanEqualOrderByEstoqueAsc(Integer limite);

    long countByAtivoTrue();

    // Trava (SELECT ... FOR UPDATE) os produtos de um pedido, sempre na mesma ordem (id):
    // evita deadlock entre compras simultâneas e venda acima do estoque.
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Produto p WHERE p.idProduto IN :ids ORDER BY p.idProduto")
    List<Produto> travarParaAtualizar(@Param("ids") Collection<Integer> ids);
}
