package com.shopcentral.product.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import com.shopcentral.common.enums.ProductStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.util.List;

public record ProductCreateRequest(
        @NotBlank(message = "Product name is required")
        @Size(min = 2, max = 180, message = "Product name must be between 2 and 180 characters")
        String name,

        @Size(max = 200, message = "Slug cannot exceed 200 characters")
        String slug,

        @NotBlank(message = "Product description is required")
        @Size(min = 10, max = 10000, message = "Product description must be at least 10 characters")
        String description,

        @Size(max = 300, message = "Short description cannot exceed 300 characters")
        String shortDescription,

        @NotNull(message = "Category is required")
        Long categoryId,

        @NotNull(message = "Price is required")
        @DecimalMin(value = "0.00", message = "Price must be non-negative")
        BigDecimal price,

        @JsonAlias("compareAtPrice")
        @DecimalMin(value = "0.00", message = "Compare-at price must be non-negative")
        BigDecimal originalPrice,

        @NotNull(message = "Initial stock quantity is required")
        @Min(value = 0, message = "Stock cannot be negative")
        Integer stock,

        @Size(max = 80, message = "SKU cannot exceed 80 characters")
        String sku,

        List<@NotBlank(message = "Image URL cannot be blank") @Size(max = 500) String> images,

        ProductStatus status,

        Boolean featured,

        @Size(max = 160, message = "Material or origin cannot exceed 160 characters")
        String materialOrOrigin,

        @Valid
        List<ProductSpecificationDto> specifications
) {}
