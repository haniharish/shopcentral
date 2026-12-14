package com.shopcentral.product.mapper;

import com.shopcentral.product.dto.ProductResponse;
import com.shopcentral.product.dto.ProductSpecificationDto;
import com.shopcentral.product.entity.ProductEntity;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class ProductMapper {

    public ProductResponse toResponse(ProductEntity entity) {
        int availableStock = entity.getInventory() != null ? entity.getInventory().getAvailableQuantity() : 0;
        List<ProductSpecificationDto> specs = entity.getSpecifications().stream()
                .map(s -> new ProductSpecificationDto(s.getLabel(), s.getValue()))
                .toList();

        return new ProductResponse(
                entity.getId() != null ? entity.getId().toString() : null,
                entity.getName(),
                entity.getSlug(),
                entity.getDescription(),
                entity.getShortDescription(),
                entity.getPrice(),
                entity.getCompareAtPrice(),
                entity.getCategory().getId().toString(),
                entity.getCategory().getName(),
                entity.getCategory().getSlug(),
                availableStock,
                entity.getSku(),
                List.copyOf(entity.getImages()),
                entity.getCreatedAt(),
                entity.getStatus(),
                entity.isFeatured(),
                entity.getMaterialOrOrigin(),
                specs
        );
    }
}
