package com.shopcentral.wishlist.controller;

import com.shopcentral.product.dto.ProductResponse;
import com.shopcentral.security.SecurityUtils;
import com.shopcentral.wishlist.dto.AddWishlistItemRequest;
import com.shopcentral.wishlist.service.WishlistService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/wishlist")
@Tag(name = "Wishlist", description = "Persistent customer wishlist endpoints")
public class WishlistController {

    private final WishlistService wishlistService;

    public WishlistController(WishlistService wishlistService) {
        this.wishlistService = wishlistService;
    }

    @GetMapping
    @Operation(summary = "Get saved wishlist products for the current customer")
    public ResponseEntity<List<ProductResponse>> getWishlist() {
        return ResponseEntity.ok(wishlistService.getWishlist(SecurityUtils.requireCurrentUserId()));
    }

    @PostMapping("/items")
    @Operation(summary = "Add an active product to the current customer's wishlist")
    public ResponseEntity<List<ProductResponse>> addItem(@Valid @RequestBody AddWishlistItemRequest request) {
        return ResponseEntity.ok(wishlistService.addItem(SecurityUtils.requireCurrentUserId(), request.productId()));
    }

    @DeleteMapping("/items/{productId}")
    @Operation(summary = "Remove a product from the current customer's wishlist")
    public ResponseEntity<List<ProductResponse>> removeItem(@PathVariable Long productId) {
        return ResponseEntity.ok(wishlistService.removeItem(SecurityUtils.requireCurrentUserId(), productId));
    }
}
