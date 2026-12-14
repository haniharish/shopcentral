package com.shopcentral.order.controller;

import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.order.dto.CheckoutRequest;
import com.shopcentral.order.dto.OrderResponse;
import com.shopcentral.order.service.OrderService;
import com.shopcentral.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/orders")
@Tag(name = "Orders & Checkout", description = "Authenticated customer order placement, history, and cancellation")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    @Operation(summary = "Place an order from the current customer's shopping cart")
    public ResponseEntity<OrderResponse> placeOrder(@Valid @RequestBody CheckoutRequest request) {
        OrderResponse created = orderService.placeOrder(SecurityUtils.requireCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    @Operation(summary = "List paginated order history for the current customer")
    public ResponseEntity<PagedResponse<OrderResponse>> listMyOrders(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(orderService.getCustomerOrders(SecurityUtils.requireCurrentUserId(), page, size));
    }

    @GetMapping("/{idOrOrderNumber}")
    @Operation(summary = "Get a specific order owned by the current customer")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable String idOrOrderNumber) {
        return ResponseEntity.ok(orderService.getCustomerOrder(SecurityUtils.requireCurrentUserId(), idOrOrderNumber));
    }

    @PostMapping("/{id}/cancel")
    @Operation(summary = "Cancel an eligible order and restore inventory")
    public ResponseEntity<OrderResponse> cancelOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.cancelCustomerOrder(SecurityUtils.requireCurrentUserId(), id));
    }
}
