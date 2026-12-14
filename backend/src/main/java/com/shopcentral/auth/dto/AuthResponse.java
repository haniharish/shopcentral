package com.shopcentral.auth.dto;

import com.shopcentral.user.dto.UserResponse;

public record AuthResponse(
        UserResponse user,
        String token,
        String tokenType,
        long expiresInMs,
        String message
) {}
