package com.shopcentral.inventory.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record InventoryAdjustmentRequest(
        @NotNull(message = "Stock quantity is required")
        @Min(value = 0, message = "Stock quantity cannot be negative")
        Integer stock,

        @Size(max = 255, message = "Reason cannot exceed 255 characters")
        String reason,

        @Min(value = 0, message = "Low-stock threshold cannot be negative")
        Integer lowStockThreshold
) {}
