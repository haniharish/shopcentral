package com.shopcentral.cart.service;

import com.shopcentral.cart.dto.AddCartItemRequest;
import com.shopcentral.cart.dto.CartItemResponse;
import com.shopcentral.cart.dto.CartResponse;
import com.shopcentral.cart.dto.UpdateCartItemRequest;
import com.shopcentral.cart.entity.CartEntity;
import com.shopcentral.cart.entity.CartItemEntity;
import com.shopcentral.cart.repository.CartItemRepository;
import com.shopcentral.cart.repository.CartRepository;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.exception.BadRequestException;
import com.shopcentral.common.exception.InsufficientStockException;
import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.config.AppProperties;
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.product.mapper.ProductMapper;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final ProductMapper productMapper;
    private final AppProperties appProperties;

    public CartService(
            CartRepository cartRepository,
            CartItemRepository cartItemRepository,
            ProductRepository productRepository,
            UserRepository userRepository,
            ProductMapper productMapper,
            AppProperties appProperties
    ) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.productMapper = productMapper;
        this.appProperties = appProperties;
    }

    @Transactional
    public CartResponse getCart(Long userId) {
        CartEntity cart = findOrCreateCart(userId);
        pruneUnavailableProducts(cart);
        return buildCartResponse(cart);
    }

    @Transactional
    public CartResponse addItem(Long userId, AddCartItemRequest request) {
        CartEntity cart = findOrCreateCart(userId);
        ProductEntity product = productRepository.findPublicById(request.productId(), ProductStatus.ACTIVE)
                .orElseThrow(() -> new BadRequestException(
                        "PRODUCT_UNAVAILABLE",
                        "Product is not available for purchase."
                ));

        int availableStock = getAvailableStock(product);
        CartItemEntity existing = cart.getItems().stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);

        int desiredQuantity = (existing != null ? existing.getQuantity() : 0) + request.quantity();
        if (desiredQuantity > availableStock) {
            throw new InsufficientStockException(
                    "Only " + availableStock + " units of " + product.getName() + " are available."
            );
        }

        if (existing != null) {
            existing.setQuantity(desiredQuantity);
        } else {
            CartItemEntity newItem = new CartItemEntity();
            newItem.setCart(cart);
            newItem.setProduct(product);
            newItem.setQuantity(desiredQuantity);
            cart.getItems().add(newItem);
        }

        CartEntity saved = cartRepository.save(cart);
        return buildCartResponse(saved);
    }

    @Transactional
    public CartResponse updateItem(Long userId, Long itemId, UpdateCartItemRequest request) {
        CartItemEntity item = cartItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        ProductEntity product = item.getProduct();
        if (product.getStatus() != ProductStatus.ACTIVE || !product.getCategory().isActive()) {
            CartEntity cart = item.getCart();
            cart.getItems().remove(item);
            cartItemRepository.delete(item);
            throw new BadRequestException("PRODUCT_UNAVAILABLE", "Product is no longer active and was removed from your cart.");
        }

        int availableStock = getAvailableStock(product);
        if (request.quantity() > availableStock) {
            throw new InsufficientStockException(
                    "Only " + availableStock + " units of " + product.getName() + " are available."
            );
        }

        item.setQuantity(request.quantity());
        cartItemRepository.save(item);
        CartEntity cart = cartRepository.findDetailedByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart not found"));
        return buildCartResponse(cart);
    }

    @Transactional
    public CartResponse removeItem(Long userId, Long itemId) {
        CartItemEntity item = cartItemRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        CartEntity cart = item.getCart();
        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        return buildCartResponse(cart);
    }

    @Transactional
    public CartResponse clearCart(Long userId) {
        CartEntity cart = findOrCreateCart(userId);
        cart.getItems().clear();
        CartEntity saved = cartRepository.save(cart);
        return buildCartResponse(saved);
    }

    private CartEntity findOrCreateCart(Long userId) {
        return cartRepository.findDetailedByUserId(userId).orElseGet(() -> {
            UserEntity user = userRepository.findById(userId)
                    .orElseThrow(() -> new ResourceNotFoundException("User not found"));
            CartEntity created = new CartEntity();
            created.setUser(user);
            return cartRepository.save(created);
        });
    }

    private void pruneUnavailableProducts(CartEntity cart) {
        boolean removedAny = false;
        Iterator<CartItemEntity> iterator = cart.getItems().iterator();
        while (iterator.hasNext()) {
            CartItemEntity item = iterator.next();
            ProductEntity product = item.getProduct();
            if (product.getStatus() != ProductStatus.ACTIVE || !product.getCategory().isActive()) {
                iterator.remove();
                removedAny = true;
            }
        }
        if (removedAny) {
            cartRepository.save(cart);
        }
    }

    private CartResponse buildCartResponse(CartEntity cart) {
        List<CartItemResponse> itemResponses = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        int itemCount = 0;

        for (CartItemEntity item : cart.getItems()) {
            ProductEntity product = item.getProduct();
            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()))
                    .setScale(2, RoundingMode.HALF_UP);
            int availableStock = getAvailableStock(product);
            boolean stockAvailable = availableStock >= item.getQuantity() && availableStock > 0;

            subtotal = subtotal.add(lineTotal);
            itemCount += item.getQuantity();

            itemResponses.add(new CartItemResponse(
                    item.getId() != null ? item.getId().toString() : null,
                    product.getId().toString(),
                    productMapper.toResponse(product),
                    item.getQuantity(),
                    unitPrice,
                    lineTotal,
                    availableStock,
                    stockAvailable
            ));
        }

        BigDecimal shippingEstimate = calculateShippingEstimate(subtotal, itemResponses.isEmpty());
        BigDecimal total = subtotal.add(shippingEstimate).setScale(2, RoundingMode.HALF_UP);

        return new CartResponse(
                cart.getId() != null ? cart.getId().toString() : null,
                itemResponses,
                subtotal,
                itemCount,
                shippingEstimate,
                total
        );
    }

    private BigDecimal calculateShippingEstimate(BigDecimal subtotal, boolean empty) {
        if (empty) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        if (subtotal.compareTo(appProperties.getCommerce().getFreeShippingThreshold()) >= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return appProperties.getCommerce().getStandardShippingFee().setScale(2, RoundingMode.HALF_UP);
    }

    private int getAvailableStock(ProductEntity product) {
        return product.getInventory() != null ? product.getInventory().getAvailableQuantity() : 0;
    }
}
