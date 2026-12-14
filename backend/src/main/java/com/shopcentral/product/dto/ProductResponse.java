package com.shopcentral.product.dto;

import com.shopcentral.common.enums.ProductStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record ProductResponse(
        String id,
        String name,
        String slug,
        String description,
        String shortDescription,
        BigDecimal price,
        BigDecimal originalPrice,
        String categoryId,
        String categoryName,
        String categorySlug,
        int stock,
        String sku,
        List<String> images,
        Instant createdAt,
        ProductStatus status,
        boolean featured,
        String materialOrOrigin,
        List<ProductSpecificationDto> specifications
) {}
