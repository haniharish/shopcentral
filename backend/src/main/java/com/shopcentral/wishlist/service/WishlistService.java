package com.shopcentral.wishlist.service;

import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.exception.BadRequestException;
import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.product.dto.ProductResponse;
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.product.mapper.ProductMapper;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.UserRepository;
import com.shopcentral.wishlist.entity.WishlistItemEntity;
import com.shopcentral.wishlist.repository.WishlistItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WishlistService {

    private final WishlistItemRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductMapper productMapper;

    public WishlistService(
            WishlistItemRepository wishlistRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            ProductMapper productMapper
    ) {
        this.wishlistRepository = wishlistRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.productMapper = productMapper;
    }

    @Transactional(readOnly = true)
    public List<ProductResponse> getWishlist(Long userId) {
        return wishlistRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(WishlistItemEntity::getProduct)
                .filter(p -> p.getStatus() == ProductStatus.ACTIVE && p.getCategory().isActive())
                .map(productMapper::toResponse)
                .toList();
    }

    @Transactional
    public List<ProductResponse> addItem(Long userId, Long productId) {
        ProductEntity product = productRepository.findPublicById(productId, ProductStatus.ACTIVE)
                .orElseThrow(() -> new BadRequestException("PRODUCT_UNAVAILABLE", "Product is not available."));

        if (!wishlistRepository.existsByUserIdAndProductId(userId, productId)) {
            UserEntity user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            WishlistItemEntity entity = new WishlistItemEntity();
            entity.setUser(user);
            entity.setProduct(product);
            wishlistRepository.save(entity);
        }
        return getWishlist(userId);
    }

    @Transactional
    public List<ProductResponse> removeItem(Long userId, Long productId) {
        WishlistItemEntity existing = wishlistRepository.findByUserIdAndProductId(userId, productId)
                .orElseThrow(() -> new ResourceNotFoundException("Wishlist item not found"));
        wishlistRepository.delete(existing);
        return getWishlist(userId);
    }
}
