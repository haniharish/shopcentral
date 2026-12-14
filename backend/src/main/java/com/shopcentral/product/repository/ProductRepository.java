package com.shopcentral.product.repository;

import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.product.entity.ProductEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.lang.NonNull;
import org.springframework.lang.Nullable;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<ProductEntity, Long>, JpaSpecificationExecutor<ProductEntity> {

    @Override
    @EntityGraph(attributePaths = {"category", "inventory"})
    @NonNull
    Page<ProductEntity> findAll(@Nullable Specification<ProductEntity> spec, @NonNull Pageable pageable);

    @EntityGraph(attributePaths = {"category", "inventory"})
    @Query("SELECT p FROM ProductEntity p WHERE p.id = :id")
    Optional<ProductEntity> findDetailedById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"category", "inventory"})
    @Query("SELECT p FROM ProductEntity p WHERE p.id = :id AND p.status = :status AND p.category.active = true")
    Optional<ProductEntity> findPublicById(@Param("id") Long id, @Param("status") ProductStatus status);

    @EntityGraph(attributePaths = {"category", "inventory"})
    @Query("SELECT p FROM ProductEntity p WHERE p.slug = :slug AND p.status = :status AND p.category.active = true")
    Optional<ProductEntity> findPublicBySlug(@Param("slug") String slug, @Param("status") ProductStatus status);

    boolean existsBySkuIgnoreCase(String sku);

    boolean existsBySkuIgnoreCaseAndIdNot(String sku, Long id);

    boolean existsBySlugIgnoreCase(String slug);

    boolean existsBySlugIgnoreCaseAndIdNot(String slug, Long id);

    boolean existsByCategoryId(Long categoryId);

    long countByStatus(ProductStatus status);

    @Query("SELECT p.category.id, COUNT(p) FROM ProductEntity p WHERE p.status = :status GROUP BY p.category.id")
    List<Object[]> countGroupedByCategoryAndStatus(@Param("status") ProductStatus status);

    @Query("SELECT p.category.id, COUNT(p) FROM ProductEntity p GROUP BY p.category.id")
    List<Object[]> countGroupedByCategory();
}
