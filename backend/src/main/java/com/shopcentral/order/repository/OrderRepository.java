package com.shopcentral.order.repository;

import com.shopcentral.common.enums.OrderStatus;
import com.shopcentral.common.enums.PaymentStatus;
import com.shopcentral.order.entity.OrderEntity;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {

    @EntityGraph(attributePaths = {"items", "user"})
    Page<OrderEntity> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    @EntityGraph(attributePaths = {"items", "user"})
    @Query("SELECT o FROM OrderEntity o WHERE o.id = :id AND o.user.id = :userId")
    Optional<OrderEntity> findByIdAndUserId(@Param("id") Long id, @Param("userId") Long userId);

    @EntityGraph(attributePaths = {"items", "user"})
    @Query("SELECT o FROM OrderEntity o WHERE o.orderNumber = :orderNumber AND o.user.id = :userId")
    Optional<OrderEntity> findByOrderNumberAndUserId(@Param("orderNumber") String orderNumber, @Param("userId") Long userId);

    @EntityGraph(attributePaths = {"items", "user"})
    @Query("SELECT o FROM OrderEntity o WHERE o.id = :id")
    Optional<OrderEntity> findDetailedById(@Param("id") Long id);

    @EntityGraph(attributePaths = {"items", "user"})
    @Query("SELECT o FROM OrderEntity o WHERE o.orderNumber = :orderNumber")
    Optional<OrderEntity> findDetailedByOrderNumber(@Param("orderNumber") String orderNumber);

    @EntityGraph(attributePaths = {"items", "user"})
    @Query("""
            SELECT o FROM OrderEntity o
            WHERE (:status IS NULL OR o.status = :status)
              AND (:search IS NULL OR :search = ''
                   OR LOWER(o.orderNumber) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(o.customerName) LIKE LOWER(CONCAT('%', :search, '%'))
                   OR LOWER(o.customerEmail) LIKE LOWER(CONCAT('%', :search, '%')))
            """)
    Page<OrderEntity> findAdminOrders(
            @Param("status") OrderStatus status,
            @Param("search") String search,
            Pageable pageable
    );

    long countByStatus(OrderStatus status);

    @Query("SELECT o.status, COUNT(o) FROM OrderEntity o GROUP BY o.status")
    List<Object[]> countGroupedByStatus();

    @Query("SELECT COALESCE(SUM(o.totalAmount), 0) FROM OrderEntity o WHERE o.paymentStatus = :paymentStatus AND o.status <> com.shopcentral.common.enums.OrderStatus.CANCELLED")
    BigDecimal sumRevenueByPaymentStatus(@Param("paymentStatus") PaymentStatus paymentStatus);

    @Query("""
            SELECT o.user.id, COUNT(o), COALESCE(SUM(CASE WHEN o.status <> com.shopcentral.common.enums.OrderStatus.CANCELLED THEN o.totalAmount ELSE 0 END), 0), MAX(o.createdAt)
            FROM OrderEntity o
            WHERE o.user.id IN :userIds
            GROUP BY o.user.id
            """)
    List<Object[]> summarizeCustomerOrders(@Param("userIds") List<Long> userIds);

    @Query("""
            SELECT COUNT(o), COALESCE(SUM(CASE WHEN o.status <> com.shopcentral.common.enums.OrderStatus.CANCELLED THEN o.totalAmount ELSE 0 END), 0), MAX(o.createdAt)
            FROM OrderEntity o
            WHERE o.user.id = :userId
            """)
    Object[] summarizeSingleCustomerOrders(@Param("userId") Long userId);
}
