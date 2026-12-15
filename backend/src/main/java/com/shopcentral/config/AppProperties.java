package com.shopcentral.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

import java.math.BigDecimal;
import java.util.List;

@Validated
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    @Valid
    private final Jwt jwt = new Jwt();

    @Valid
    private final Cors cors = new Cors();

    @Valid
    private final Commerce commerce = new Commerce();

    @Valid
    private final OpenApi openapi = new OpenApi();

    private final Seed seed = new Seed();

    private final BootstrapAdmin bootstrapAdmin = new BootstrapAdmin();

    public Jwt getJwt() {
        return jwt;
    }

    public Cors getCors() {
        return cors;
    }

    public Commerce getCommerce() {
        return commerce;
    }

    public OpenApi getOpenapi() {
        return openapi;
    }

    public Seed getSeed() {
        return seed;
    }

    public BootstrapAdmin getBootstrapAdmin() {
        return bootstrapAdmin;
    }

    public static class Jwt {
        @NotBlank(message = "JWT_SECRET must be configured")
        @Size(min = 32, message = "JWT_SECRET must be at least 32 characters (256 bits)")
        private String secret;

        @Positive
        private long expirationMs = 86_400_000L;

        public String getSecret() {
            return secret;
        }

        public void setSecret(String secret) {
            this.secret = secret;
        }

        public long getExpirationMs() {
            return expirationMs;
        }

        public void setExpirationMs(long expirationMs) {
            this.expirationMs = expirationMs;
        }
    }

    public static class Cors {
        @NotEmpty
        private List<String> allowedOrigins = List.of("http://localhost:5181");

        public List<String> getAllowedOrigins() {
            return allowedOrigins;
        }

        public void setAllowedOrigins(List<String> allowedOrigins) {
            this.allowedOrigins = allowedOrigins;
        }
    }

    public static class Commerce {
        @DecimalMin("0.00")
        private BigDecimal freeShippingThreshold = new BigDecimal("120.00");

        @DecimalMin("0.00")
        private BigDecimal standardShippingFee = new BigDecimal("12.00");

        @DecimalMin("0.00")
        private BigDecimal expressShippingFee = new BigDecimal("24.00");

        @Min(0)
        private int lowStockThreshold = 8;

        @Min(1)
        @Max(100)
        private int maxPageSize = 50;

        public BigDecimal getFreeShippingThreshold() {
            return freeShippingThreshold;
        }

        public void setFreeShippingThreshold(BigDecimal freeShippingThreshold) {
            this.freeShippingThreshold = freeShippingThreshold;
        }

        public BigDecimal getStandardShippingFee() {
            return standardShippingFee;
        }

        public void setStandardShippingFee(BigDecimal standardShippingFee) {
            this.standardShippingFee = standardShippingFee;
        }

        public BigDecimal getExpressShippingFee() {
            return expressShippingFee;
        }

        public void setExpressShippingFee(BigDecimal expressShippingFee) {
            this.expressShippingFee = expressShippingFee;
        }

        public int getLowStockThreshold() {
            return lowStockThreshold;
        }

        public void setLowStockThreshold(int lowStockThreshold) {
            this.lowStockThreshold = lowStockThreshold;
        }

        public int getMaxPageSize() {
            return maxPageSize;
        }

        public void setMaxPageSize(int maxPageSize) {
            this.maxPageSize = maxPageSize;
        }
    }

    public static class OpenApi {
        private boolean enabled = false;

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }
    }

    public static class Seed {
        private boolean enabled = false;

        public boolean isEnabled() {
            return enabled;
        }

        public void setEnabled(boolean enabled) {
            this.enabled = enabled;
        }
    }

    public static class BootstrapAdmin {
        private String email = "";
        private String password = "";
        private String fullName = "ShopCentral Admin";

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }
    }
}
