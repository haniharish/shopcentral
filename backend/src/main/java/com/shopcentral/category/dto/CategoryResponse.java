package com.shopcentral.category.dto;

import java.time.Instant;

public record CategoryResponse(
        String id,
        String name,
        String slug,
        String description,
        String imageUrl,
        boolean active,
        boolean featured,
        long productCount,
        Instant createdAt
) {}
