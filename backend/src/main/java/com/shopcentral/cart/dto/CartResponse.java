package com.shopcentral.cart.dto;

import java.math.BigDecimal;
import java.util.List;

public record CartResponse(
        String id,
        List<CartItemResponse> items,
        BigDecimal subtotal,
        int itemCount,
        BigDecimal shippingEstimate,
        BigDecimal total
) {}
