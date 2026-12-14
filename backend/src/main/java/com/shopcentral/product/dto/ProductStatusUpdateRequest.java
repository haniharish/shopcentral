package com.shopcentral.product.dto;

import com.shopcentral.common.enums.ProductStatus;
import jakarta.validation.constraints.NotNull;

public record ProductStatusUpdateRequest(
        @NotNull(message = "Status is required")
        ProductStatus status
) {}
