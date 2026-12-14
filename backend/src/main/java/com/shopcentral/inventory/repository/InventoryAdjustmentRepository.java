package com.shopcentral.inventory.repository;

import com.shopcentral.inventory.dto.InventoryAdjustmentLogResponse;
import com.shopcentral.inventory.entity.InventoryAdjustmentEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface InventoryAdjustmentRepository extends JpaRepository<InventoryAdjustmentEntity, Long> {

    @Query("""
            SELECT new com.shopcentral.inventory.dto.InventoryAdjustmentLogResponse(
                CAST(a.id AS string),
                CAST(a.product.id AS string),
                a.product.name,
                a.previousStock,
                a.newStock,
                a.delta,
                a.reason,
                a.updatedBy,
                a.createdAt
            )
            FROM InventoryAdjustmentEntity a
            ORDER BY a.createdAt DESC, a.id DESC
            """)
    Page<InventoryAdjustmentLogResponse> findAllLogs(Pageable pageable);
}
