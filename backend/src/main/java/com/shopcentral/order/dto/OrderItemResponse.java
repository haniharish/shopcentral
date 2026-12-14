package com.shopcentral.order.dto;

import java.math.BigDecimal;

public record OrderItemResponse(
        String id,
        String productId,
        String productName,
        String productSlug,
        String productSku,
        String productImage,
        int quantity,
        BigDecimal unitPriceSnapshot,
        BigDecimal lineTotal
) {}
