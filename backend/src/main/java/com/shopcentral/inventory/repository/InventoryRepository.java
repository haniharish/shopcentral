package com.shopcentral.inventory.repository;

import com.shopcentral.inventory.entity.InventoryEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface InventoryRepository extends JpaRepository<InventoryEntity, Long> {

    @EntityGraph(attributePaths = {"product", "product.category"})
    Optional<InventoryEntity> findByProductId(Long productId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM InventoryEntity i WHERE i.product.id = :productId")
    Optional<InventoryEntity> findByProductIdForUpdate(@Param("productId") Long productId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT i FROM InventoryEntity i WHERE i.product.id IN :productIds ORDER BY i.product.id ASC")
    List<InventoryEntity> findAllByProductIdInOrderByProductIdAsc(@Param("productIds") Collection<Long> productIds);

    @Query("""
            SELECT i FROM InventoryEntity i
            JOIN FETCH i.product p
            JOIN FETCH p.category c
            WHERE (:search IS NULL OR :search = ''
                   OR LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(c.name) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<InventoryEntity> searchInventory(@Param("search") String search, Pageable pageable);

    @Query("SELECT COUNT(i) FROM InventoryEntity i WHERE i.availableQuantity <= i.lowStockThreshold")
    long countLowStockItems();
}
