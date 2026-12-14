package com.shopcentral;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopcentral.cart.repository.CartItemRepository;
import com.shopcentral.cart.repository.CartRepository;
import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.enums.Role;
import com.shopcentral.inventory.entity.InventoryEntity;
import com.shopcentral.inventory.repository.InventoryAdjustmentRepository;
import com.shopcentral.inventory.repository.InventoryRepository;
import com.shopcentral.order.repository.OrderRepository;
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.AddressRepository;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class FullStackReliabilityIntegrationTest {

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
    private AddressRepository addressRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private ProductEntity firstProduct;
    private ProductEntity secondProduct;
    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        cleanAll();

        CategoryEntity category = new CategoryEntity();
        category.setName("Home & Living");
        category.setSlug("home-and-living");
        category.setDescription("Refined home objects");
        category.setActive(true);
        category.setFeatured(true);
        category = categoryRepository.save(category);

        firstProduct = createProduct(category, "Amber Glass Carafe", "amber-glass-carafe", "SC-REL-001", new BigDecimal("85.00"), 10);
        secondProduct = createProduct(category, "Linen Table Runner", "linen-table-runner", "SC-REL-002", new BigDecimal("65.00"), 2);

        UserEntity admin = new UserEntity();
        admin.setFullName("Reliability Admin");
        admin.setEmail("rel-admin@shopcentral.example");
        admin.setPasswordHash(passwordEncoder.encode("StrongPass#2026"));
        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);
        userRepository.save(admin);

        adminToken = login("rel-admin@shopcentral.example", "StrongPass#2026");
    }

    @AfterEach
    void cleanAll() {
        wishlistItemRepository.deleteAll();
        orderRepository.deleteAll();
        adjustmentRepository.deleteAll();
        cartItemRepository.deleteAll();
        cartRepository.deleteAll();
        addressRepository.deleteAll();
        inventoryRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void duplicateOrderCancellationDoesNotDoubleRestoreStock() throws Exception {
        String customerToken = registerAndReturnToken("Clara Meyer", "clara.rel@shopcentral.example");

        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 3}
                                """.formatted(firstProduct.getId())))
                .andExpect(status().isOk());

        MvcResult orderResult = mockMvc.perform(post("/api/v1/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(checkoutBody()))
                .andExpect(status().isCreated())
                .andReturn();

        long orderId = objectMapper.readTree(orderResult.getResponse().getContentAsString()).get("id").asLong();
        assertThat(inventoryRepository.findByProductId(firstProduct.getId()).orElseThrow().getAvailableQuantity())
                .isEqualTo(7);

        // First cancellation restores the 3 units once
        mockMvc.perform(post("/api/v1/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        assertThat(inventoryRepository.findByProductId(firstProduct.getId()).orElseThrow().getAvailableQuantity())
                .isEqualTo(10);

        // Second cancellation must fail without adding another +3
        mockMvc.perform(post("/api/v1/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_ORDER_STATE"));

        assertThat(inventoryRepository.findByProductId(firstProduct.getId()).orElseThrow().getAvailableQuantity())
                .isEqualTo(10);
    }

    @Test
    void checkoutFailureRollsBackFirstItemDecrementAndPreservesCart() throws Exception {
        String customerToken = registerAndReturnToken("David Park", "david.rel@shopcentral.example");

        // Add 2 of firstProduct and 2 of secondProduct (all available)
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 2}
                                """.formatted(firstProduct.getId())))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 2}
                                """.formatted(secondProduct.getId())))
                .andExpect(status().isOk());

        // Deplete secondProduct inventory via admin adjustment so checkout fails on second item
        mockMvc.perform(patch("/api/v1/admin/inventory/" + secondProduct.getId())
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"stock": 1, "reason": "Damaged lot quarantine"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(checkoutBody()))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_STOCK"));

        // Rollback guarantees firstProduct remained at 10 and cart still has 2 lines
        assertThat(inventoryRepository.findByProductId(firstProduct.getId()).orElseThrow().getAvailableQuantity())
                .isEqualTo(10);
        assertThat(orderRepository.count()).isZero();

        mockMvc.perform(get("/api/v1/cart")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(2));
    }

    @Test
    void endToEndCustomerAndAdminHttpWorkflowMaintainsIsolationAndPersistedState() throws Exception {
        String customerToken = registerAndReturnToken("Elena Vance", "elena.rel@shopcentral.example");
        String intruderToken = registerAndReturnToken("Other Buyer", "other.rel@shopcentral.example");

        // Save address and add wishlist + cart item
        mockMvc.perform(post("/api/v1/users/me/addresses")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "label": "Studio",
                                  "recipientName": "Elena Vance",
                                  "phone": "+1 555-0188",
                                  "addressLine1": "240 Crosby Street",
                                  "city": "New York",
                                  "state": "NY",
                                  "postalCode": "10012",
                                  "country": "United States",
                                  "isDefault": true
                                }
                                """))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/wishlist/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d}
                                """.formatted(secondProduct.getId())))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 1}
                                """.formatted(firstProduct.getId())))
                .andExpect(status().isOk());

        // Checkout calculates server totals ($85.00 + $12.00 shipping = $97.00)
        MvcResult orderResult = mockMvc.perform(post("/api/v1/orders")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(checkoutBody()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.subtotal").value(85.0))
                .andExpect(jsonPath("$.total").value(97.0))
                .andExpect(jsonPath("$.paymentStatus").value("UNPAID"))
                .andReturn();

        long orderId = objectMapper.readTree(orderResult.getResponse().getContentAsString()).get("id").asLong();

        // Multi-user isolation: intruder cannot view Elena's order or hit admin endpoints
        mockMvc.perform(get("/api/v1/orders/" + orderId)
                        .header("Authorization", "Bearer " + intruderToken))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // Admin transitions order PENDING -> CONFIRMED -> SHIPPED; shipped order cannot be cancelled
        mockMvc.perform(patch("/api/v1/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "CONFIRMED"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/admin/orders/" + orderId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "SHIPPED"}
                                """))
                .andExpect(status().isOk());

        mockMvc.perform(post("/api/v1/orders/" + orderId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_ORDER_STATE"));

        // Dashboard reflects real persisted totals
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalOrders").value(1))
                .andExpect(jsonPath("$.totalProducts").value(2));
    }

    private ProductEntity createProduct(
            CategoryEntity category,
            String name,
            String slug,
            String sku,
            BigDecimal price,
            int initialStock
    ) {
        ProductEntity product = new ProductEntity();
        product.setCategory(category);
        product.setName(name);
        product.setSlug(slug);
        product.setSku(sku);
        product.setShortDescription(name + " summary");
        product.setDescription(name + " detailed description");
        product.setPrice(price);
        product.setStatus(ProductStatus.ACTIVE);
        product.setFeatured(true);

        InventoryEntity inventory = new InventoryEntity();
        inventory.setProduct(product);
        inventory.setAvailableQuantity(initialStock);
        inventory.setLowStockThreshold(3);
        product.setInventory(inventory);
        return productRepository.save(product);
    }

    private String registerAndReturnToken(String fullName, String email) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"%s","email":"%s","password":"Customer#2026","phone":"+1 555-0199"}
                                """.formatted(fullName, email)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("token").asText();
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

    private String checkoutBody() {
        return """
                {
                  "shippingAddress": {
                    "fullName": "Elena Vance",
                    "email": "elena.rel@shopcentral.example",
                    "phone": "+1 555-0188",
                    "addressLine1": "240 Crosby Street",
                    "city": "New York",
                    "state": "NY",
                    "postalCode": "10012",
                    "country": "United States"
                  },
                  "deliveryMethod": "STANDARD",
                  "paymentMethod": "CASH_ON_DELIVERY",
                  "promoCode": ""
                }
                """;
    }
}
