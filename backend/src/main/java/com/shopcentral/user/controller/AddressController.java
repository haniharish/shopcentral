package com.shopcentral.user.controller;

import com.shopcentral.security.SecurityUtils;
import com.shopcentral.user.dto.AddressRequest;
import com.shopcentral.user.dto.AddressResponse;
import com.shopcentral.user.service.AddressBookService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/users/me/addresses")
@Tag(name = "User Addresses", description = "Authenticated customer shipping address book management")
public class AddressController {

    private final AddressBookService addressBookService;

    public AddressController(AddressBookService addressBookService) {
        this.addressBookService = addressBookService;
    }

    @GetMapping
    @Operation(summary = "List saved addresses for the current user")
    public ResponseEntity<List<AddressResponse>> listAddresses() {
        return ResponseEntity.ok(addressBookService.listAddresses(SecurityUtils.requireCurrentUserId()));
    }

    @PostMapping
    @Operation(summary = "Create a new saved address for the current user")
    public ResponseEntity<AddressResponse> createAddress(@Valid @RequestBody AddressRequest request) {
        AddressResponse created = addressBookService.addAddress(SecurityUtils.requireCurrentUserId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/{addressId}")
    @Operation(summary = "Update an existing saved address owned by the current user")
    public ResponseEntity<AddressResponse> updateAddress(
            @PathVariable Long addressId,
            @Valid @RequestBody AddressRequest request
    ) {
        AddressResponse updated = addressBookService.updateAddress(
                SecurityUtils.requireCurrentUserId(),
                addressId,
                request
        );
        return ResponseEntity.ok(updated);
    }

    @DeleteMapping("/{addressId}")
    @Operation(summary = "Delete a saved address owned by the current user")
    public ResponseEntity<Void> deleteAddress(@PathVariable Long addressId) {
        addressBookService.deleteAddress(SecurityUtils.requireCurrentUserId(), addressId);
        return ResponseEntity.noContent().build();
    }
}
