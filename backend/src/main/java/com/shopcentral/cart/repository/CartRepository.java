package com.shopcentral.cart.repository;

import com.shopcentral.cart.entity.CartEntity;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;

public interface CartRepository extends JpaRepository<CartEntity, Long> {

    @EntityGraph(attributePaths = {"items", "items.product", "items.product.category", "items.product.inventory"})
    @Query("SELECT c FROM CartEntity c WHERE c.user.id = :userId")
    Optional<CartEntity> findDetailedByUserId(@Param("userId") Long userId);

    Optional<CartEntity> findByUserId(Long userId);
}
