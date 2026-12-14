package com.shopcentral.admin.dto;

import java.math.BigDecimal;

public record AdminSalesPointDto(
        String label,
        BigDecimal revenue,
        long orders
) {}
