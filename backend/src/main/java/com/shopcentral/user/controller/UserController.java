package com.shopcentral.user.controller;

import com.shopcentral.security.SecurityUtils;
import com.shopcentral.user.dto.UpdateProfileRequest;
import com.shopcentral.user.dto.UserResponse;
import com.shopcentral.user.service.UserProfileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/users/me")
@Tag(name = "User Profile", description = "Authenticated customer profile retrieval and updates")
public class UserController {

    private final UserProfileService userProfileService;

    public UserController(UserProfileService userProfileService) {
        this.userProfileService = userProfileService;
    }

    @GetMapping
    @Operation(summary = "Get current authenticated user profile")
    public ResponseEntity<UserResponse> getProfile() {
        return ResponseEntity.ok(userProfileService.fetchCurrentProfile(SecurityUtils.requireCurrentUserId()));
    }

    @PutMapping
    @Operation(summary = "Update current authenticated user profile (fullName and phone only)")
    public ResponseEntity<UserResponse> updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return ResponseEntity.ok(
                userProfileService.saveProfileChanges(SecurityUtils.requireCurrentUserId(), request)
        );
    }
}
