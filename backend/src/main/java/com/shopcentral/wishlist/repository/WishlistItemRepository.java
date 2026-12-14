package com.shopcentral.wishlist.repository;

import com.shopcentral.wishlist.entity.WishlistItemEntity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WishlistItemRepository extends JpaRepository<WishlistItemEntity, Long> {

    @EntityGraph(attributePaths = {"product", "product.category", "product.inventory"})
    List<WishlistItemEntity> findByUserIdOrderByCreatedAtDesc(Long userId);

    Optional<WishlistItemEntity> findByUserIdAndProductId(Long userId, Long productId);

    boolean existsByUserIdAndProductId(Long userId, Long productId);
}
