package com.shopcentral.category.mapper;

import com.shopcentral.category.dto.CategoryResponse;
import com.shopcentral.category.entity.CategoryEntity;
import org.springframework.stereotype.Component;

@Component
public class CategoryMapper {

    public CategoryResponse toResponse(CategoryEntity entity, long productCount) {
        return new CategoryResponse(
                entity.getId() != null ? entity.getId().toString() : null,
                entity.getName(),
                entity.getSlug(),
                entity.getDescription(),
                entity.getImageUrl(),
                entity.isActive(),
                entity.isFeatured(),
                productCount,
                entity.getCreatedAt()
        );
    }
}
