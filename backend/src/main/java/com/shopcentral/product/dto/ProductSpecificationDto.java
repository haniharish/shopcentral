package com.shopcentral.product.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ProductSpecificationDto(
        @NotBlank(message = "Specification label is required")
        @Size(max = 100)
        String label,

        @NotBlank(message = "Specification value is required")
        @Size(max = 255)
        String value
) {}
