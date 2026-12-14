package com.shopcentral;

import com.shopcentral.category.repository.CategoryRepository;
import com.shopcentral.common.enums.Role;
import com.shopcentral.config.AdminBootstrapRunner;
import com.shopcentral.config.AppProperties;
import com.shopcentral.config.DevCatalogSeeder;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest
@ActiveProfiles("test")
class DevSeederAndAdminBootstrapTest {

    @Autowired
    private AppProperties appProperties;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    @AfterEach
    void clean() {
        productRepository.deleteAll();
        categoryRepository.deleteAll();
        userRepository.deleteAll();
        appProperties.getSeed().setEnabled(false);
        appProperties.getBootstrapAdmin().setEmail("");
        appProperties.getBootstrapAdmin().setPassword("");
    }

    @Test
    void devCatalogSeederPopulatesSixCategoriesAndTwelveProductsIdempotently() {
        appProperties.getSeed().setEnabled(true);
        DevCatalogSeeder seeder = new DevCatalogSeeder(appProperties, categoryRepository, productRepository);

        seeder.run(new DefaultApplicationArguments());
        assertThat(categoryRepository.count()).isEqualTo(6);
        assertThat(productRepository.count()).isEqualTo(12);

        // Second run must remain idempotent
        seeder.run(new DefaultApplicationArguments());
        assertThat(categoryRepository.count()).isEqualTo(6);
        assertThat(productRepository.count()).isEqualTo(12);
    }

    @Test
    void adminBootstrapProvisionsAdminOnlyWhenEnvCredentialsAreProvided() {
        AdminBootstrapRunner runner = new AdminBootstrapRunner(appProperties, userRepository, passwordEncoder);

        // Blank credentials -> no admin created
        runner.run(new DefaultApplicationArguments());
        assertThat(userRepository.count()).isZero();

        // Explicit env credentials -> hashed ADMIN provisioned once
        appProperties.getBootstrapAdmin().setEmail("ops.admin@shopcentral.local");
        appProperties.getBootstrapAdmin().setPassword("SecureAdmin!99");
        appProperties.getBootstrapAdmin().setFullName("Ops Admin");

        runner.run(new DefaultApplicationArguments());
        UserEntity admin = userRepository.findByEmailIgnoreCase("ops.admin@shopcentral.local").orElseThrow();
        assertThat(admin.getRole()).isEqualTo(Role.ADMIN);
        assertThat(passwordEncoder.matches("SecureAdmin!99", admin.getPasswordHash())).isTrue();

        // Idempotent second call
        runner.run(new DefaultApplicationArguments());
        assertThat(userRepository.count()).isEqualTo(1);
    }
}
