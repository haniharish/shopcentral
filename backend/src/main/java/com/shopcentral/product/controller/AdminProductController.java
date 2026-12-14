package com.shopcentral.product.controller;

import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.product.dto.ProductCreateRequest;
import com.shopcentral.product.dto.ProductResponse;
import com.shopcentral.product.dto.ProductStatusUpdateRequest;
import com.shopcentral.product.dto.ProductUpdateRequest;
import com.shopcentral.product.service.ProductCatalogService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/products")
@Tag(name = "Admin Products", description = "Product management endpoints (ADMIN role required)")
public class AdminProductController {

    private final ProductCatalogService productCatalogService;

    public AdminProductController(ProductCatalogService productCatalogService) {
        this.productCatalogService = productCatalogService;
    }

    @GetMapping
    @Operation(summary = "List all products across statuses for administration")
    public ResponseEntity<PagedResponse<ProductResponse>> listAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) ProductStatus status,
            @RequestParam(required = false, defaultValue = "newest") String sort,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return ResponseEntity.ok(productCatalogService.listAdminProducts(search, category, status, sort, page, size));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product details by ID for administration (including DRAFT/ARCHIVED)")
    public ResponseEntity<ProductResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productCatalogService.getAdminProductById(id));
    }

    @PostMapping
    @Operation(summary = "Create a new product and initialize its authoritative inventory record")
    public ResponseEntity<ProductResponse> create(@Valid @RequestBody ProductCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(productCatalogService.createProduct(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update product metadata and pricing (stock managed via inventory endpoint)")
    public ResponseEntity<ProductResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductUpdateRequest request
    ) {
        return ResponseEntity.ok(productCatalogService.updateProduct(id, request));
    }

    @PatchMapping("/{id}/status")
    @Operation(summary = "Update product status (ACTIVE, DRAFT, ARCHIVED)")
    public ResponseEntity<ProductResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody ProductStatusUpdateRequest request
    ) {
        return ResponseEntity.ok(productCatalogService.updateStatus(id, request.status()));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Archive a product to preserve order history integrity")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productCatalogService.deleteOrArchiveProduct(id);
        return ResponseEntity.noContent().build();
    }
}
