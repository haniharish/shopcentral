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
import com.shopcentral.product.entity.ProductEntity;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.UserRepository;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CartIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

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

    private ProductEntity activeProduct;
    private ProductEntity inactiveProduct;
    private String aliceToken;
    private String bobToken;

    @BeforeEach
    void setUp() throws Exception {
        cartItemRepository.deleteAll();
        cartRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();

        CategoryEntity cat = new CategoryEntity();
        cat.setName("Home");
        cat.setSlug("home");
        cat.setDescription("Curated home objects");
        cat.setActive(true);
        cat = categoryRepository.save(cat);

        activeProduct = createProduct(cat, "Stoneware Pitcher", "stoneware-pitcher", "SC-HOME-001", new BigDecimal("50.00"), 5, ProductStatus.ACTIVE);
        inactiveProduct = createProduct(cat, "Archived Vase", "archived-vase", "SC-HOME-002", new BigDecimal("40.00"), 5, ProductStatus.ARCHIVED);

        createUser("Alice", "alice@shopcentral.example", "Customer@123");
        createUser("Bob", "bob@shopcentral.example", "Customer@123");

        aliceToken = loginAndGetToken("alice@shopcentral.example", "Customer@123");
        bobToken = loginAndGetToken("bob@shopcentral.example", "Customer@123");
    }

    @Test
    void cartLifecycleCalculatesServerTotalsMergesItemsAndEnforcesOwnership() throws Exception {
        // Empty cart
        mockMvc.perform(get("/api/v1/cart")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(0))
                .andExpect(jsonPath("$.subtotal").value(0))
                .andExpect(jsonPath("$.total").value(0));

        // Add 2 units ($100 subtotal + $12 shipping = $112)
        MvcResult addResult = mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 2}
                                """.formatted(activeProduct.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.itemCount").value(2))
                .andExpect(jsonPath("$.subtotal").value(100.00))
                .andExpect(jsonPath("$.shippingEstimate").value(12.00))
                .andExpect(jsonPath("$.total").value(112.00))
                .andReturn();

        JsonNode addJson = objectMapper.readTree(addResult.getResponse().getContentAsString());
        String itemId = addJson.get("items").get(0).get("id").asText();

        // Adding same product merges quantity (2 + 1 = 3 -> $150 subtotal -> free shipping -> $150 total)
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 1}
                                """.formatted(activeProduct.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.itemCount").value(3))
                .andExpect(jsonPath("$.subtotal").value(150.00))
                .andExpect(jsonPath("$.shippingEstimate").value(0.00))
                .andExpect(jsonPath("$.total").value(150.00));

        // Bob cannot modify or delete Alice's cart item
        mockMvc.perform(patch("/api/v1/cart/items/" + itemId)
                        .header("Authorization", "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"quantity": 1}
                                """))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/cart/items/" + itemId)
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        // Update quantity
        mockMvc.perform(patch("/api/v1/cart/items/" + itemId)
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"quantity": 4}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.itemCount").value(4))
                .andExpect(jsonPath("$.subtotal").value(200.00));

        // Server recalculates when product price changes in DB
        activeProduct.setPrice(new BigDecimal("60.00"));
        productRepository.save(activeProduct);

        mockMvc.perform(get("/api/v1/cart")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.subtotal").value(240.00));

        // Clear cart
        mockMvc.perform(delete("/api/v1/cart")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(0))
                .andExpect(jsonPath("$.subtotal").value(0));
    }

    @Test
    void cartRejectsInvalidQuantityInactiveProductAndInsufficientStock() throws Exception {
        // Zero quantity
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 0}
                                """.formatted(activeProduct.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        // Inactive product
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 1}
                                """.formatted(inactiveProduct.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PRODUCT_UNAVAILABLE"));

        // Exceeds available stock (5)
        mockMvc.perform(post("/api/v1/cart/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d, "quantity": 6}
                                """.formatted(activeProduct.getId())))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_STOCK"));
    }

    private ProductEntity createProduct(
            CategoryEntity cat, String name, String slug, String sku,
            BigDecimal price, int stock, ProductStatus status
    ) {
        ProductEntity p = new ProductEntity();
        p.setCategory(cat);
        p.setName(name);
        p.setSlug(slug);
        p.setSku(sku);
        p.setShortDescription(name + " summary");
        p.setDescription("Full description for " + name);
        p.setPrice(price);
        p.setStatus(status);
        p.setImages(List.of("/images/prod-stoneware-pitcher.jpg"));

        InventoryEntity inv = new InventoryEntity();
        inv.setProduct(p);
        inv.setAvailableQuantity(stock);
        inv.setLowStockThreshold(8);
        p.setInventory(inv);
        return productRepository.save(p);
    }

    private void createUser(String fullName, String email, String rawPassword) {
        UserEntity user = new UserEntity();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(Role.CUSTOMER);
        user.setEnabled(true);
        userRepository.save(user);
    }

    private String loginAndGetToken(String email, String password) throws Exception {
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
