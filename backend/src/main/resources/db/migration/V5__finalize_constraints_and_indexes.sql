-- Finalize ShopCentral MySQL 8 integrity constraints and composite query indexes

-- Non-negative pricing and valid compare-at price constraints
ALTER TABLE products ADD CONSTRAINT chk_products_price_non_negative CHECK (price >= 0.00);
ALTER TABLE products ADD CONSTRAINT chk_products_compare_price_valid CHECK (compare_at_price IS NULL OR compare_at_price >= price);

-- Non-negative authoritative inventory stock and low-stock threshold
ALTER TABLE inventory ADD CONSTRAINT chk_inventory_available_non_negative CHECK (available_quantity >= 0);
ALTER TABLE inventory ADD CONSTRAINT chk_inventory_threshold_non_negative CHECK (low_stock_threshold >= 0);

-- Positive cart item quantities
ALTER TABLE cart_items ADD CONSTRAINT chk_cart_items_quantity_positive CHECK (quantity > 0);

-- Non-negative order monetary amounts
ALTER TABLE orders ADD CONSTRAINT chk_orders_subtotal_non_negative CHECK (subtotal >= 0.00);
ALTER TABLE orders ADD CONSTRAINT chk_orders_shipping_non_negative CHECK (shipping_fee >= 0.00);
ALTER TABLE orders ADD CONSTRAINT chk_orders_discount_non_negative CHECK (discount_amount >= 0.00);
ALTER TABLE orders ADD CONSTRAINT chk_orders_total_non_negative CHECK (total_amount >= 0.00);

-- Positive order item quantities and non-negative monetary snapshots
ALTER TABLE order_items ADD CONSTRAINT chk_order_items_quantity_positive CHECK (quantity > 0);
ALTER TABLE order_items ADD CONSTRAINT chk_order_items_unit_price_non_negative CHECK (unit_price_snapshot >= 0.00);
ALTER TABLE order_items ADD CONSTRAINT chk_order_items_line_total_non_negative CHECK (line_total >= 0.00);

-- Composite and lookup indexes aligned with storefront, cart, and order queries
CREATE INDEX idx_products_status_featured ON products (status, featured);
CREATE INDEX idx_cart_items_product_id ON cart_items (product_id);
CREATE INDEX idx_orders_user_created ON orders (user_id, created_at);
CREATE INDEX idx_orders_status_created ON orders (status, created_at);
