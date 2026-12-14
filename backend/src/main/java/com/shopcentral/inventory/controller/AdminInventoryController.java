package com.shopcentral.inventory.controller;

import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.inventory.dto.InventoryAdjustmentLogResponse;
import com.shopcentral.inventory.dto.InventoryAdjustmentRequest;
import com.shopcentral.inventory.dto.InventoryRecordResponse;
import com.shopcentral.inventory.service.InventoryService;
import com.shopcentral.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/admin/inventory")
@Tag(name = "Admin Inventory", description = "Authoritative inventory control and adjustment history (ADMIN role required)")
public class AdminInventoryController {

    private final InventoryService inventoryService;

    public AdminInventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping
    @Operation(summary = "List paginated product inventory records")
    public ResponseEntity<PagedResponse<InventoryRecordResponse>> listInventory(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return ResponseEntity.ok(inventoryService.listInventory(search, page, size));
    }

    @GetMapping("/adjustments")
    @Operation(summary = "List paginated inventory adjustment audit logs")
    public ResponseEntity<PagedResponse<InventoryAdjustmentLogResponse>> listAdjustments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        return ResponseEntity.ok(inventoryService.listAdjustmentLogs(page, size));
    }

    @GetMapping("/{productId}")
    @Operation(summary = "Get inventory details for a single product")
    public ResponseEntity<InventoryRecordResponse> getInventory(@PathVariable Long productId) {
        return ResponseEntity.ok(inventoryService.getInventory(productId));
    }

    @PatchMapping("/{productId}")
    @Operation(summary = "Adjust authoritative stock quantity and record an audit entry")
    public ResponseEntity<InventoryRecordResponse> adjustInventory(
            @PathVariable Long productId,
            @Valid @RequestBody InventoryAdjustmentRequest request
    ) {
        String adminActor = SecurityUtils.requireCurrentUser().getFullName();
        return ResponseEntity.ok(inventoryService.adjustStock(productId, request, adminActor));
    }
}
