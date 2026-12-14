package com.shopcentral;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.shopcentral.common.enums.Role;
import com.shopcentral.config.AppProperties;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.AddressRepository;
import com.shopcentral.user.repository.UserRepository;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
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

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthAndUserIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AddressRepository addressRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AppProperties appProperties;

    @BeforeEach
    void cleanDatabase() {
        addressRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void registerCreatesCustomerWithHashedPasswordAndRejectsRoleEscalation() throws Exception {
        String payload = """
                {
                  "fullName": "Clara Vance",
                  "email": "  Clara.Vance@ShopCentral.Example  ",
                  "password": "Password123",
                  "phone": "+1 555-0101",
                  "role": "ADMIN"
                }
                """;

        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.email").value("clara.vance@shopcentral.example"))
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andExpect(jsonPath("$.user.password").doesNotExist())
                .andExpect(jsonPath("$.user.passwordHash").doesNotExist())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        UserEntity stored = userRepository.findByEmailIgnoreCase("clara.vance@shopcentral.example").orElseThrow();
        assertThat(stored.getRole()).isEqualTo(Role.CUSTOMER);
        assertThat(stored.getPasswordHash()).isNotEqualTo("Password123");
        assertThat(passwordEncoder.matches("Password123", stored.getPasswordHash())).isTrue();

        JsonNode body = objectMapper.readTree(result.getResponse().getContentAsString());
        assertThat(body.get("token").asText()).isNotBlank();
    }

    @Test
    void registerRejectsDuplicateEmailAndInvalidFields() throws Exception {
        createUser("Duplicate User", "dup@shopcentral.example", "Password123", Role.CUSTOMER, true);

        String duplicatePayload = """
                {
                  "fullName": "Another User",
                  "email": "DUP@shopcentral.example",
                  "password": "Password123"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(duplicatePayload))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("EMAIL_EXISTS"));

        String invalidPayload = """
                {
                  "fullName": "A",
                  "email": "not-an-email",
                  "password": "weak"
                }
                """;

        mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_FAILED"))
                .andExpect(jsonPath("$.fieldErrors.fullName").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors.email").isNotEmpty())
                .andExpect(jsonPath("$.fieldErrors.password").isNotEmpty());
    }

    @Test
    void loginAuthenticatesValidUserAndRejectsBadCredentialsOrDisabledUser() throws Exception {
        createUser("Clara Customer", "clara@shopcentral.example", "Customer@123", Role.CUSTOMER, true);
        createUser("Disabled User", "disabled@shopcentral.example", "Customer@123", Role.CUSTOMER, false);

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"CLARA@shopcentral.example","password":"Customer@123"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("clara@shopcentral.example"))
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"clara@shopcentral.example","password":"WrongPassword1"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"))
                .andExpect(jsonPath("$.message").value("Invalid email or password."));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"unknown@shopcentral.example","password":"WrongPassword1"}
                                """))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Invalid email or password."));

        mockMvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"disabled@shopcentral.example","password":"Customer@123"}
                                """))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCOUNT_DISABLED"));
    }

    @Test
    void invalidAndExpiredTokensAreRejectedAndCustomerCannotAccessAdmin() throws Exception {
        createUser("Customer User", "cust@shopcentral.example", "Customer@123", Role.CUSTOMER, true);

        String customerToken = loginAndGetToken("cust@shopcentral.example", "Customer@123");

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value("cust@shopcentral.example"));

        mockMvc.perform(get("/api/v1/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("ACCESS_DENIED"));

        mockMvc.perform(get("/api/v1/users/me")
                        .header("Authorization", "Bearer malformed.jwt.token"))
                .andExpect(status().isUnauthorized());

        SecretKey key = Keys.hmacShaKeyFor(appProperties.getJwt().getSecret().getBytes(StandardCharsets.UTF_8));
        String expiredToken = Jwts.builder()
                .subject("cust@shopcentral.example")
                .issuedAt(new Date(System.currentTimeMillis() - 120_000))
                .expiration(new Date(System.currentTimeMillis() - 60_000))
                .signWith(key)
                .compact();

        mockMvc.perform(get("/api/v1/users/me")
                        .header("Authorization", "Bearer " + expiredToken))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void profileUpdatesAndAddressOwnershipIsolationAreEnforced() throws Exception {
        createUser("Alice User", "alice@shopcentral.example", "Customer@123", Role.CUSTOMER, true);
        createUser("Bob User", "bob@shopcentral.example", "Customer@123", Role.CUSTOMER, true);

        String aliceToken = loginAndGetToken("alice@shopcentral.example", "Customer@123");
        String bobToken = loginAndGetToken("bob@shopcentral.example", "Customer@123");

        mockMvc.perform(put("/api/v1/users/me")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName": "Alice Updated", "phone": "+1 555-0199"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Alice Updated"))
                .andExpect(jsonPath("$.phone").value("+1 555-0199"))
                .andExpect(jsonPath("$.role").value("CUSTOMER"));

        MvcResult createdAddrResult = mockMvc.perform(post("/api/v1/users/me/addresses")
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "label": "Home",
                                  "recipientName": "Alice Updated",
                                  "phone": "+1 555-0199",
                                  "addressLine1": "123 Mercer Street",
                                  "city": "New York",
                                  "state": "NY",
                                  "postalCode": "10012",
                                  "country": "United States",
                                  "isDefault": true
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.label").value("Home"))
                .andExpect(jsonPath("$.isDefault").value(true))
                .andReturn();

        String addressId = objectMapper.readTree(createdAddrResult.getResponse().getContentAsString()).get("id").asText();

        mockMvc.perform(get("/api/v1/users/me/addresses")
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Bob cannot modify or delete Alice's address
        mockMvc.perform(put("/api/v1/users/me/addresses/" + addressId)
                        .header("Authorization", "Bearer " + bobToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "label": "Hijack",
                                  "recipientName": "Bob",
                                  "phone": "+1 555-0100",
                                  "addressLine1": "999 Other Street",
                                  "city": "Boston",
                                  "state": "MA",
                                  "postalCode": "02108",
                                  "country": "United States",
                                  "isDefault": true
                                }
                                """))
                .andExpect(status().isNotFound());

        mockMvc.perform(delete("/api/v1/users/me/addresses/" + addressId)
                        .header("Authorization", "Bearer " + bobToken))
                .andExpect(status().isNotFound());

        // Alice can update and delete her own address
        mockMvc.perform(put("/api/v1/users/me/addresses/" + addressId)
                        .header("Authorization", "Bearer " + aliceToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "label": "Studio",
                                  "recipientName": "Alice Updated",
                                  "phone": "+1 555-0199",
                                  "addressLine1": "123 Mercer Street",
                                  "city": "New York",
                                  "state": "NY",
                                  "postalCode": "10012",
                                  "country": "United States",
                                  "isDefault": true
                                }
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.label").value("Studio"));

        mockMvc.perform(delete("/api/v1/users/me/addresses/" + addressId)
                        .header("Authorization", "Bearer " + aliceToken))
                .andExpect(status().isNoContent());
    }

    private UserEntity createUser(String fullName, String email, String rawPassword, Role role, boolean enabled) {
        UserEntity entity = new UserEntity();
        entity.setFullName(fullName);
        entity.setEmail(email);
        entity.setPasswordHash(passwordEncoder.encode(rawPassword));
        entity.setRole(role);
        entity.setEnabled(enabled);
        return userRepository.save(entity);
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
