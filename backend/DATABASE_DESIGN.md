# ShopCentral Database Design

## 1. Migration Ownership & Strategy

- **Engine:** MySQL 8 (`utf8mb4` recommended at database creation).
- **Schema Management:** Flyway migrations in `backend/src/main/resources/db/migration/` paired with `spring.jpa.hibernate.ddl-auto=validate` (no destructive Hibernate auto-DDL).
- **Part 2 vs. Part 3 Coordination:**
  - **Part 2** established migrations `V1__baseline.sql` through `V4__orders_inventory_and_wishlist.sql` covering all 13 core tables.
  - **Part 3** adds `V5__finalize_constraints_and_indexes.sql` with MySQL 8 `CHECK` constraints (`price >= 0`, `compare_at_price >= price`, `available_quantity >= 0`, `quantity > 0`, non-negative order amounts) and composite query indexes (`idx_products_status_featured`, `idx_cart_items_product_id`, `idx_orders_user_created`, `idx_orders_status_created`), plus development-only seed initialization (`DevCatalogSeeder`) separate from production migrations.

---

## 2. Tables, Keys, Constraints, and Indexes

### `users` (`V2__users_and_addresses.sql`)
- **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
- **Columns:** `full_name`, `email`, `password_hash`, `phone_number`, `role` (`CUSTOMER` | `ADMIN`), `enabled`, `created_at`, `updated_at`
- **Unique Constraints:** `uk_users_email` on `(email)`
- **Indexes:** `idx_users_role` on `(role)`

### `user_addresses` (`V2__users_and_addresses.sql`)
- **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
- **Foreign Keys:** `fk_user_addresses_user` (`user_id` -> `users.id` `ON DELETE CASCADE`)
- **Cardinality:** Many-to-One (`user_addresses` -> `users`)
- **Indexes:** `idx_user_addresses_user_id` on `(user_id)`

### `categories` (`V3__catalog_and_cart.sql`)
- **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
- **Columns:** `name`, `slug`, `description`, `image_url`, `active`, `featured`, `created_at`, `updated_at`
- **Unique Constraints:** `uk_categories_name` on `(name)`, `uk_categories_slug` on `(slug)`
- **Indexes:** `idx_categories_active` on `(active)`

### `products` (`V3__catalog_and_cart.sql`)
- **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
- **Foreign Keys:** `fk_products_category` (`category_id` -> `categories.id`)
- **Cardinality:** Many-to-One (`products` -> `categories`)
- **Columns:** `category_id`, `name`, `slug`, `sku`, `short_description`, `description`, `price` (`DECIMAL(12,2)`), `compare_at_price` (`DECIMAL(12,2)`), `status` (`ACTIVE` | `DRAFT` | `ARCHIVED`), `featured`, `material_or_origin`, `created_at`, `updated_at`
- **Unique Constraints:** `uk_products_slug` on `(slug)`, `uk_products_sku` on `(sku)`
- **Check Constraints (`V5`):** `chk_products_price_non_negative` (`price >= 0.00`), `chk_products_compare_price_valid` (`compare_at_price IS NULL OR compare_at_price >= price`)
- **Indexes:** `idx_products_category_id`, `idx_products_status`, `idx_products_price`, `idx_products_featured`, `idx_products_name`, `idx_products_status_featured`

### `product_images` & `product_specifications` (`V3__catalog_and_cart.sql`)
- **Primary Keys:** Composite `(product_id, sort_order)`
- **Foreign Keys:** `product_id` -> `products.id` (`ON DELETE CASCADE`)

### `inventory` (`V3__catalog_and_cart.sql`)
- **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
- **Foreign Keys:** `fk_inventory_product` (`product_id` -> `products.id` `ON DELETE CASCADE`)
- **Unique Constraints:** `uk_inventory_product_id` on `(product_id)`
- **Cardinality:** Strict One-to-One with `products`
- **Columns:** `available_quantity`, `low_stock_threshold`, `version` (`@Version`), `updated_at`
- **Check Constraints (`V5`):** `chk_inventory_available_non_negative` (`available_quantity >= 0`), `chk_inventory_threshold_non_negative` (`low_stock_threshold >= 0`)
- **Single Authoritative Stock Rule:** `products` has **no** `stock_quantity` column. `inventory.available_quantity` is the sole source of truth for stock across catalog, cart, checkout, cancellation, and admin inventory adjustments. Checkout decrements stock atomically (`WHERE available_quantity >= :qty`) ordered by `product_id` ascending to prevent overselling and deadlocks.

### `inventory_adjustments` (`V4__orders_inventory_and_wishlist.sql`)
- **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
- **Foreign Keys:** `fk_inv_adj_product` (`product_id` -> `products.id` `ON DELETE CASCADE`)
- **Columns:** `previous_stock`, `new_stock`, `delta`, `reason`, `updated_by`, `created_at`
- **Indexes:** `idx_inv_adj_product_id`, `idx_inv_adj_created_at`

### `carts` & `cart_items` (`V3__catalog_and_cart.sql`)
- **`carts`:** PK `id`, unique FK `user_id` -> `users.id` (`ON DELETE CASCADE`) — One-to-One per customer.
- **`cart_items`:** PK `id`, FK `cart_id` -> `carts.id` (`ON DELETE CASCADE`), FK `product_id` -> `products.id`, unique `uk_cart_items_cart_product` on `(cart_id, product_id)`, check `chk_cart_items_quantity_positive` (`quantity > 0`), indexes `idx_cart_items_cart_id`, `idx_cart_items_product_id`.

### `orders` & `order_items` (`V4__orders_inventory_and_wishlist.sql`)
- **`orders`:**
  - **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
  - **Foreign Keys:** `fk_orders_user` (`user_id` -> `users.id`)
  - **Unique Constraints:** `uk_orders_order_number` on `(order_number)`
  - **Indexes:** `idx_orders_user_id`, `idx_orders_status`, `idx_orders_created_at`, `idx_orders_user_created`, `idx_orders_status_created`
  - **Monetary Precision & Checks (`V5`):** `subtotal`, `shipping_fee`, `discount_amount`, `total_amount` stored as `DECIMAL(12,2)` with `>= 0.00` check constraints.
  - **Embedded Shipping Snapshot:** `shipping_full_name`, `shipping_email`, `shipping_phone`, `shipping_address_line1`, `shipping_address_line2`, `shipping_city`, `shipping_state`, `shipping_postal_code`, `shipping_country`.
- **`order_items`:**
  - **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
  - **Foreign Keys:** `fk_order_items_order` (`order_id` -> `orders.id` `ON DELETE CASCADE`), `fk_order_items_product` (`product_id` -> `products.id` `ON DELETE SET NULL`)
  - **Indexes:** `idx_order_items_order_id`
  - **Snapshot Design:** Captures `product_name_snapshot`, `product_slug_snapshot`, `product_sku_snapshot`, `product_image_snapshot`, `unit_price_snapshot`, `quantity`, and `line_total` at purchase time so later catalog edits or product archival never alter historical order records.

### `wishlist_items` (`V4__orders_inventory_and_wishlist.sql`)
- **Primary Key:** `id` (`BIGINT AUTO_INCREMENT`)
- **Foreign Keys:** `user_id` -> `users.id` (`ON DELETE CASCADE`), `product_id` -> `products.id` (`ON DELETE CASCADE`)
- **Unique Constraints:** `uk_wishlist_user_product` on `(user_id, product_id)`
- **Indexes:** `idx_wishlist_user_id`
