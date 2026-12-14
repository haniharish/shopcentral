package com.shopcentral.inventory.repository;

import com.shopcentral.inventory.entity.InventoryEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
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

    @Modifying(flushAutomatically = true)
    @Query("""
            UPDATE InventoryEntity i
            SET i.availableQuantity = i.availableQuantity - :qty,
                i.version = i.version + 1,
                i.updatedAt = :now
            WHERE i.product.id = :productId AND i.availableQuantity >= :qty
            """)
    int decrementStockIfAvailable(@Param("productId") Long productId, @Param("qty") int qty, @Param("now") Instant now);

    @Modifying(flushAutomatically = true)
    @Query("""
            UPDATE InventoryEntity i
            SET i.availableQuantity = i.availableQuantity + :qty,
                i.version = i.version + 1,
                i.updatedAt = :now
            WHERE i.product.id = :productId
            """)
    int incrementStock(@Param("productId") Long productId, @Param("qty") int qty, @Param("now") Instant now);

    @Query("SELECT i.availableQuantity FROM InventoryEntity i WHERE i.product.id = :productId")
    Optional<Integer> findAvailableQuantityByProductId(@Param("productId") Long productId);

    @Query("SELECT i.product.name FROM InventoryEntity i WHERE i.product.id = :productId")
    Optional<String> findProductNameByProductId(@Param("productId") Long productId);

    @EntityGraph(attributePaths = {"product", "product.category"})
    @Query("""
            SELECT i FROM InventoryEntity i
            WHERE (:search IS NULL OR :search = ''
                   OR LOWER(i.product.name) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(i.product.sku) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(i.product.category.name) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<InventoryEntity> searchInventory(@Param("search") String search, Pageable pageable);

    @Query("SELECT COUNT(i) FROM InventoryEntity i WHERE i.availableQuantity <= i.lowStockThreshold")
    long countLowStockItems();
}
