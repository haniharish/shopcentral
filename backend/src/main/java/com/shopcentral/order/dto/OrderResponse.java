package com.shopcentral.order.dto;

import com.shopcentral.common.enums.DeliveryMethod;
import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.common.enums.PaymentMethod;
import com.shopcentral.common.enums.PaymentStatus;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public record OrderResponse(
        String id,
        String orderNumber,
        String userId,
        String customerName,
        String customerEmail,
        OrderStatus status,
        PaymentStatus paymentStatus,
        PaymentMethod paymentMethod,
        DeliveryMethod deliveryMethod,
        List<OrderItemResponse> items,
        ShippingAddressDto shippingAddress,
        BigDecimal subtotal,
        BigDecimal shippingFee,
        BigDecimal discountAmount,
        BigDecimal total,
        Instant createdAt,
        Instant updatedAt,
        String notes
) {}
