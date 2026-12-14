package com.shopcentral.category.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CategoryRequest(
        @NotBlank(message = "Category name is required")
        @Size(min = 2, max = 100, message = "Category name must be between 2 and 100 characters")
        String name,

        @Size(max = 120, message = "Category slug cannot exceed 120 characters")
        String slug,

        @NotBlank(message = "Category description is required")
        @Size(min = 3, max = 500, message = "Category description must be between 3 and 500 characters")
        String description,

        @Size(max = 500, message = "Image URL cannot exceed 500 characters")
        String imageUrl,

        Boolean active,

        Boolean featured
) {}
