package com.shopcentral.admin.dto;

import com.shopcentral.common.enums.Role;

import java.math.BigDecimal;
import java.time.Instant;

public record AdminCustomerSummaryResponse(
        String id,
        String fullName,
        String email,
        String phone,
        Role role,
        boolean enabled,
        long orderCount,
        BigDecimal totalSpent,
        Instant createdAt,
        Instant lastOrderAt
) {}
