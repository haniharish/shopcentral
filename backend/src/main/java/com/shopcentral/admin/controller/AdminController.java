package com.shopcentral.admin.controller;

import com.shopcentral.admin.dto.AdminCustomerSummaryResponse;
import com.shopcentral.admin.dto.AdminDashboardResponse;
import com.shopcentral.admin.dto.AdminOrderStatusUpdateRequest;
import com.shopcentral.admin.service.AdminService;
import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.order.dto.OrderResponse;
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
@RequestMapping("/api/v1/admin")
@Tag(name = "Admin Operations", description = "Merchant dashboard, order administration, and customer directory (ADMIN role required)")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    @Operation(summary = "Get database-derived merchant dashboard KPIs and order status breakdown")
    public ResponseEntity<AdminDashboardResponse> getDashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/orders")
    @Operation(summary = "List paginated orders with optional status and keyword filters")
    public ResponseEntity<PagedResponse<OrderResponse>> listOrders(
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.listOrders(status, search, page, size));
    }

    @GetMapping("/orders/{idOrOrderNumber}")
    @Operation(summary = "Get full order details by ID or order number")
    public ResponseEntity<OrderResponse> getOrder(@PathVariable String idOrOrderNumber) {
        return ResponseEntity.ok(adminService.getOrder(idOrOrderNumber));
    }

    @PatchMapping("/orders/{id}/status")
    @Operation(summary = "Advance or cancel an order according to valid lifecycle transitions")
    public ResponseEntity<OrderResponse> updateOrderStatus(
            @PathVariable Long id,
            @Valid @RequestBody AdminOrderStatusUpdateRequest request
    ) {
        String adminActor = SecurityUtils.requireCurrentUser().getFullName();
        return ResponseEntity.ok(adminService.updateOrderStatus(id, request.status(), adminActor));
    }

    @GetMapping("/customers")
    @Operation(summary = "List paginated customer accounts with order counts and spend summaries")
    public ResponseEntity<PagedResponse<AdminCustomerSummaryResponse>> listCustomers(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return ResponseEntity.ok(adminService.listCustomers(search, page, size));
    }

    @GetMapping("/customers/{id}")
    @Operation(summary = "Get safe summary details for a single customer")
    public ResponseEntity<AdminCustomerSummaryResponse> getCustomer(@PathVariable Long id) {
        return ResponseEntity.ok(adminService.getCustomer(id));
    }
}
