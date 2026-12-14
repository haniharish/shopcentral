package com.shopcentral.user.dto;

import com.fasterxml.jackson.annotation.JsonAlias;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters")
        String fullName,

        @JsonAlias("phoneNumber")
        @Pattern(
                regexp = "^$|^[+\\d\\s()-]{7,20}$",
                message = "Phone number must be between 7 and 20 valid characters"
        )
        String phone
) {}
