package com.shopcentral.order.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record ShippingAddressDto(
        @NotBlank(message = "Full name is required")
        @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 190)
        String email,

        @NotBlank(message = "Phone number is required")
        @Pattern(regexp = "^[+\\d\\s()-]{7,20}$", message = "Phone number format is invalid")
        String phone,

        @NotBlank(message = "Street address is required")
        @Size(min = 5, max = 200, message = "Address line 1 must be between 5 and 200 characters")
        String addressLine1,

        @Size(max = 200)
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
        String country
) {
    public ShippingAddressDto {
        if (email != null) {
            email = email.trim();
        }
    }
}
