package com.shopcentral;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopcentral.category.entity.CategoryEntity;
import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.enums.Role;
import com.shopcentral.inventory.entity.InventoryEntity;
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

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class WishlistIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private WishlistItemRepository wishlistItemRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private ProductEntity activeProduct;
    private ProductEntity draftProduct;
    private String aliceToken;
    private String bobToken;

    @BeforeEach
    void setUp() throws Exception {
        clean();

        CategoryEntity cat = new CategoryEntity();
        cat.setName("Lifestyle");
        cat.setSlug("lifestyle");
        cat.setDescription("Daily carry and stationary");
        cat.setActive(true);
        cat = categoryRepository.save(cat);

        activeProduct = createProduct(cat, "Solid Brass Pen", "solid-brass-pen", "SC-LIFE-001", ProductStatus.ACTIVE);
        draftProduct = createProduct(cat, "Draft Pen", "draft-pen", "SC-LIFE-999", ProductStatus.DRAFT);

        saveUser("Alice", "alice@shopcentral.example", "Customer@123");
        saveUser("Bob", "bob@shopcentral.example", "Customer@123");

        aliceToken = login("alice@shopcentral.example", "Customer@123");
        bobToken = login("bob@shopcentral.example", "Customer@123");
    }

    @AfterEach
    void tearDown() {
        clean();
    }

    private void clean() {
        wishlistItemRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void wishlistDeduplicatesEnforcesOwnershipAndRejectsInactiveProducts() throws Exception {
        mockMvc.perform(post("/api/v1/wishlist/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d}
                                """.formatted(activeProduct.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Duplicate add is idempotent
        mockMvc.perform(post("/api/v1/wishlist/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d}
                                """.formatted(activeProduct.getId())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Inactive product rejected
        mockMvc.perform(post("/api/v1/wishlist/items")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"productId": %d}
                                """.formatted(draftProduct.getId())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("PRODUCT_UNAVAILABLE"));

        // Bob has empty wishlist and cannot delete Alice's item
        mockMvc.perform(get("/api/v1/wishlist")
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(delete("/api/v1/wishlist/items/" + activeProduct.getId())
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        // Alice can remove her item
        mockMvc.perform(delete("/api/v1/wishlist/items/" + activeProduct.getId())
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    private ProductEntity createProduct(CategoryEntity cat, String name, String slug, String sku, ProductStatus status) {
        ProductEntity p = new ProductEntity();
        p.setCategory(cat);
        p.setName(name);
        p.setSlug(slug);
        p.setSku(sku);
        p.setShortDescription(name + " summary");
        p.setDescription("Description for " + name);
        p.setPrice(new BigDecimal("65.00"));
        p.setStatus(status);
        p.setImages(List.of("/images/prod-brass-pen.jpg"));
        InventoryEntity inv = new InventoryEntity();
        inv.setProduct(p);
        inv.setAvailableQuantity(10);
        inv.setLowStockThreshold(8);
        p.setInventory(inv);
        return productRepository.save(p);
    }

    private void saveUser(String fullName, String email, String rawPassword) {
        UserEntity user = new UserEntity();
        user.setFullName(fullName);
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setRole(Role.CUSTOMER);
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
