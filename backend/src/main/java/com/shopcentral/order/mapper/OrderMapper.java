package com.shopcentral.order.mapper;

import com.shopcentral.order.dto.OrderItemResponse;
import com.shopcentral.order.dto.OrderResponse;
import com.shopcentral.order.dto.ShippingAddressDto;
import com.shopcentral.order.entity.OrderEntity;
import com.shopcentral.order.entity.OrderItemEntity;
import com.shopcentral.order.entity.ShippingAddressEmbeddable;
import org.springframework.stereotype.Component;

@Component
public class OrderMapper {

    public OrderResponse toResponse(OrderEntity entity) {
        ShippingAddressEmbeddable addr = entity.getShippingAddress();
        ShippingAddressDto shippingDto = new ShippingAddressDto(
                addr.getFullName(),
                addr.getEmail(),
                addr.getPhone(),
                addr.getAddressLine1(),
                addr.getAddressLine2(),
                addr.getCity(),
                addr.getState(),
                addr.getPostalCode(),
                addr.getCountry()
        );

        return new OrderResponse(
                entity.getId() != null ? entity.getId().toString() : null,
                entity.getOrderNumber(),
                entity.getUser().getId().toString(),
                entity.getCustomerName(),
                entity.getCustomerEmail(),
                entity.getStatus(),
                entity.getPaymentStatus(),
                entity.getPaymentMethod(),
                entity.getDeliveryMethod(),
                entity.getItems().stream().map(this::toItemResponse).toList(),
                shippingDto,
                entity.getSubtotal(),
                entity.getShippingFee(),
                entity.getDiscountAmount(),
                entity.getTotalAmount(),
                entity.getCreatedAt(),
                entity.getUpdatedAt(),
                entity.getCustomerNotes()
        );
    }

    private OrderItemResponse toItemResponse(OrderItemEntity item) {
        return new OrderItemResponse(
                item.getId() != null ? item.getId().toString() : null,
                item.getProduct() != null ? item.getProduct().getId().toString() : null,
                item.getProductNameSnapshot(),
                item.getProductSlugSnapshot(),
                item.getProductSkuSnapshot(),
                item.getProductImageSnapshot(),
                item.getQuantity(),
                item.getUnitPriceSnapshot(),
                item.getLineTotal()
        );
    }
}
