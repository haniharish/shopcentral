package com.shopcentral;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopcentral.cart.repository.CartItemRepository;
import com.shopcentral.cart.repository.CartRepository;
import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.enums.Role;
import com.shopcentral.inventory.entity.InventoryEntity;
import com.shopcentral.inventory.repository.InventoryAdjustmentRepository;
import com.shopcentral.inventory.repository.InventoryRepository;
import com.shopcentral.order.entity.OrderEntity;
import com.shopcentral.order.repository.OrderRepository;
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.UserRepository;
import com.shopcentral.wishlist.repository.WishlistItemRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrderAndInventoryIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private InventoryAdjustmentRepository adjustmentRepository;

    @Autowired
    private InventoryRepository inventoryRepository;

    @Autowired
    private WishlistItemRepository wishlistItemRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private ProductEntity watch;
    private String aliceToken;
    private String bobToken;
    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        cleanAll();

        CategoryEntity accessories = new CategoryEntity();
        accessories.setName("Accessories");
        accessories.setSlug("accessories");
        accessories.setDescription("Curated everyday accessories");
        accessories.setActive(true);
        accessories = categoryRepository.save(accessories);

        watch = new ProductEntity();
        watch.setCategory(accessories);
        watch.setName("Minimalist Field Watch");
        watch.setSlug("minimalist-field-watch");
        watch.setSku("SC-ACC-001");
        watch.setShortDescription("Brushed steel field watch");
        watch.setDescription("Minimalist field watch with sapphire crystal and Horween strap.");
        watch.setPrice(new BigDecimal("100.00"));
        watch.setStatus(ProductStatus.ACTIVE);
        watch.setImages(List.of("/images/prod-field-watch.jpg"));

        InventoryEntity inv = new InventoryEntity();
        inv.setProduct(watch);
        inv.setAvailableQuantity(4);
        inv.setLowStockThreshold(2);
        watch.setInventory(inv);
        watch = productRepository.save(watch);

        saveUser("Alice Buyer", "alice@shopcentral.example", "Customer@123", Role.CUSTOMER);
        saveUser("Bob Buyer", "bob@shopcentral.example", "Customer@123", Role.CUSTOMER);
        saveUser("Admin Operator", "admin@shopcentral.example", "Admin@123", Role.ADMIN);

        aliceToken = login("alice@shopcentral.example", "Customer@123");
        bobToken = login("bob@shopcentral.example", "Customer@123");
        adminToken = login("admin@shopcentral.example", "Admin@123");
    }

    @AfterEach
    void tearDown() {
        cleanAll();
    }

    private void cleanAll() {
        orderRepository.deleteAll();
        adjustmentRepository.deleteAll();
        wishlistItemRepository.deleteAll();
        cartItemRepository.deleteAll();
        cartRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void checkoutComputesServerTotalsCreatesSnapshotsClearsCartAndHandlesCancellation() throws Exception {
        // Add 1 watch ($100) to Alice's cart
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 1}
                                """.formatted(watch.getId())))
                .andExpect(status().isOk());

        // Online gateway pending must reject honestly without clearing cart or changing stock
        mockMvc.perform(post("/api/v1/orders")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(checkoutPayload("ONLINE_GATEWAY_PENDING", "STANDARD", "")))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.code").value("PAYMENT_PROVIDER_UNCONFIGURED"));

        assertThat(inventoryRepository.findByProductId(watch.getId()).orElseThrow().getAvailableQuantity()).isEqualTo(4);

        // Place valid order with WELCOME10 promo (10% off $100 = $10; shipping $12; total $102)
        // Also supply tampered client fields to confirm backend ignores them
        String orderBody = """
                {
                  "shippingAddress": {
                    "fullName": "Alice Buyer",
                    "email": "alice@shopcentral.example",
                    "phone": "+1 555-0100",
                    "addressLine1": "101 Mercer Street",
                    "city": "New York",
                    "state": "NY",
                    "postalCode": "10012",
                    "country": "United States"
                  },
                  "deliveryMethod": "STANDARD",
                  "paymentMethod": "CASH_ON_DELIVERY",
                  "promoCode": "WELCOME10",
                  "total": 1.00,
                  "subtotal": 1.00
                }
                """;

        MvcResult orderResult = mockMvc.perform(post("/api/v1/orders")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(orderBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.paymentStatus").value("UNPAID"))
                .andExpect(jsonPath("$.subtotal").value(100.00))
                .andExpect(jsonPath("$.shippingFee").value(12.00))
                .andExpect(jsonPath("$.discountAmount").value(10.00))
                .andExpect(jsonPath("$.total").value(102.00))
                .andExpect(jsonPath("$.items[0].productName").value("Minimalist Field Watch"))
                .andExpect(jsonPath("$.items[0].unitPriceSnapshot").value(100.00))
                .andReturn();

        JsonNode orderJson = objectMapper.readTree(orderResult.getResponse().getContentAsString());
        String orderId = orderJson.get("id").asText();

        // Inventory decremented 4 -> 3, cart cleared
        assertThat(inventoryRepository.findByProductId(watch.getId()).orElseThrow().getAvailableQuantity()).isEqualTo(3);
        mockMvc.perform(get("/api/v1/cart").header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(0));

        // Product changes later do NOT mutate historical order item snapshot
        watch.setName("Updated Watch Name");
        watch.setPrice(new BigDecimal("199.00"));
        productRepository.save(watch);

        mockMvc.perform(get("/api/v1/orders/" + orderId)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].productName").value("Minimalist Field Watch"))
                .andExpect(jsonPath("$.items[0].unitPriceSnapshot").value(100.00));

        // Bob cannot view or cancel Alice's order
        mockMvc.perform(get("/api/v1/orders/" + orderId)
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(post("/api/v1/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        // Alice cancels her PENDING order -> stock restored 3 -> 4
        mockMvc.perform(post("/api/v1/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        assertThat(inventoryRepository.findByProductId(watch.getId()).orElseThrow().getAvailableQuantity()).isEqualTo(4);

        // Double cancellation rejected idempotently without double-restoring stock
        mockMvc.perform(post("/api/v1/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_ORDER_STATE"));

        assertThat(inventoryRepository.findByProductId(watch.getId()).orElseThrow().getAvailableQuantity()).isEqualTo(4);
    }

    @Test
    void checkoutRejectsEmptyCartAndShippedOrderCannotBeCancelled() throws Exception {
        mockMvc.perform(post("/api/v1/orders")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(checkoutPayload("DEMO_CARD", "EXPRESS", "")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("EMPTY_CART"));

        // Place order, mark SHIPPED directly in repository, then verify cancellation is rejected
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 1}
                                """.formatted(watch.getId())))
                .andExpect(status().isOk());

        MvcResult placed = mockMvc.perform(post("/api/v1/orders")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(checkoutPayload("DEMO_CARD", "EXPRESS", "")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.paymentStatus").value("PENDING"))
                .andExpect(jsonPath("$.shippingFee").value(24.00))
                .andReturn();

        Long orderId = objectMapper.readTree(placed.getResponse().getContentAsString()).get("id").asLong();
        OrderEntity entity = orderRepository.findById(orderId).orElseThrow();
        entity.setStatus(OrderStatus.SHIPPED);
        orderRepository.save(entity);

        mockMvc.perform(post("/api/v1/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_ORDER_STATE"));
    }

    @Test
    void concurrentCheckoutsForLastRemainingUnitPreventOverselling() throws Exception {
        // Set stock to exactly 1 via Admin Inventory API
        mockMvc.perform(patch("/api/v1/admin/inventory/" + watch.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"stock": 1, "reason": "Final unit test"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStock").value(1))
                .andExpect(jsonPath("$.status").value("LOW_STOCK"));

        // Both Alice and Bob put 1 unit in their carts
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 1}
                                """.formatted(watch.getId())))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 1}
                                """.formatted(watch.getId())))
                .andExpect(status().isOk());

        // Race two concurrent checkout calls
        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);
        ExecutorService pool = Executors.newFixedThreadPool(2);

        Callable<Integer> aliceCheckout = () -> {
            ready.countDown();
            start.await();
            return mockMvc.perform(post("/api/v1/orders")
                            .header("Authorization", "Bearer " + aliceToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(checkoutPayload("CASH_ON_DELIVERY", "STANDARD", "")))
                    .andReturn().getResponse().getStatus();
        };

        Callable<Integer> bobCheckout = () -> {
            ready.countDown();
            start.await();
            return mockMvc.perform(post("/api/v1/orders")
                            .header("Authorization", "Bearer " + bobToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(checkoutPayload("CASH_ON_DELIVERY", "STANDARD", "")))
                    .andReturn().getResponse().getStatus();
        };

        Future<Integer> aliceFuture = pool.submit(aliceCheckout);
        Future<Integer> bobFuture = pool.submit(bobCheckout);
        ready.await();
        start.countDown();

        int s1 = aliceFuture.get();
        int s2 = bobFuture.get();
        pool.shutdown();

        assertThat(List.of(s1, s2)).containsExactlyInAnyOrder(201, 409);
        assertThat(inventoryRepository.findByProductId(watch.getId()).orElseThrow().getAvailableQuantity()).isZero();
    }

    @Test
    void inventoryEndpointsEnforceAdminRoleValidationAndAuditLogs() throws Exception {
        mockMvc.perform(get("/api/v1/admin/inventory")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isForbidden());

        mockMvc.perform(patch("/api/v1/admin/inventory/" + watch.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"stock": -5, "reason": "Invalid negative"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        mockMvc.perform(patch("/api/v1/admin/inventory/" + watch.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"stock": 20, "reason": "Warehouse restock"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currentStock").value(20))
                .andExpect(jsonPath("$.status").value("IN_STOCK"));

        mockMvc.perform(get("/api/v1/admin/inventory/adjustments")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].previousStock").value(4))
                .andExpect(jsonPath("$.content[0].newStock").value(20))
                .andExpect(jsonPath("$.content[0].delta").value(16))
                .andExpect(jsonPath("$.content[0].reason").value("Warehouse restock"));
    }

    private String checkoutPayload(String paymentMethod, String deliveryMethod, String promoCode) {
        return """
                {
                  "shippingAddress": {
                    "fullName": "Test Customer",
                    "email": "buyer@shopcentral.example",
                    "phone": "+1 555-0100",
                    "addressLine1": "101 Mercer Street",
                    "city": "New York",
                    "state": "NY",
                    "postalCode": "10012",
                    "country": "United States"
                  },
                  "deliveryMethod": "%s",
                  "paymentMethod": "%s",
                  "promoCode": "%s"
                }
                """.formatted(deliveryMethod, paymentMethod, promoCode);
    }

    private void saveUser(String fullName, String email, String rawPassword, Role role) {
        UserEntity user = new UserEntity();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setEnabled(true);
        userRepository.save(user);
    }

    private String login(String email, String password) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"%s"}
                                """.formatted(email, password)))
                .andExpect(status().isOk())
                .andReturn();
        return objectMapper.readTree(result.getResponse().getContentAsString()).get("token").asText();
    }
}
