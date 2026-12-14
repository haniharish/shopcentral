package com.shopcentral.inventory.service;

import com.shopcentral.common.enums.StockStatus;
import com.shopcentral.common.exception.InsufficientStockException;
import com.shopcentral.common.exception.ResourceNotFoundException;
import com.shopcentral.common.response.PagedResponse;
import com.shopcentral.config.AppProperties;
import com.shopcentral.inventory.dto.InventoryAdjustmentLogResponse;
import com.shopcentral.inventory.dto.InventoryAdjustmentRequest;
import com.shopcentral.inventory.dto.InventoryRecordResponse;
import com.shopcentral.inventory.entity.InventoryAdjustmentEntity;
import com.shopcentral.inventory.entity.InventoryEntity;
import com.shopcentral.inventory.repository.InventoryAdjustmentRepository;
import com.shopcentral.inventory.repository.InventoryRepository;
import com.shopcentral.order.entity.OrderItemEntity;
import com.shopcentral.product.repository.ProductRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;

@Service
public class InventoryService {

    private final InventoryRepository inventoryRepository;
    private final InventoryAdjustmentRepository adjustmentRepository;
    private final ProductRepository productRepository;
    private final AppProperties appProperties;

    public InventoryService(
            InventoryRepository inventoryRepository,
            InventoryAdjustmentRepository adjustmentRepository,
            ProductRepository productRepository,
            AppProperties appProperties
    ) {
        this.inventoryRepository = inventoryRepository;
        this.adjustmentRepository = adjustmentRepository;
        this.productRepository = productRepository;
        this.appProperties = appProperties;
    }

    @Transactional(readOnly = true)
    public PagedResponse<InventoryRecordResponse> listInventory(String search, int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = size <= 0 ? 20 : Math.min(size, appProperties.getCommerce().getMaxPageSize());
        Pageable pageable = PageRequest.of(safePage, safeSize, Sort.by(Sort.Direction.ASC, "availableQuantity", "id"));
        Page<InventoryRecordResponse> mapped = inventoryRepository.searchInventory(search, pageable).map(this::toRecordResponse);
        return PagedResponse.from(mapped);
    }

    @Transactional(readOnly = true)
    public InventoryRecordResponse getInventory(Long productId) {
        InventoryEntity entity = inventoryRepository.findByProductId(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory record not found for product " + productId));
        return toRecordResponse(entity);
    }

    @Transactional(readOnly = true)
    public PagedResponse<InventoryAdjustmentLogResponse> listAdjustmentLogs(int page, int size) {
        int safePage = Math.max(0, page);
        int safeSize = size <= 0 ? 25 : Math.min(size, appProperties.getCommerce().getMaxPageSize());
        Pageable pageable = PageRequest.of(safePage, safeSize);
        return PagedResponse.from(adjustmentRepository.findAllLogs(pageable));
    }

    @Transactional
    public InventoryRecordResponse adjustStock(Long productId, InventoryAdjustmentRequest request, String updatedBy) {
        InventoryEntity inventory = inventoryRepository.findByProductIdForUpdate(productId)
                .orElseThrow(() -> new ResourceNotFoundException("Inventory record not found for product " + productId));

        int previousStock = inventory.getAvailableQuantity();
        int newStock = request.stock();
        inventory.setAvailableQuantity(newStock);
        if (request.lowStockThreshold() != null) {
            inventory.setLowStockThreshold(request.lowStockThreshold());
        }
        InventoryEntity saved = inventoryRepository.save(inventory);

        String reason = request.reason() != null && !request.reason().isBlank()
                ? request.reason().trim()
                : "Manual stock adjustment";
        recordAdjustment(saved.getProduct().getId(), previousStock, newStock, reason, updatedBy);

        return toRecordResponse(saved);
    }

    @Transactional
    public void deductStockForOrder(Map<Long, Integer> quantitiesByProductId, String orderNumber, String actorName) {
        if (quantitiesByProductId.isEmpty()) {
            return;
        }
        TreeMap<Long, Integer> sorted = new TreeMap<>(quantitiesByProductId);
        for (Map.Entry<Long, Integer> entry : sorted.entrySet()) {
            Long productId = entry.getKey();
            int requiredQty = entry.getValue();

            int updatedRows = inventoryRepository.decrementStockIfAvailable(productId, requiredQty, Instant.now());
            if (updatedRows == 0) {
                Integer available = inventoryRepository.findAvailableQuantityByProductId(productId).orElse(null);
                if (available == null) {
                    throw new ResourceNotFoundException("Inventory record missing for product " + productId);
                }
                String productName = inventoryRepository.findProductNameByProductId(productId).orElse("Product " + productId);
                throw new InsufficientStockException(
                        "Only " + available + " units of " + productName + " remain in stock."
                );
            }

            int newStock = inventoryRepository.findAvailableQuantityByProductId(productId).orElse(0);
            int previousStock = newStock + requiredQty;
            recordAdjustment(productId, previousStock, newStock, "Order placement " + orderNumber, actorName);
        }
    }

    @Transactional
    public void restoreStockForCancellation(List<OrderItemEntity> items, String orderNumber, String actorName) {
        Map<Long, Integer> quantities = new TreeMap<>();
        for (OrderItemEntity item : items) {
            if (item.getProduct() != null) {
                quantities.merge(item.getProduct().getId(), item.getQuantity(), Integer::sum);
            }
        }
        if (quantities.isEmpty()) {
            return;
        }

        for (Map.Entry<Long, Integer> entry : quantities.entrySet()) {
            Long productId = entry.getKey();
            int restoreQty = entry.getValue();
            int updatedRows = inventoryRepository.incrementStock(productId, restoreQty, Instant.now());
            if (updatedRows == 0) {
                continue;
            }
            int newStock = inventoryRepository.findAvailableQuantityByProductId(productId).orElse(restoreQty);
            int previousStock = newStock - restoreQty;
            recordAdjustment(productId, previousStock, newStock, "Order cancellation " + orderNumber, actorName);
        }
    }

    private void recordAdjustment(
            Long productId,
            int previousStock,
            int newStock,
            String reason,
            String updatedBy
    ) {
        InventoryAdjustmentEntity logEntry = new InventoryAdjustmentEntity();
        logEntry.setProduct(productRepository.getReferenceById(productId));
        logEntry.setPreviousStock(previousStock);
        logEntry.setNewStock(newStock);
        logEntry.setDelta(newStock - previousStock);
        logEntry.setReason(reason);
        logEntry.setUpdatedBy(updatedBy);
        adjustmentRepository.save(logEntry);
    }

    private InventoryRecordResponse toRecordResponse(InventoryEntity entity) {
        int stock = entity.getAvailableQuantity();
        int threshold = entity.getLowStockThreshold();
        StockStatus status = stock <= 0
                ? StockStatus.OUT_OF_STOCK
                : stock <= threshold ? StockStatus.LOW_STOCK : StockStatus.IN_STOCK;

        return new InventoryRecordResponse(
                entity.getProduct().getId().toString(),
                entity.getProduct().getName(),
                entity.getProduct().getSku(),
                entity.getProduct().getCategory().getName(),
                stock,
                threshold,
                status,
                entity.getUpdatedAt()
        );
    }
}
