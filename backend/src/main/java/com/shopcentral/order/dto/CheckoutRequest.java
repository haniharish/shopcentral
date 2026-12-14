package com.shopcentral.order.dto;

import com.shopcentral.common.enums.DeliveryMethod;
import com.shopcentral.common.enums.PaymentMethod;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record CheckoutRequest(
        Long savedAddressId,

        @Valid
        ShippingAddressDto shippingAddress,

        DeliveryMethod deliveryMethod,

        @NotNull(message = "Payment method is required")
        PaymentMethod paymentMethod,

        @Size(max = 40, message = "Promo code cannot exceed 40 characters")
        String promoCode,

        @Size(max = 1000, message = "Notes cannot exceed 1000 characters")
        String notes
) {}
