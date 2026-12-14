package com.shopcentral.admin.dto;

import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.order.dto.OrderResponse;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

public record AdminDashboardResponse(
        long totalProducts,
        long activeProducts,
        long totalOrders,
        long pendingOrders,
        long totalCustomers,
        BigDecimal totalRevenue,
        long lowStockCount,
        boolean isDemoData,
        Map<OrderStatus, Long> orderStatusBreakdown,
        List<OrderResponse> recentOrders,
        List<AdminSalesPointDto> salesSeries
) {}
