package com.shopcentral.inventory.dto;

import java.time.Instant;

public record InventoryAdjustmentLogResponse(
        String id,
        String productId,
        String productName,
        int previousStock,
        int newStock,
        int delta,
        String reason,
        String updatedBy,
        Instant createdAt
) {}
