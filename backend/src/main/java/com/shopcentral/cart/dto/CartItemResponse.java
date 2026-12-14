package com.shopcentral.cart.dto;

import com.shopcentral.product.dto.ProductResponse;

import java.math.BigDecimal;

public record CartItemResponse(
        String id,
        String productId,
        ProductResponse product,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal lineTotal,
        int availableStock,
        boolean stockAvailable
) {}
