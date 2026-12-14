package com.shopcentral.product.repository;

import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.inventory.entity.InventoryEntity;
import com.shopcentral.product.entity.ProductEntity;
import jakarta.persistence.criteria.Join;
import jakarta.persistence.criteria.JoinType;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.Locale;

public final class ProductSpecifications {

    private ProductSpecifications() {
    }

    public static Specification<ProductEntity> isPubliclyVisible() {
        return (root, query, cb) -> {
            Join<ProductEntity, CategoryEntity> category = root.join("category", JoinType.INNER);
            return cb.and(
                    cb.equal(root.get("status"), ProductStatus.ACTIVE),
                    cb.isTrue(category.get("active"))
            );
        };
    }

    public static Specification<ProductEntity> hasStatus(ProductStatus status) {
        return (root, query, cb) -> status == null ? cb.conjunction() : cb.equal(root.get("status"), status);
    }

    public static Specification<ProductEntity> search(String search) {
        return (root, query, cb) -> {
            if (search == null || search.isBlank()) {
                return cb.conjunction();
            }
            String pattern = "%" + search.trim().toLowerCase(Locale.ROOT) + "%";
            Join<ProductEntity, CategoryEntity> category = root.join("category", JoinType.LEFT);
            return cb.or(
                    cb.like(cb.lower(root.get("name")), pattern),
                    cb.like(cb.lower(root.get("shortDescription")), pattern),
                    cb.like(cb.lower(root.get("description")), pattern),
                    cb.like(cb.lower(root.get("sku")), pattern),
                    cb.like(cb.lower(category.get("name")), pattern)
            );
        };
    }

    public static Specification<ProductEntity> inCategory(String categoryIdOrSlug) {
        return (root, query, cb) -> {
            if (categoryIdOrSlug == null || categoryIdOrSlug.isBlank() || "all".equalsIgnoreCase(categoryIdOrSlug.trim())) {
                return cb.conjunction();
            }
            String trimmed = categoryIdOrSlug.trim();
            Join<ProductEntity, CategoryEntity> category = root.join("category", JoinType.INNER);
            try {
                Long id = Long.parseLong(trimmed);
                return cb.equal(category.get("id"), id);
            } catch (NumberFormatException ignored) {
                return cb.equal(cb.lower(category.get("slug")), trimmed.toLowerCase(Locale.ROOT));
            }
        };
    }

    public static Specification<ProductEntity> minPrice(BigDecimal minPrice) {
        return (root, query, cb) -> minPrice == null ? cb.conjunction() : cb.greaterThanOrEqualTo(root.get("price"), minPrice);
    }

    public static Specification<ProductEntity> maxPrice(BigDecimal maxPrice) {
        return (root, query, cb) -> maxPrice == null ? cb.conjunction() : cb.lessThanOrEqualTo(root.get("price"), maxPrice);
    }

    public static Specification<ProductEntity> isFeatured(Boolean featured) {
        return (root, query, cb) -> Boolean.TRUE.equals(featured) ? cb.isTrue(root.get("featured")) : cb.conjunction();
    }

    public static Specification<ProductEntity> inStockOnly(Boolean inStockOnly) {
        return (root, query, cb) -> {
            if (!Boolean.TRUE.equals(inStockOnly)) {
                return cb.conjunction();
            }
            Join<ProductEntity, InventoryEntity> inventory = root.join("inventory", JoinType.INNER);
            return cb.greaterThan(inventory.get("availableQuantity"), 0);
        };
    }
}
