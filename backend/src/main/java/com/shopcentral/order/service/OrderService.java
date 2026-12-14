package com.shopcentral.order.service;

import com.shopcentral.cart.entity.CartEntity;
import com.shopcentral.cart.entity.CartItemEntity;
import com.shopcentral.cart.repository.CartRepository;
import com.shopcentral.common.enums.DeliveryMethod;
import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.common.enums.PaymentMethod;
import com.shopcentral.common.enums.PaymentStatus;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.exception.BadRequestException;
import com.shopcentral.common.exception.InvalidOrderStateException;
import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.common.exception.UnprocessableEntityException;
import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.config.AppProperties;
import com.shopcentral.inventory.service.InventoryService;
import com.shopcentral.order.dto.CheckoutRequest;
import com.shopcentral.order.dto.OrderResponse;
import com.shopcentral.order.dto.ShippingAddressDto;
import com.shopcentral.order.entity.OrderEntity;
import com.shopcentral.order.entity.OrderItemEntity;
import com.shopcentral.order.entity.ShippingAddressEmbeddable;
import com.shopcentral.order.mapper.OrderMapper;
import com.shopcentral.order.repository.OrderRepository;
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.user.entity.AddressEntity;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.AddressRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Year;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class OrderService {

    private static final Logger log = LoggerFactory.getLogger(OrderService.class);
    private static final String WELCOME_PROMO_CODE = "WELCOME10";
    private static final BigDecimal WELCOME_DISCOUNT_RATE = new BigDecimal("0.10");

    private final OrderRepository orderRepository;
    private final CartRepository cartRepository;
    private final AddressRepository addressRepository;
    private final InventoryService inventoryService;
    private final OrderMapper orderMapper;
    private final AppProperties appProperties;

    public OrderService(
            OrderRepository orderRepository,
            CartRepository cartRepository,
            AddressRepository addressRepository,
            InventoryService inventoryService,
            OrderMapper orderMapper,
            AppProperties appProperties
    ) {
        this.orderRepository = orderRepository;
        this.cartRepository = cartRepository;
        this.addressRepository = addressRepository;
        this.inventoryService = inventoryService;
        this.orderMapper = orderMapper;
        this.appProperties = appProperties;
    }

    @Transactional
    public OrderResponse placeOrder(Long userId, CheckoutRequest request) {
        if (request.paymentMethod() == PaymentMethod.ONLINE_GATEWAY_PENDING) {
            throw new UnprocessableEntityException(
                    "PAYMENT_PROVIDER_UNCONFIGURED",
                    "Online payment gateway integration is not configured. Please choose Cash on Delivery or Demo Card."
            );
        }

        CartEntity cart = cartRepository.findDetailedByUserId(userId)
                .orElseThrow(() -> new BadRequestException("EMPTY_CART", "Your shopping bag is empty."));
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("EMPTY_CART", "Your shopping bag is empty.");
        }

        UserEntity customer = cart.getUser();
        ShippingAddressEmbeddable shippingAddress = resolveShippingAddress(userId, customer, request);
        DeliveryMethod deliveryMethod = request.deliveryMethod() != null ? request.deliveryMethod() : DeliveryMethod.STANDARD;

        Map<Long, Integer> quantitiesByProductId = new LinkedHashMap<>();
        for (CartItemEntity cartItem : cart.getItems()) {
            ProductEntity product = cartItem.getProduct();
            if (product.getStatus() != ProductStatus.ACTIVE || !product.getCategory().isActive()) {
                throw new BadRequestException(
                        "PRODUCT_UNAVAILABLE",
                        "Product '" + product.getName() + "' is no longer available for purchase."
                );
            }
            if (cartItem.getQuantity() <= 0) {
                throw new BadRequestException("INVALID_QUANTITY", "Cart item quantity must be positive.");
            }
            quantitiesByProductId.merge(product.getId(), cartItem.getQuantity(), Integer::sum);
        }

        String orderNumber = generateUniqueOrderNumber();
        inventoryService.deductStockForOrder(quantitiesByProductId, orderNumber, customer.getFullName());

        OrderEntity order = new OrderEntity();
        order.setOrderNumber(orderNumber);
        order.setUser(customer);
        order.setCustomerName(shippingAddress.getFullName());
        order.setCustomerEmail(shippingAddress.getEmail());
        order.setStatus(OrderStatus.PENDING);
        // No live payment gateway is integrated; never mark orders PAID automatically on checkout
        order.setPaymentStatus(
                request.paymentMethod() == PaymentMethod.CASH_ON_DELIVERY
                        ? PaymentStatus.UNPAID
                        : PaymentStatus.PENDING
        );
        order.setPaymentMethod(request.paymentMethod());
        order.setDeliveryMethod(deliveryMethod);
        order.setShippingAddress(shippingAddress);
        order.setCustomerNotes(request.notes() != null && !request.notes().isBlank() ? request.notes().trim() : null);

        BigDecimal subtotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        for (CartItemEntity cartItem : cart.getItems()) {
            ProductEntity product = cartItem.getProduct();
            BigDecimal unitPrice = product.getPrice().setScale(2, RoundingMode.HALF_UP);
            BigDecimal lineTotal = unitPrice.multiply(BigDecimal.valueOf(cartItem.getQuantity()))
                    .setScale(2, RoundingMode.HALF_UP);

            OrderItemEntity orderItem = new OrderItemEntity();
            orderItem.setOrder(order);
            orderItem.setProduct(product);
            orderItem.setProductNameSnapshot(product.getName());
            orderItem.setProductSlugSnapshot(product.getSlug());
            orderItem.setProductSkuSnapshot(product.getSku());
            orderItem.setProductImageSnapshot(product.getImages().isEmpty() ? null : product.getImages().get(0));
            orderItem.setUnitPriceSnapshot(unitPrice);
            orderItem.setQuantity(cartItem.getQuantity());
            orderItem.setLineTotal(lineTotal);
            order.getItems().add(orderItem);

            subtotal = subtotal.add(lineTotal);
        }

        BigDecimal shippingFee = calculateShippingFee(subtotal, deliveryMethod);
        PromoCalculation promo = calculatePromoDiscount(request.promoCode(), subtotal);
        BigDecimal total = subtotal.add(shippingFee).subtract(promo.discountAmount())
                .max(BigDecimal.ZERO)
                .setScale(2, RoundingMode.HALF_UP);

        order.setSubtotal(subtotal);
        order.setShippingFee(shippingFee);
        order.setDiscountAmount(promo.discountAmount());
        order.setPromoCode(promo.normalizedCode());
        order.setTotalAmount(total);

        OrderEntity savedOrder = orderRepository.save(order);
        cart.getItems().clear();
        cartRepository.save(cart);

        log.info("Created order {} for userId={} total={}", savedOrder.getOrderNumber(), userId, total);
        return orderMapper.toResponse(savedOrder);
    }

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> getCustomerOrders(Long userId, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = size <= 0 ? 20 : Math.min(size, appProperties.getCommerce().getMaxPageSize());
        Pageable pageable = PageRequest.of(safePage, safeSize);
        Page<OrderResponse> mapped = orderRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable)
                .map(orderMapper::toResponse);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public OrderResponse getCustomerOrder(Long userId, String idOrOrderNumber) {
        OrderEntity order = findCustomerOrderEntity(userId, idOrOrderNumber);
        return orderMapper.toResponse(order);
    }

    @Transactional
    public OrderResponse cancelCustomerOrder(Long userId, Long orderId) {
        OrderEntity order = orderRepository.findByIdAndUserId(orderId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new InvalidOrderStateException("Order " + order.getOrderNumber() + " is already cancelled.");
        }
        if (!order.getStatus().canCustomerCancel()) {
            throw new InvalidOrderStateException(
                    "Orders in status " + order.getStatus() + " cannot be cancelled."
            );
        }

        order.setStatus(OrderStatus.CANCELLED);
        OrderEntity saved = orderRepository.save(order);
        inventoryService.restoreStockForCancellation(
                saved.getItems(),
                saved.getOrderNumber(),
                saved.getUser().getFullName()
        );

        log.info("Customer cancelled order {} userId={}", saved.getOrderNumber(), userId);
        return orderMapper.toResponse(saved);
    }

    private OrderEntity findCustomerOrderEntity(Long userId, String idOrOrderNumber) {
        String trimmed = idOrOrderNumber.trim();
        try {
            Long numericId = Long.parseLong(trimmed);
            return orderRepository.findByIdAndUserId(numericId, userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        } catch (NumberFormatException ignored) {
            return orderRepository.findByOrderNumberAndUserId(trimmed, userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        }
    }

    private ShippingAddressEmbeddable resolveShippingAddress(
            Long userId,
            UserEntity customer,
            CheckoutRequest request
    ) {
        if (request.savedAddressId() != null) {
            AddressEntity saved = addressRepository.findByIdAndUserId(request.savedAddressId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Saved shipping address not found"));
            ShippingAddressEmbeddable embeddable = new ShippingAddressEmbeddable();
            embeddable.setFullName(saved.getRecipientName());
            embeddable.setEmail(customer.getEmail());
            embeddable.setPhone(saved.getPhone());
            embeddable.setAddressLine1(saved.getAddressLine1());
            embeddable.setAddressLine2(saved.getAddressLine2());
            embeddable.setCity(saved.getCity());
            embeddable.setState(saved.getState());
            embeddable.setPostalCode(saved.getPostalCode());
            embeddable.setCountry(saved.getCountry());
            return embeddable;
        }

        ShippingAddressDto dto = request.shippingAddress();
        if (dto == null) {
            throw new BadRequestException("SHIPPING_ADDRESS_REQUIRED", "A shipping address is required.");
        }
        ShippingAddressEmbeddable embeddable = new ShippingAddressEmbeddable();
        embeddable.setFullName(dto.fullName().trim());
        embeddable.setEmail(dto.email().trim().toLowerCase(Locale.ROOT));
        embeddable.setPhone(dto.phone().trim());
        embeddable.setAddressLine1(dto.addressLine1().trim());
        embeddable.setAddressLine2(dto.addressLine2() == null || dto.addressLine2().isBlank() ? null : dto.addressLine2().trim());
        embeddable.setCity(dto.city().trim());
        embeddable.setState(dto.state().trim());
        embeddable.setPostalCode(dto.postalCode().trim());
        embeddable.setCountry(dto.country().trim());
        return embeddable;
    }

    private BigDecimal calculateShippingFee(BigDecimal subtotal, DeliveryMethod deliveryMethod) {
        if (deliveryMethod == DeliveryMethod.EXPRESS) {
            return appProperties.getCommerce().getExpressShippingFee().setScale(2, RoundingMode.HALF_UP);
        }
        if (subtotal.compareTo(appProperties.getCommerce().getFreeShippingThreshold()) >= 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return appProperties.getCommerce().getStandardShippingFee().setScale(2, RoundingMode.HALF_UP);
    }

    private PromoCalculation calculatePromoDiscount(String promoCode, BigDecimal subtotal) {
        if (promoCode == null || promoCode.isBlank()) {
            return new PromoCalculation(null, BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        }
        String normalized = promoCode.trim().toUpperCase(Locale.ROOT);
        if (WELCOME_PROMO_CODE.equals(normalized)) {
            BigDecimal discount = subtotal.multiply(WELCOME_DISCOUNT_RATE).setScale(2, RoundingMode.HALF_UP);
            return new PromoCalculation(normalized, discount);
        }
        throw new BadRequestException("INVALID_PROMO_CODE", "Promo code '" + normalized + "' is invalid.");
    }

    private String generateUniqueOrderNumber() {
        int year = Year.now().getValue();
        int random = ThreadLocalRandom.current().nextInt(100000, 999999);
        return "SC-" + year + "-" + random;
    }

    private record PromoCalculation(String normalizedCode, BigDecimal discountAmount) {}
}
