# ShopCentral Database Design (MySQL 8 + Flyway)

ShopCentral uses **MySQL 8** (`shopcentral` database) with **Flyway** as the authoritative schema migration engine (`backend/src/main/resources/db/migration/`). Hibernate runs with `ddl-auto: validate` across runtime profiles so Entity mappings stay strictly synchronized with SQL migrations.

Complete entity/table specifications are also maintained in [backend/DATABASE_DESIGN.md](../backend/DATABASE_DESIGN.md).

---

## 1. Migration Sequence

| Version | Script | Responsibility |
| :--- | :--- | :--- |
| `V1` | `V1__create_users_and_addresses.sql` | `users` and `user_addresses` tables, unique normalized email, role enum constraint, FK cascade |
| `V2` | `V2__create_categories_products_and_inventory.sql` | `categories`, `products`, `product_images`, `product_specifications`, `inventory`, `inventory_adjustments` |
| `V3` | `V3__create_carts_and_orders.sql` | `carts`, `cart_items`, `orders`, `order_items` (monetary `DECIMAL(12,2)` precision + snapshots) |
| `V4` | `V4__create_wishlist.sql` | `wishlist_items` with unique `(user_id, product_id)` constraint |
| `V5` | `V5__finalize_constraints_and_indexes.sql` | Database `CHECK` constraints (`price >= 0`, `available_quantity >= 0`, `quantity >= 1`, order monetary checks) and composite filter/sort indexes |

---

## 2. Core Tables & Cardinality

- `users` (1) -> (0..N) `user_addresses`
- `users` (1) -> (0..1) `carts` (1) -> (0..N) `cart_items` (N) -> (1) `products`
- `users` (1) -> (0..N) `wishlist_items` (N) -> (1) `products`
- `categories` (1) -> (0..N) `products`
- `products` (1) -> (1) `inventory` *(single authoritative stock source; `inventory.available_quantity`)*
- `products` (1) -> (0..N) `inventory_adjustments` *(audit history only; never summed as live stock)*
- `users` (1) -> (0..N) `orders` (1) -> (1..N) `order_items` (optional `product_id` reference + immutable snapshots)

---

## 3. Data Integrity & Snapshot Rules

1. **Authoritative Inventory:** Product entities contain zero redundant `stockQuantity` columns. `InventoryEntity` (`inventory` table) holds `available_quantity`, `low_stock_threshold`, and optimistic `version` alongside pessimistic row locking (`SELECT ... FOR UPDATE` / `LockModeType.PESSIMISTIC_WRITE`) during checkout and order cancellation.
2. **Order & Address Snapshots:** `orders` embeds immutable shipping fields (`shipping_full_name`, `shipping_address_line_1`, etc.) and `order_items` stores `product_name`, `product_sku`, `product_image`, and `unit_price_snapshot` at checkout time so future catalog edits never rewrite historical invoices.
3. **Monetary Precision:** All currency amounts use MySQL `DECIMAL(12,2)` paired with Java `BigDecimal`.

---

## 4. Key Indexes

- **Users & Auth:** `uk_users_email` (`users.email`)
- **Catalog Discovery:** `uk_categories_slug`, `uk_products_sku`, `uk_products_slug`, `idx_products_category_id`, `idx_products_status`, `idx_products_price`, `idx_products_status_featured`
- **Cart & Wishlist:** `uk_carts_user_id`, `uk_cart_items_cart_product`, `idx_cart_items_product_id`, `uk_wishlist_user_product`
- **Orders:** `uk_orders_order_number`, `idx_orders_user_id`, `idx_orders_status`, `idx_orders_user_created`, `idx_orders_status_created`
