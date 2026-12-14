package com.shopcentral;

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
class ProductCatalogIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private CartRepository cartRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    private CategoryEntity electronics;
    private CategoryEntity fashion;
    private ProductEntity activeHeadphones;
    private ProductEntity activeCoat;
    private ProductEntity draftLamp;

    @BeforeEach
    void setUp() {
        cartItemRepository.deleteAll();
        cartRepository.deleteAll();
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();

        electronics = saveCategory("Electronics", "electronics", "Precision audio and workspace electronics", true);
        fashion = saveCategory("Fashion", "fashion", "Tailored essentials and outerwear", true);

        activeHeadphones = saveProduct(
                electronics, "Studio Reference Headphones", "studio-reference-headphones", "SC-ELEC-001",
                new BigDecimal("295.00"), 15, ProductStatus.ACTIVE, true
        );
        activeCoat = saveProduct(
                fashion, "Merino Wool Overcoat", "merino-wool-overcoat", "SC-FASH-001",
                new BigDecimal("180.00"), 0, ProductStatus.ACTIVE, false
        );
        draftLamp = saveProduct(
                electronics, "Draft Desk Lamp", "draft-desk-lamp", "SC-ELEC-999",
                new BigDecimal("95.00"), 10, ProductStatus.DRAFT, true
        );
    }

    @Test
    void publicCatalogListsSearchesFiltersSortsAndPaginatesActiveProducts() throws Exception {
        // Excludes DRAFT product
        mockMvc.perform(get("/api/v1/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content.length()").value(2));

        // Search
        mockMvc.perform(get("/api/v1/products").param("search", "Headphones"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].sku").value("SC-ELEC-001"));

        // Category + Price range + inStockOnly
        mockMvc.perform(get("/api/v1/products")
                        .param("category", "electronics")
                        .param("minPrice", "200")
                        .param("maxPrice", "350")
                        .param("inStockOnly", "true"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].slug").value("studio-reference-headphones"));

        // Sorting & pagination
        mockMvc.perform(get("/api/v1/products")
                        .param("sort", "price,asc")
                        .param("page", "0")
                        .param("size", "1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalPages").value(2))
                .andExpect(jsonPath("$.first").value(true))
                .andExpect(jsonPath("$.content[0].slug").value("merino-wool-overcoat"));

        // Categories include active product counts
        mockMvc.perform(get("/api/v1/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void publicDetailHidesDraftAndMissingProducts() throws Exception {
        mockMvc.perform(get("/api/v1/products/" + activeHeadphones.getId()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Studio Reference Headphones"));

        mockMvc.perform(get("/api/v1/products/slug/" + activeCoat.getSlug()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.sku").value("SC-FASH-001"));

        mockMvc.perform(get("/api/v1/products/" + draftLamp.getId()))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/products/slug/" + draftLamp.getSlug()))
                .andExpect(status().isNotFound());

        mockMvc.perform(get("/api/v1/products/999999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void adminProductCreationValidatesRoleSkuPriceAndCategoryIntegrity() throws Exception {
        saveUser("Admin", "admin@shopcentral.example", "Admin@123", Role.ADMIN);
        saveUser("Customer", "cust@shopcentral.example", "Customer@123", Role.CUSTOMER);

        String adminToken = loginAndGetToken("admin@shopcentral.example", "Admin@123");
        String customerToken = loginAndGetToken("cust@shopcentral.example", "Customer@123");

        String createBody = """
                {
                  "name": "Acoustic Desk Speaker",
                  "description": "Compact precision wireless desk speaker with aluminum housing.",
                  "categoryId": %d,
                  "price": 240.00,
                  "originalPrice": 280.00,
                  "stock": 14,
                  "sku": "SC-ELEC-002",
                  "images": ["/images/prod-desk-speaker.jpg"],
                  "status": "ACTIVE",
                  "featured": true
                }
                """.formatted(electronics.getId());

        // Customer blocked
        mockMvc.perform(post("/api/v1/admin/products")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody))
                .andExpect(status().isForbidden());

        // Admin creates successfully
        MvcResult createdResult = mockMvc.perform(post("/api/v1/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sku").value("SC-ELEC-002"))
                .andExpect(jsonPath("$.stock").value(14))
                .andReturn();

        String createdId = objectMapper.readTree(createdResult.getResponse().getContentAsString()).get("id").asText();

        // Duplicate SKU rejected
        mockMvc.perform(post("/api/v1/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("SKU_EXISTS"));

        // Negative price rejected
        mockMvc.perform(post("/api/v1/admin/products")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(createBody.replace("240.00", "-10.00").replace("SC-ELEC-002", "SC-ELEC-003")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"));

        // Category in use cannot be deleted
        mockMvc.perform(delete("/api/v1/admin/categories/" + electronics.getId())
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("CATEGORY_IN_USE"));

        // Status patch works
        mockMvc.perform(patch("/api/v1/admin/products/" + createdId + "/status")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"status": "ARCHIVED"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ARCHIVED"));
    }

    private CategoryEntity saveCategory(String name, String slug, String desc, boolean active) {
        CategoryEntity cat = new CategoryEntity();
        cat.setName(name);
        cat.setSlug(slug);
        cat.setDescription(desc);
        cat.setImageUrl("/images/cat-" + slug + ".jpg");
        cat.setActive(active);
        return categoryRepository.save(cat);
    }

    private ProductEntity saveProduct(
            CategoryEntity cat, String name, String slug, String sku,
            BigDecimal price, int stock, ProductStatus status, boolean featured
    ) {
        ProductEntity p = new ProductEntity();
        p.setCategory(cat);
        p.setName(name);
        p.setSlug(slug);
        p.setSku(sku);
        p.setShortDescription(name + " summary");
        p.setDescription("Detailed description for " + name);
        p.setPrice(price);
        p.setStatus(status);
        p.setFeatured(featured);
        p.setImages(List.of("/images/prod-studio-headphones.jpg"));

        InventoryEntity inv = new InventoryEntity();
        inv.setProduct(p);
        inv.setAvailableQuantity(stock);
        inv.setLowStockThreshold(8);
        p.setInventory(inv);
        return productRepository.save(p);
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
