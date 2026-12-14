package com.shopcentral.admin.service;

import com.shopcentral.admin.dto.AdminCustomerSummaryResponse;
import com.shopcentral.admin.dto.AdminDashboardResponse;
import com.shopcentral.admin.dto.AdminSalesPointDto;
import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.common.enums.PaymentStatus;
import com.shopcentral.common.enums.ProductStatus;
import com.shopcentral.common.enums.Role;
import com.shopcentral.common.exception.InvalidOrderStateException;
import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.config.AppProperties;
import com.shopcentral.inventory.repository.InventoryRepository;
import com.shopcentral.inventory.service.InventoryService;
import com.shopcentral.order.dto.OrderResponse;
import com.shopcentral.order.entity.OrderEntity;
import com.shopcentral.order.mapper.OrderMapper;
import com.shopcentral.order.repository.OrderRepository;
import com.shopcentral.product.repository.ProductRepository;
import com.shopcentral.user.entity.UserEntity;
import com.shopcentral.user.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.YearMonth;
import java.time.ZoneOffset;
import java.time.format.TextStyle;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class AdminService {

    private static final Logger log = LoggerFactory.getLogger(AdminService.class);

    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final InventoryRepository inventoryRepository;
    private final InventoryService inventoryService;
    private final OrderMapper orderMapper;
    private final AppProperties appProperties;

    public AdminService(
            ProductRepository productRepository,
            OrderRepository orderRepository,
            UserRepository userRepository,
            InventoryRepository inventoryRepository,
            InventoryService inventoryService,
            OrderMapper orderMapper,
            AppProperties appProperties
    ) {
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.inventoryRepository = inventoryRepository;
        this.inventoryService = inventoryService;
        this.orderMapper = orderMapper;
        this.appProperties = appProperties;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getDashboardStats() {
        long totalProducts = productRepository.count();
        long activeProducts = productRepository.countByStatus(ProductStatus.ACTIVE);
        long totalOrders = orderRepository.count();
        long pendingOrders = orderRepository.countByStatus(OrderStatus.PENDING);
        long totalCustomers = userRepository.countByRole(Role.CUSTOMER);
        BigDecimal paidRevenue = orderRepository.sumRevenueByPaymentStatus(PaymentStatus.PAID);
        BigDecimal totalRevenue = paidRevenue != null
                ? paidRevenue.setScale(2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        long lowStockCount = inventoryRepository.countLowStockItems();

        Map<OrderStatus, Long> breakdown = new EnumMap<>(OrderStatus.class);
        for (OrderStatus status : OrderStatus.values()) {
            breakdown.put(status, 0L);
        }
        for (Object[] row : orderRepository.countGroupedByStatus()) {
            breakdown.put((OrderStatus) row[0], (Long) row[1]);
        }

        List<OrderEntity> recentEntities = orderRepository
                .findAdminOrders(null, null, PageRequest.of(0, 5, Sort.by(Sort.Direction.DESC, "createdAt", "id")))
                .getContent();
        List<OrderResponse> recentOrders = recentEntities.stream().map(orderMapper::toResponse).toList();

        List<AdminSalesPointDto> salesSeries = computeMonthlySalesSeries();

        return new AdminDashboardResponse(
                totalProducts,
                activeProducts,
                totalOrders,
                pendingOrders,
                totalCustomers,
                totalRevenue,
                lowStockCount,
                false,
                breakdown,
                recentOrders,
                salesSeries
        );
    }

    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> listOrders(OrderStatus status, String search, int page, int size) {
        Pageable pageable = buildPageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        Page<OrderResponse> mapped = orderRepository.findAdminOrders(status, search, pageable)
                .map(orderMapper::toResponse);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrder(String idOrOrderNumber) {
        String trimmed = idOrOrderNumber.trim();
        OrderEntity entity;
        try {
            Long id = Long.parseLong(trimmed);
            entity = orderRepository.findDetailedById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        } catch (NumberFormatException ignored) {
            entity = orderRepository.findDetailedByOrderNumber(trimmed)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));
        }
        return orderMapper.toResponse(entity);
    }

    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus nextStatus, String adminActor) {
        OrderEntity order = orderRepository.findDetailedById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

        OrderStatus currentStatus = order.getStatus();
        if (currentStatus == nextStatus) {
            throw new InvalidOrderStateException("Order is already in status " + nextStatus + ".");
        }
        if (!currentStatus.canTransitionTo(nextStatus)) {
            throw new InvalidOrderStateException(
                    "Invalid order status transition from " + currentStatus + " to " + nextStatus + "."
            );
        }

        order.setStatus(nextStatus);
        OrderEntity saved = orderRepository.save(order);

        if (nextStatus == OrderStatus.CANCELLED) {
            inventoryService.restoreStockForCancellation(saved.getItems(), saved.getOrderNumber(), adminActor);
        }

        log.info("Admin updated order {} status {} -> {}", saved.getOrderNumber(), currentStatus, nextStatus);
        return orderMapper.toResponse(saved);
    }

    @Transactional(readOnly = true)
    public PagedResponse<AdminCustomerSummaryResponse> listCustomers(String search, int page, int size) {
        Pageable pageable = buildPageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt", "id"));
        Page<UserEntity> customerPage = userRepository.searchByRole(Role.CUSTOMER, search, pageable);

        List<Long> userIds = customerPage.getContent().stream().map(UserEntity::getId).toList();
        Map<Long, CustomerOrderStats> statsByUserId = new HashMap<>();
        if (!userIds.isEmpty()) {
            for (Object[] row : orderRepository.summarizeCustomerOrders(userIds)) {
                Long uid = (Long) row[0];
                long count = ((Number) row[1]).longValue();
                BigDecimal spent = toMoney((BigDecimal) row[2]);
                Instant lastOrderAt = (Instant) row[3];
                statsByUserId.put(uid, new CustomerOrderStats(count, spent, lastOrderAt));
            }
        }

        Page<AdminCustomerSummaryResponse> mapped = customerPage.map(user -> {
            CustomerOrderStats stats = statsByUserId.getOrDefault(
                    user.getId(),
                    new CustomerOrderStats(0L, BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP), null)
            );
            return toCustomerSummary(user, stats);
        });
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public AdminCustomerSummaryResponse getCustomer(Long customerId) {
        UserEntity user = userRepository.findById(customerId)
                .filter(u -> u.getRole() == Role.CUSTOMER)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found"));

        Object[] row = orderRepository.summarizeSingleCustomerOrders(customerId);
        // Spring Data may wrap single aggregate row inside an outer Object[] when returning Object[]
        Object[] statsRow = (row.length > 0 && row[0] instanceof Object[]) ? (Object[]) row[0] : row;
        long count = statsRow.length > 0 && statsRow[0] != null ? ((Number) statsRow[0]).longValue() : 0L;
        BigDecimal spent = statsRow.length > 1 ? toMoney((BigDecimal) statsRow[1]) : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        Instant lastOrderAt = statsRow.length > 2 ? (Instant) statsRow[2] : null;

        return toCustomerSummary(user, new CustomerOrderStats(count, spent, lastOrderAt));
    }

    private List<AdminSalesPointDto> computeMonthlySalesSeries() {
        YearMonth currentMonth = YearMonth.now(ZoneOffset.UTC);
        List<YearMonth> months = new ArrayList<>(6);
        for (int i = 5; i >= 0; i--) {
            months.add(currentMonth.minusMonths(i));
        }

        Map<YearMonth, BigDecimal> revenueByMonth = new HashMap<>();
        Map<YearMonth, Long> ordersByMonth = new HashMap<>();
        for (YearMonth ym : months) {
            revenueByMonth.put(ym, BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
            ordersByMonth.put(ym, 0L);
        }

        List<OrderEntity> allOrders = orderRepository.findAll();
        for (OrderEntity order : allOrders) {
            if (order.getStatus() == OrderStatus.CANCELLED || order.getCreatedAt() == null) {
                continue;
            }
            YearMonth orderMonth = YearMonth.from(order.getCreatedAt().atZone(ZoneOffset.UTC));
            if (revenueByMonth.containsKey(orderMonth)) {
                ordersByMonth.merge(orderMonth, 1L, Long::sum);
                if (order.getPaymentStatus() == PaymentStatus.PAID) {
                    revenueByMonth.merge(orderMonth, toMoney(order.getTotalAmount()), BigDecimal::add);
                }
            }
        }

        return months.stream()
                .map(ym -> new AdminSalesPointDto(
                        ym.getMonth().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        revenueByMonth.get(ym),
                        ordersByMonth.get(ym)
                ))
                .toList();
    }

    private AdminCustomerSummaryResponse toCustomerSummary(UserEntity user, CustomerOrderStats stats) {
        return new AdminCustomerSummaryResponse(
                user.getId().toString(),
                user.getFullName(),
                user.getEmail(),
                user.getPhoneNumber(),
                user.getRole(),
                user.isEnabled(),
                stats.orderCount(),
                stats.totalSpent(),
                user.getCreatedAt(),
                stats.lastOrderAt()
        );
    }

    private Pageable buildPageable(int page, int size, Sort sort) {
        int safePage = Math.max(0, page);
        int safeSize = size <= 0 ? 20 : Math.min(size, appProperties.getCommerce().getMaxPageSize());
        return PageRequest.of(safePage, safeSize, sort);
    }

    private BigDecimal toMoney(BigDecimal value) {
        return value == null ? BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP) : value.setScale(2, RoundingMode.HALF_UP);
    }

    private record CustomerOrderStats(long orderCount, BigDecimal totalSpent, Instant lastOrderAt) {}
}
