package com.shopcentral.auth.service;

import com.shopcentral.auth.dto.AuthResponse;
import com.shopcentral.auth.dto.LoginRequest;
import com.shopcentral.auth.dto.RegisterRequest;
import com.shopcentral.common.enums.Role;
import com.shopcentral.common.exception.ConflictException;
import com.shopcentral.config.AppProperties;
import com.shopcentral.security.CustomUserDetails;
import com.shopcentral.security.JwtTokenProvider;
import com.shopcentral.user.dto.UserResponse;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.mapper.UserMapper;
import com.shopcentral.user.repository.UserRepository;
import com.shopcentral.user.service.UserProfileService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class AuthService {

    private static final Logger log = LoggerFactory.getLogger(AuthService.class);

    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final UserProfileService userProfileService;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final AppProperties appProperties;

    public AuthService(
            UserRepository userRepository,
            UserMapper userMapper,
            UserProfileService userProfileService,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider,
            AppProperties appProperties
    ) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
        this.userProfileService = userProfileService;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.appProperties = appProperties;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ConflictException("EMAIL_EXISTS", "An account with this email address already exists.");
        }

        UserEntity entity = new UserEntity();
        entity.setFullName(request.fullName().trim());
        entity.setEmail(normalizedEmail);
        entity.setPasswordHash(passwordEncoder.encode(request.password()));
        entity.setPhoneNumber(normalizeOptionalPhone(request.phone()));
        // Public registration always assigns CUSTOMER; ADMIN privileges cannot be self-assigned
        entity.setRole(Role.CUSTOMER);
        entity.setEnabled(true);

        UserEntity saved = userRepository.save(entity);
        String token = jwtTokenProvider.generateToken(saved.getId(), saved.getEmail(), saved.getRole());

        log.info("Registered customer account id={}", saved.getId());
        return new AuthResponse(
                userMapper.toUserResponse(saved),
                token,
                "Bearer",
                appProperties.getJwt().getExpirationMs(),
                "Account created successfully."
        );
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(normalizedEmail, request.password())
        );

        CustomUserDetails principal = (CustomUserDetails) authentication.getPrincipal();
        UserResponse user = userProfileService.fetchCurrentProfile(principal.getId());
        String token = jwtTokenProvider.generateToken(principal.getId(), principal.getEmail(), principal.getRole());

        log.info("Authenticated user id={} role={}", principal.getId(), principal.getRole());
        return new AuthResponse(
                user,
                token,
                "Bearer",
                appProperties.getJwt().getExpirationMs(),
                "Signed in successfully."
        );
    }

    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(Long userId) {
        return userProfileService.fetchCurrentProfile(userId);
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private String normalizeOptionalPhone(String phone) {
        if (phone == null || phone.isBlank()) {
            return null;
        }
        return phone.trim();
    }
}
