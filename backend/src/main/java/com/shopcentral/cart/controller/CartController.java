package com.shopcentral.cart.controller;

import com.shopcentral.cart.dto.AddCartItemRequest;
import com.shopcentral.cart.dto.CartResponse;
import com.shopcentral.cart.dto.UpdateCartItemRequest;
import com.shopcentral.cart.service.CartService;
import com.shopcentral.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/cart")
@Tag(name = "Shopping Cart", description = "Persistent shopping cart for authenticated customers")
public class CartController {

    private final CartService cartService;

    public CartController(CartService cartService) {
        this.cartService = cartService;
    }

    @GetMapping
    @Operation(summary = "Get the current customer's shopping cart with server-calculated totals")
    public ResponseEntity<CartResponse> getCart() {
        return ResponseEntity.ok(cartService.getCart(SecurityUtils.requireCurrentUserId()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add a product to the cart or increment its quantity")
    public ResponseEntity<CartResponse> addItem(@Valid @RequestBody AddCartItemRequest request) {
        return ResponseEntity.ok(cartService.addItem(SecurityUtils.requireCurrentUserId(), request));
    }

    @PatchMapping("/items/{itemId}")
    @Operation(summary = "Update the quantity of an existing cart item")
    public ResponseEntity<CartResponse> updateItem(
            @PathVariable Long itemId,
            @Valid @RequestBody UpdateCartItemRequest request
    ) {
        return ResponseEntity.ok(cartService.updateItem(SecurityUtils.requireCurrentUserId(), itemId, request));
    }

    @DeleteMapping("/items/{itemId}")
    @Operation(summary = "Remove a specific item from the cart")
    public ResponseEntity<CartResponse> removeItem(@PathVariable Long itemId) {
        return ResponseEntity.ok(cartService.removeItem(SecurityUtils.requireCurrentUserId(), itemId));
    }

    @DeleteMapping
    @Operation(summary = "Clear all items from the current customer's cart")
    public ResponseEntity<CartResponse> clearCart() {
        return ResponseEntity.ok(cartService.clearCart(SecurityUtils.requireCurrentUserId()));
    }
}
