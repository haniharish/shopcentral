package com.shopcentral.auth.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 190, message = "Email cannot exceed 190 characters")
        String email,

        @NotBlank(message = "Password is required")
        @Size(min = 8, max = 100, message = "Password must be between 8 and 100 characters")
        @Pattern(
                regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d).*$",
                message = "Password must include uppercase, lowercase, and numeric characters"
        )
        String password,

        @JsonAlias("phoneNumber")
        @Pattern(
                regexp = "^$|^[+\\d\\s()-]{7,20}$",
                message = "Phone number must be between 7 and 20 valid characters"
        )
        String phone
) {
    public RegisterRequest {
        if (email != null) {
            email = email.trim();
        }
    }
}
