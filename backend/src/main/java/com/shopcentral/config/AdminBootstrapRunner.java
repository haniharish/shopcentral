package com.shopcentral.config;

import com.shopcentral.common.enums.Role;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

/**
 * Safely provisions an initial ADMIN account solely when BOOTSTRAP_ADMIN_EMAIL and
 * BOOTSTRAP_ADMIN_PASSWORD environment variables are explicitly supplied.
 * Never creates hardcoded default administrator credentials.
 */
@Component
@Order(1)
public class AdminBootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminBootstrapRunner.class);

    private final AppProperties appProperties;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminBootstrapRunner(
            AppProperties appProperties,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.appProperties = appProperties;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String email = appProperties.getBootstrapAdmin().getEmail();
        String rawPassword = appProperties.getBootstrapAdmin().getPassword();
        if (email == null || email.isBlank() || rawPassword == null || rawPassword.isBlank()) {
            return;
        }

        String normalizedEmail = email.trim().toLowerCase(Locale.ROOT);
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            return;
        }

        if (rawPassword.length() < 8) {
            log.warn("Skipping admin bootstrap: BOOTSTRAP_ADMIN_PASSWORD must be at least 8 characters.");
            return;
        }

        UserEntity admin = new UserEntity();
        admin.setFullName(appProperties.getBootstrapAdmin().getFullName().trim());
        admin.setEmail(normalizedEmail);
        admin.setPasswordHash(passwordEncoder.encode(rawPassword));
        admin.setRole(Role.ADMIN);
        admin.setEnabled(true);
        userRepository.save(admin);

        log.info("Bootstrapped initial ADMIN account for email={}", normalizedEmail);
    }
}
