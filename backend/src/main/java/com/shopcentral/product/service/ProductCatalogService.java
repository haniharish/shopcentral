package com.shopcentral.product.service;

import com.shopcentral.cart.repository.CartItemRepository;
import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.exception.BadRequestException;
import com.shopcentral.common.exception.ConflictException;
import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.common.util.SlugUtils;
import com.shopcentral.config.AppProperties;
import com.shopcentral.inventory.entity.InventoryEntity;
import com.shopcentral.product.dto.ProductCreateRequest;
import com.shopcentral.product.dto.ProductResponse;
import com.shopcentral.product.dto.ProductSpecificationDto;
import com.shopcentral.product.dto.ProductUpdateRequest;
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.product.entity.ProductSpecificationEmbeddable;
import com.shopcentral.product.mapper.ProductMapper;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.product.repository.ProductSpecifications;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class ProductCatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductMapper productMapper;
    private final AppProperties appProperties;

    public ProductCatalogService(
            ProductRepository productRepository,
            CategoryRepository categoryRepository,
            CartItemRepository cartItemRepository,
            ProductMapper productMapper,
            AppProperties appProperties
    ) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.cartItemRepository = cartItemRepository;
        this.productMapper = productMapper;
        this.appProperties = appProperties;
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> searchPublicProducts(
            String search,
            String category,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Boolean featured,
            Boolean inStockOnly,
            String sort,
            int page,
            int size
    ) {
        validatePriceRange(minPrice, maxPrice);
        Pageable pageable = buildPageable(page, size, sort);

        Specification<ProductEntity> spec = Specification
                .where(ProductSpecifications.isPubliclyVisible())
                .and(ProductSpecifications.search(search))
                .and(ProductSpecifications.inCategory(category))
                .and(ProductSpecifications.minPrice(minPrice))
                .and(ProductSpecifications.maxPrice(maxPrice))
                .and(ProductSpecifications.isFeatured(featured))
                .and(ProductSpecifications.inStockOnly(inStockOnly));

        Page<ProductResponse> result = productRepository.findAll(spec, pageable).map(productMapper::toResponse);
        return PagedResponse.from(result);
    }

    @Transactional(readOnly = true)
    public ProductResponse getPublicProductById(Long id) {
        ProductEntity entity = productRepository.findPublicById(id, ProductStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return productMapper.toResponse(entity);
    }

    @Transactional(readOnly = true)
    public ProductResponse getPublicProductBySlug(String slug) {
        ProductEntity entity = productRepository.findPublicBySlug(slug.trim(), ProductStatus.ACTIVE)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return productMapper.toResponse(entity);
    }

    @Transactional(readOnly = true)
    public PagedResponse<ProductResponse> listAdminProducts(
            String search,
            String category,
            ProductStatus status,
            String sort,
            int page,
            int size
    ) {
        Pageable pageable = buildPageable(page, size, sort == null || sort.isBlank() ? "newest" : sort);
        Specification<ProductEntity> spec = Specification
                .where(ProductSpecifications.hasStatus(status))
                .and(ProductSpecifications.search(search))
                .and(ProductSpecifications.inCategory(category));

        Page<ProductResponse> result = productRepository.findAll(spec, pageable).map(productMapper::toResponse);
        return PagedResponse.from(result);
    }

    @Transactional(readOnly = true)
    public ProductResponse getAdminProductById(Long id) {
        ProductEntity entity = productRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        return productMapper.toResponse(entity);
    }

    @Transactional
    public ProductResponse createProduct(ProductCreateRequest request) {
        CategoryEntity category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        validateOriginalPrice(request.price(), request.originalPrice());

        String cleanName = request.name().trim();
        String slug = resolveUniqueSlugForCreate(request.slug(), cleanName);
        String sku = resolveSkuForCreate(request.sku());

        if (productRepository.existsBySkuIgnoreCase(sku)) {
            throw new ConflictException("SKU_EXISTS", "A product with SKU '" + sku + "' already exists.");
        }

        ProductEntity entity = new ProductEntity();
        entity.setCategory(category);
        entity.setName(cleanName);
        entity.setSlug(slug);
        entity.setSku(sku);
        entity.setDescription(request.description().trim());
        entity.setShortDescription(resolveShortDescription(request.shortDescription(), request.description()));
        entity.setPrice(request.price().setScale(2, RoundingMode.HALF_UP));
        entity.setCompareAtPrice(request.originalPrice() != null ? request.originalPrice().setScale(2, RoundingMode.HALF_UP) : null);
        entity.setStatus(request.status() != null ? request.status() : ProductStatus.ACTIVE);
        entity.setFeatured(Boolean.TRUE.equals(request.featured()));
        entity.setMaterialOrOrigin(normalizeOptional(request.materialOrOrigin()));
        entity.setImages(sanitizeImages(request.images()));
        entity.setSpecifications(mapSpecifications(request.specifications(), category.getName()));

        InventoryEntity inventory = new InventoryEntity();
        inventory.setProduct(entity);
        inventory.setAvailableQuantity(request.stock());
        inventory.setLowStockThreshold(appProperties.getCommerce().getLowStockThreshold());
        entity.setInventory(inventory);

        ProductEntity saved = productRepository.save(entity);
        return productMapper.toResponse(saved);
    }

    @Transactional
    public ProductResponse updateProduct(Long id, ProductUpdateRequest request) {
        ProductEntity entity = productRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));

        CategoryEntity category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new ResourceNotFoundException("Category not found"));

        validateOriginalPrice(request.price(), request.originalPrice());

        String cleanName = request.name().trim();
        String slug = resolveUniqueSlugForUpdate(request.slug(), entity.getSlug(), cleanName, id);
        String sku = (request.sku() != null && !request.sku().isBlank())
                ? request.sku().trim().toUpperCase(Locale.ROOT)
                : entity.getSku();

        if (productRepository.existsBySkuIgnoreCaseAndIdNot(sku, id)) {
            throw new ConflictException("SKU_EXISTS", "A product with SKU '" + sku + "' already exists.");
        }

        entity.setCategory(category);
        entity.setName(cleanName);
        entity.setSlug(slug);
        entity.setSku(sku);
        entity.setDescription(request.description().trim());
        entity.setShortDescription(resolveShortDescription(request.shortDescription(), request.description()));
        entity.setPrice(request.price().setScale(2, RoundingMode.HALF_UP));
        entity.setCompareAtPrice(request.originalPrice() != null ? request.originalPrice().setScale(2, RoundingMode.HALF_UP) : null);
        entity.setStatus(request.status());
        if (request.featured() != null) {
            entity.setFeatured(request.featured());
        }
        if (request.materialOrOrigin() != null) {
            entity.setMaterialOrOrigin(normalizeOptional(request.materialOrOrigin()));
        }
        if (request.images() != null && !request.images().isEmpty()) {
            entity.setImages(sanitizeImages(request.images()));
        }
        if (request.specifications() != null) {
            entity.setSpecifications(mapSpecifications(request.specifications(), category.getName()));
        }

        // Stock quantity is managed exclusively via Inventory APIs to prevent silent overwrites
        ProductEntity saved = productRepository.save(entity);
        return productMapper.toResponse(saved);
    }

    @Transactional
    public ProductResponse updateStatus(Long id, ProductStatus status) {
        ProductEntity entity = productRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        entity.setStatus(status);
        return productMapper.toResponse(productRepository.save(entity));
    }

    @Transactional
    public void deleteOrArchiveProduct(Long id) {
        ProductEntity entity = productRepository.findDetailedById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found"));
        // Soft-archive if referenced or to preserve catalog references safely
        if (cartItemRepository.existsByProductId(id)) {
            entity.setStatus(ProductStatus.ARCHIVED);
            productRepository.save(entity);
            return;
        }
        entity.setStatus(ProductStatus.ARCHIVED);
        productRepository.save(entity);
    }

    private void validatePriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        if (minPrice != null && minPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("INVALID_PRICE_FILTER", "Minimum price cannot be negative.");
        }
        if (maxPrice != null && maxPrice.compareTo(BigDecimal.ZERO) < 0) {
            throw new BadRequestException("INVALID_PRICE_FILTER", "Maximum price cannot be negative.");
        }
        if (minPrice != null && maxPrice != null && minPrice.compareTo(maxPrice) > 0) {
            throw new BadRequestException("INVALID_PRICE_FILTER", "Minimum price cannot exceed maximum price.");
        }
    }

    private void validateOriginalPrice(BigDecimal price, BigDecimal originalPrice) {
        if (originalPrice != null && originalPrice.compareTo(price) < 0) {
            throw new BadRequestException("INVALID_PRICE", "Compare-at price cannot be lower than selling price.");
        }
    }

    private Pageable buildPageable(int page, int size, String sortParam) {
        int safePage = Math.max(0, page);
        int maxSize = appProperties.getCommerce().getMaxPageSize();
        int safeSize = size <= 0 ? 12 : Math.min(size, maxSize);
        return PageRequest.of(safePage, safeSize, resolveSort(sortParam));
    }

    private Sort resolveSort(String sortParam) {
        if (sortParam == null || sortParam.isBlank() || "featured".equalsIgnoreCase(sortParam.trim())) {
            return Sort.by(Sort.Order.desc("featured"), Sort.Order.desc("createdAt"), Sort.Order.asc("id"));
        }
        String normalized = sortParam.trim().toLowerCase(Locale.ROOT);
        return switch (normalized) {
            case "newest", "createdat,desc" -> Sort.by(Sort.Order.desc("createdAt"), Sort.Order.asc("id"));
            case "createdat,asc" -> Sort.by(Sort.Order.asc("createdAt"), Sort.Order.asc("id"));
            case "price-asc", "price,asc" -> Sort.by(Sort.Order.asc("price"), Sort.Order.asc("id"));
            case "price-desc", "price,desc" -> Sort.by(Sort.Order.desc("price"), Sort.Order.asc("id"));
            case "name-asc", "name,asc" -> Sort.by(Sort.Order.asc("name"), Sort.Order.asc("id"));
            case "name-desc", "name,desc" -> Sort.by(Sort.Order.desc("name"), Sort.Order.asc("id"));
            default -> throw new BadRequestException("INVALID_SORT", "Unsupported sort parameter: " + sortParam);
        };
    }

    private String resolveUniqueSlugForCreate(String requestedSlug, String name) {
        if (requestedSlug != null && !requestedSlug.isBlank()) {
            String explicit = SlugUtils.slugify(requestedSlug);
            if (explicit.isEmpty()) {
                throw new BadRequestException("INVALID_SLUG", "Product slug must contain alphanumeric characters.");
            }
            if (productRepository.existsBySlugIgnoreCase(explicit)) {
                throw new ConflictException("PRODUCT_SLUG_EXISTS", "A product with slug '" + explicit + "' already exists.");
            }
            return explicit;
        }

        String base = SlugUtils.slugify(name);
        if (base.isEmpty()) {
            base = "product";
        }
        String candidate = base;
        int suffix = 2;
        while (productRepository.existsBySlugIgnoreCase(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    private String resolveUniqueSlugForUpdate(String requestedSlug, String currentSlug, String name, Long id) {
        if (requestedSlug != null && !requestedSlug.isBlank()) {
            String explicit = SlugUtils.slugify(requestedSlug);
            if (explicit.isEmpty()) {
                throw new BadRequestException("INVALID_SLUG", "Product slug must contain alphanumeric characters.");
            }
            if (productRepository.existsBySlugIgnoreCaseAndIdNot(explicit, id)) {
                throw new ConflictException("PRODUCT_SLUG_EXISTS", "A product with slug '" + explicit + "' already exists.");
            }
            return explicit;
        }
        return currentSlug != null && !currentSlug.isBlank() ? currentSlug : SlugUtils.slugify(name);
    }

    private String resolveSkuForCreate(String requestedSku) {
        if (requestedSku != null && !requestedSku.isBlank()) {
            return requestedSku.trim().toUpperCase(Locale.ROOT);
        }
        String generated = "SC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        while (productRepository.existsBySkuIgnoreCase(generated)) {
            generated = "SC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT);
        }
        return generated;
    }

    private String resolveShortDescription(String shortDesc, String fullDesc) {
        if (shortDesc != null && !shortDesc.isBlank()) {
            return shortDesc.trim();
        }
        String trimmed = fullDesc.trim();
        return trimmed.length() <= 160 ? trimmed : trimmed.substring(0, 157) + "...";
    }

    private List<String> sanitizeImages(List<String> images) {
        if (images == null || images.isEmpty()) {
            return List.of("/images/prod-stoneware-pitcher.jpg");
        }
        return images.stream().map(String::trim).filter(s -> !s.isEmpty()).toList();
    }

    private List<ProductSpecificationEmbeddable> mapSpecifications(
            List<ProductSpecificationDto> specs,
            String categoryName
    ) {
        if (specs == null || specs.isEmpty()) {
            return List.of(new ProductSpecificationEmbeddable("Department", categoryName));
        }
        return specs.stream()
                .map(s -> new ProductSpecificationEmbeddable(s.label().trim(), s.value().trim()))
                .toList();
    }

    private String normalizeOptional(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}
