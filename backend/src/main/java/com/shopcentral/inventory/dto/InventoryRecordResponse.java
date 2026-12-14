package com.shopcentral.inventory.dto;

import com.shopcentral.common.enums.StockStatus;

import java.time.Instant;

public record InventoryRecordResponse(
        String productId,
        String productName,
        String sku,
        String categoryName,
        int currentStock,
        int lowStockThreshold,
        StockStatus status,
        Instant lastUpdated
) {}
