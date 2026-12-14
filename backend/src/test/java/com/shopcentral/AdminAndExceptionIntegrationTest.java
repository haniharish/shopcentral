package com.shopcentral;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopcentral.cart.repository.CartItemRepository;
import com.shopcentral.cart.repository.CartRepository;
import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.DeliveryMethod;
import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.common.enums.PaymentMethod;
import com.shopcentral.common.enums.PaymentStatus;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.enums.Role;
import com.shopcentral.inventory.entity.InventoryEntity;
import com.shopcentral.inventory.repository.InventoryAdjustmentRepository;
import com.shopcentral.inventory.repository.InventoryRepository;
import com.shopcentral.order.entity.OrderEntity;
import com.shopcentral.order.entity.OrderItemEntity;
import com.shopcentral.order.entity.ShippingAddressEmbeddable;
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

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminAndExceptionIntegrationTest {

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

    private UserEntity customer;
    private ProductEntity product;
    private OrderEntity pendingOrder;
    private OrderEntity paidDeliveredOrder;
    private String adminToken;
    private String customerToken;

    @BeforeEach
    void setUp() throws Exception {
        cleanAll();

        CategoryEntity cat = new CategoryEntity();
        cat.setName("Fashion");
        cat.setSlug("fashion");
        cat.setDescription("Tailored garments");
        cat.setActive(true);
        cat = categoryRepository.save(cat);

        product = new ProductEntity();
        product.setCategory(cat);
        product.setName("Linen Overshirt");
        product.setSlug("linen-overshirt");
        product.setSku("SC-FASH-010");
        product.setShortDescription("Relaxed linen overshirt");
        product.setDescription("Woven Belgian linen overshirt in warm sand.");
        product.setPrice(new BigDecimal("140.00"));
        product.setStatus(ProductStatus.ACTIVE);
        product.setImages(List.of("/images/prod-linen-overshirt.jpg"));
        InventoryEntity inv = new InventoryEntity();
        inv.setProduct(product);
        inv.setAvailableQuantity(5);
        inv.setLowStockThreshold(8);
        product.setInventory(inv);
        product = productRepository.save(product);

        customer = saveUser("Clara Vance", "clara@shopcentral.example", "Customer@123", Role.CUSTOMER);
        saveUser("Admin Lead", "admin@shopcentral.example", "Admin@123", Role.ADMIN);

        pendingOrder = createOrder("SC-2026-1001", customer, OrderStatus.PENDING, PaymentStatus.UNPAID, new BigDecimal("140.00"));
        paidDeliveredOrder = createOrder("SC-2026-1002", customer, OrderStatus.DELIVERED, PaymentStatus.PAID, new BigDecimal("280.00"));

        adminToken = login("admin@shopcentral.example", "Admin@123");
        customerToken = login("clara@shopcentral.example", "Customer@123");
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
    void adminDashboardOrdersAndCustomersReturnDatabaseMetricsAndProtectSensitiveFields() throws Exception {
        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").value(1))
                .andExpect(jsonPath("$.activeProducts").value(1))
                .andExpect(jsonPath("$.totalOrders").value(2))
                .andExpect(jsonPath("$.pendingOrders").value(1))
                .andExpect(jsonPath("$.totalCustomers").value(1))
                .andExpect(jsonPath("$.totalRevenue").value(280.00))
                .andExpect(jsonPath("$.lowStockCount").value(1))
                .andExpect(jsonPath("$.isDemoData").value(false))
                .andExpect(jsonPath("$.recentOrders.length()").value(2));

        mockMvc.perform(get("/api/v1/admin/customers")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content.length()").value(1))
                .andExpect(jsonPath("$.content[0].email").value("clara@shopcentral.example"))
                .andExpect(jsonPath("$.content[0].orderCount").value(2))
                .andExpect(jsonPath("$.content[0].totalSpent").value(420.00))
                .andExpect(jsonPath("$.content[0].password").doesNotExist())
                .andExpect(jsonPath("$.content[0].passwordHash").doesNotExist());

        mockMvc.perform(get("/api/v1/admin/customers/" + customer.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.orderCount").value(2));

        // Customer blocked from all admin endpoints
        mockMvc.perform(get("/api/v1/admin/customers")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));
    }

    @Test
    void adminOrderStatusTransitionsEnforceLifecycleAndRestoreStockOnCancel() throws Exception {
        // Invalid transition: DELIVERED -> PENDING
        mockMvc.perform(patch("/api/v1/admin/orders/" + paidDeliveredOrder.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "PENDING"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_ORDER_STATE"));

        // Valid transition: PENDING -> CONFIRMED -> CANCELLED (restores 1 unit: 5 -> 6)
        mockMvc.perform(patch("/api/v1/admin/orders/" + pendingOrder.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "CONFIRMED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        mockMvc.perform(patch("/api/v1/admin/orders/" + pendingOrder.getId() + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "CANCELLED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        assertThat(inventoryRepository.findByProductId(product.getId()).orElseThrow().getAvailableQuantity()).isEqualTo(6);
    }

    @Test
    void exceptionHandlersAndOpenApiDocsWorkCleanly() throws Exception {
        // Malformed JSON -> 400
        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{invalid-json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MALFORMED_REQUEST"));

        // Method not allowed -> 405
        mockMvc.perform(post("/api/v1/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.code").value("METHOD_NOT_ALLOWED"));

        // Unknown route -> 404 (not 500)
        mockMvc.perform(get("/api/v1/nonexistent-endpoint")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("RESOURCE_NOT_FOUND"));

        // OpenAPI JSON docs available in test profile
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("ShopCentral REST API"));
    }

    private OrderEntity createOrder(
            String orderNumber,
            UserEntity owner,
            OrderStatus status,
            PaymentStatus paymentStatus,
            BigDecimal total
    ) {
        OrderEntity order = new OrderEntity();
        order.setOrderNumber(orderNumber);
        order.setUser(owner);
        order.setCustomerName(owner.getFullName());
        order.setCustomerEmail(owner.getEmail());
        order.setStatus(status);
        order.setPaymentStatus(paymentStatus);
        order.setPaymentMethod(PaymentMethod.CASH_ON_DELIVERY);
        order.setDeliveryMethod(DeliveryMethod.STANDARD);
        order.setSubtotal(total);
        order.setShippingFee(BigDecimal.ZERO);
        order.setDiscountAmount(BigDecimal.ZERO);
        order.setTotalAmount(total);

        ShippingAddressEmbeddable addr = new ShippingAddressEmbeddable();
        addr.setFullName(owner.getFullName());
        addr.setEmail(owner.getEmail());
        addr.setPhone("+1 555-0100");
        addr.setAddressLine1("101 Mercer Street");
        addr.setCity("New York");
        addr.setState("NY");
        addr.setPostalCode("10012");
        addr.setCountry("United States");
        order.setShippingAddress(addr);

        OrderItemEntity item = new OrderItemEntity();
        item.setOrder(order);
        item.setProduct(product);
        item.setProductNameSnapshot(product.getName());
        item.setProductSlugSnapshot(product.getSlug());
        item.setProductSkuSnapshot(product.getSku());
        item.setProductImageSnapshot("/images/prod-linen-overshirt.jpg");
        item.setUnitPriceSnapshot(product.getPrice());
        item.setQuantity(1);
        item.setLineTotal(total);
        order.getItems().add(item);

        return orderRepository.save(order);
    }

    private UserEntity saveUser(String fullName, String email, String rawPassword, Role role) {
        UserEntity user = new UserEntity();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        user.setEnabled(true);
        return userRepository.save(user);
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
