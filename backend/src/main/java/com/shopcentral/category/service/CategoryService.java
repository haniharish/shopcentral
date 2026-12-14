package com.shopcentral.category.service;

import com.shopcentral.category.dto.CategoryRequest;
import com.shopcentral.category.dto.CategoryResponse;
import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.category.mapper.CategoryMapper;
import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.exception.BadRequestException;
import com.shopcentral.common.exception.ConflictException;
import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.common.util.SlugUtils;
import com.shopcentral.product.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CategoryMapper categoryMapper;

    public CategoryService(
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            CategoryMapper categoryMapper
    ) {
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.categoryMapper = categoryMapper;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listActiveCategories() {
        Map<Long, Long> counts = toCountMap(productRepository.countGroupedByCategoryAndStatus(ProductStatus.ACTIVE));
        return categoryRepository.findByActiveTrueOrderByNameAsc().stream()
                .map(cat -> categoryMapper.toResponse(cat, counts.getOrDefault(cat.getId(), 0L)))
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoryResponse getActiveCategory(Long id) {
        CategoryEntity category = categoryRepository.findByIdAndActiveTrue(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        Map<Long, Long> counts = toCountMap(productRepository.countGroupedByCategoryAndStatus(ProductStatus.ACTIVE));
        return categoryMapper.toResponse(category, counts.getOrDefault(category.getId(), 0L));
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listAllCategoriesForAdmin() {
        Map<Long, Long> counts = toCountMap(productRepository.countGroupedByCategory());
        return categoryRepository.findAllByOrderByNameAsc().stream()
                .map(cat -> categoryMapper.toResponse(cat, counts.getOrDefault(cat.getId(), 0L)))
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(CategoryRequest request) {
        String cleanName = request.name().trim();
        String slug = resolveSlug(request.slug(), cleanName);

        if (categoryRepository.existsByNameIgnoreCase(cleanName)) {
            throw new ConflictException("CATEGORY_NAME_EXISTS", "A category with this name already exists.");
        }
        if (categoryRepository.existsBySlugIgnoreCase(slug)) {
            throw new ConflictException("CATEGORY_SLUG_EXISTS", "A category with this slug already exists.");
        }

        CategoryEntity entity = new CategoryEntity();
        entity.setName(cleanName);
        entity.setSlug(slug);
        entity.setDescription(request.description().trim());
        entity.setImageUrl(normalizeOptional(request.imageUrl()));
        entity.setActive(request.active() == null || request.active());
        entity.setFeatured(Boolean.TRUE.equals(request.featured()));

        CategoryEntity saved = categoryRepository.save(entity);
        return categoryMapper.toResponse(saved, 0L);
    }

    @Transactional
    public CategoryResponse updateCategory(Long id, CategoryRequest request) {
        CategoryEntity entity = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        String cleanName = request.name().trim();
        String slug = resolveSlug(request.slug(), cleanName);

        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(cleanName, id)) {
            throw new ConflictException("CATEGORY_NAME_EXISTS", "A category with this name already exists.");
        }
        if (categoryRepository.existsBySlugIgnoreCaseAndIdNot(slug, id)) {
            throw new ConflictException("CATEGORY_SLUG_EXISTS", "A category with this slug already exists.");
        }

        entity.setName(cleanName);
        entity.setSlug(slug);
        entity.setDescription(request.description().trim());
        if (request.imageUrl() != null) {
            entity.setImageUrl(normalizeOptional(request.imageUrl()));
        }
        if (request.active() != null) {
            entity.setActive(request.active());
        }
        if (request.featured() != null) {
            entity.setFeatured(request.featured());
        }

        CategoryEntity saved = categoryRepository.save(entity);
        Map<Long, Long> counts = toCountMap(productRepository.countGroupedByCategory());
        return categoryMapper.toResponse(saved, counts.getOrDefault(saved.getId(), 0L));
    }

    @Transactional
    public void deleteCategory(Long id) {
        CategoryEntity entity = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));
        if (productRepository.existsByCategoryId(id)) {
            throw new ConflictException(
                    "CATEGORY_IN_USE",
                    "Cannot delete category while products are assigned to it. Reassign or archive products first."
            );
        }
        categoryRepository.delete(entity);
    }

    private String resolveSlug(String providedSlug, String fallbackName) {
        String candidate = (providedSlug != null && !providedSlug.isBlank())
                ? SlugUtils.slugify(providedSlug)
                : SlugUtils.slugify(fallbackName);
        if (candidate.isEmpty()) {
            throw new BadRequestException("INVALID_SLUG", "Unable to derive a valid slug from category name.");
        }
        return candidate;
    }

    private String normalizeOptional(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private Map<Long, Long> toCountMap(List<Object[]> rows) {
        Map<Long, Long> map = new HashMap<>();
        for (Object[] row : rows) {
            map.put((Long) row[0], (Long) row[1]);
        }
        return map;
    }
}
