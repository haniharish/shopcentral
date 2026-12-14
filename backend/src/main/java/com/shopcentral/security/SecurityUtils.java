package com.shopcentral.security;

import com.shopcentral.common.exception.UnauthorizedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static CustomUserDetails requireCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof CustomUserDetails principal)) {
            throw new UnauthorizedException("AUTHENTICATION_REQUIRED", "Authentication is required.");
        }
        return principal;
    }

    public static Long requireCurrentUserId() {
        return requireCurrentUser().getId();
    }
}
