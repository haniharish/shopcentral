package com.shopcentral.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record AddressRequest(
        @NotBlank(message = "Address label is required")
        @Size(min = 2, max = 60, message = "Label must be between 2 and 60 characters")
        String label,

        @NotBlank(message = "Recipient name is required")
        @Size(min = 2, max = 100, message = "Recipient name must be between 2 and 100 characters")
        String recipientName,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+\\d\\s()-]{7,20}$", message = "Phone number format is invalid")
        String phone,

        @NotBlank(message = "Street address is required")
        @Size(min = 5, max = 200, message = "Address line 1 must be between 5 and 200 characters")
        String addressLine1,

        @Size(max = 200, message = "Address line 2 cannot exceed 200 characters")
        String addressLine2,

        @NotBlank(message = "City is required")
        @Size(min = 2, max = 80)
        String city,

        @NotBlank(message = "State or province is required")
        @Size(min = 2, max = 80)
        String state,

        @NotBlank(message = "Postal code is required")
        @Pattern(regexp = "^[A-Za-z0-9\\s-]{3,12}$", message = "Postal code format is invalid")
        String postalCode,

        @NotBlank(message = "Country is required")
        @Size(min = 2, max = 80)
        String country,

        boolean isDefault
) {}
