package com.shopcentral.user.dto;

import com.shopcentral.common.enums.Role;
import java.time.Instant;

public record UserResponse(
        String id,
        String fullName,
        String email,
        String phone,
        Role role,
        boolean enabled,
        Instant createdAt
) {}
