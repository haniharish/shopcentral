# ShopCentral REST API Contract

- **Base URL (Local):** `http://localhost:8080/api/v1`
- **Authentication Strategy:** Stateless Bearer JWT (`Authorization: Bearer <token>`), aligned with `frontend/src/services/api/client.ts` (`sessionStorage` token injection).
- **Conventions:** `camelCase` JSON fields, ISO-8601 UTC timestamps (`Instant`), exact decimal monetary amounts serialized as JSON numbers (`BigDecimal`, scale `2`).
- **Standard Paginated Wrapper (`PagedResponse<T>`):**
  ```json
  {
    "content": [],
    "page": 0,
    "size": 12,
    "totalElements": 0,
    "totalPages": 0,
    "first": true,
    "last": true
  }
  ```
- **Standard Error Wrapper (`ErrorResponse`):**
  ```json
  {
    "timestamp": "2026-12-14T10:00:00Z",
    "status": 400,
    "code": "VALIDATION_FAILED",
    "error": "Bad Request",
    "message": "Validation failed for one or more fields.",
    "path": "/api/v1/auth/register",
    "fieldErrors": {
      "email": "Email must be valid"
    }
  }
  ```

---

## 1. Authentication (`/api/v1/auth`)

| Operation | Method & Path | Auth / Role | Request Body | Response | Errors | Frontend Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Register customer | `POST /api/v1/auth/register` | Public | `{ fullName, email, password, phone? }` | `201` `AuthResponse { user, token, tokenType, expiresInMs, message }` | `400` (`VALIDATION_FAILED`), `409` (`EMAIL_EXISTS`) | `authService.register` / `RegisterPayload` |
| Login | `POST /api/v1/auth/login` | Public | `{ email, password }` | `200` `AuthResponse` | `400`, `401` (`INVALID_CREDENTIALS`), `403` (`ACCOUNT_DISABLED`) | `authService.login` / `LoginPayload` |
| Current user | `GET /api/v1/auth/me` | Authenticated (`CUSTOMER` or `ADMIN`) | — | `200` `UserResponse` | `401` (`AUTHENTICATION_REQUIRED`) | `authService.getCurrentUser` / `User` |
| Logout | `POST /api/v1/auth/logout` | Public / Stateless | — | `200` `{ message }` | — | `authService.logout` |

> **Password Reset Note:** Part 1 defines `authService.requestPasswordReset` (`/auth/forgot-password`) and `authService.resetPassword` (`/auth/reset-password`) for demo mode. Because no SMTP mail provider is configured in Part 2, password reset token dispatch is not stubbed on the backend and should be wired with a real mail provider in Part 3 if required.

---

## 2. User Profile & Addresses (`/api/v1/users/me`)

| Operation | Method & Path | Auth / Role | Request Body | Response | Errors | Frontend Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Get profile | `GET /api/v1/users/me` | Authenticated | — | `200` `UserResponse` | `401` | `User` |
| Update profile | `PUT /api/v1/users/me` | Authenticated | `{ fullName, phone? }` | `200` `UserResponse` | `400`, `401` | `authService.updateProfile` / `ProfileUpdatePayload` |
| List addresses | `GET /api/v1/users/me/addresses` | Authenticated | — | `200` `AddressResponse[]` | `401` | `authService.getAddresses` / `Address[]` |
| Create address | `POST /api/v1/users/me/addresses` | Authenticated | `AddressRequest` | `201` `AddressResponse` | `400`, `401` | `authService.saveAddress` / `Address` |
| Update address | `PUT /api/v1/users/me/addresses/{addressId}` | Authenticated (owner only) | `AddressRequest` | `200` `AddressResponse` | `400`, `401`, `404` | `authService.saveAddress` / `Address` |
| Delete address | `DELETE /api/v1/users/me/addresses/{addressId}` | Authenticated (owner only) | — | `204 No Content` | `401`, `404` | `authService.deleteAddress` |

---

## 3. Public Catalog (`/api/v1/products`, `/api/v1/categories`)

| Operation | Method & Path | Auth / Role | Query Params / Path | Response | Errors | Frontend Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| List products | `GET /api/v1/products` | Public | `search`, `category` (slug or ID), `minPrice`, `maxPrice`, `featured`, `inStockOnly`, `sort` (`featured`, `newest`, `price,asc`/`price-asc`, `price,desc`/`price-desc`, `name,asc`/`name-asc`), `page` (0-based), `size` (max 50) | `200` `PagedResponse<ProductResponse>` | `400` (`INVALID_PRICE_FILTER`, `INVALID_SORT`) | `productService.getProducts` / `ProductQueryParams` |
| Get product by ID | `GET /api/v1/products/{id}` | Public | Numeric `id` | `200` `ProductResponse` (only `ACTIVE` in active category) | `404` (`RESOURCE_NOT_FOUND`) | `productService.getProductById` / `Product` |
| Get product by slug | `GET /api/v1/products/slug/{slug}` | Public | `slug` | `200` `ProductResponse` (only `ACTIVE` in active category) | `404` (`RESOURCE_NOT_FOUND`) | `productService.getProductById` / `Product` |
| List categories | `GET /api/v1/categories` | Public | — | `200` `CategoryResponse[]` (active categories with active `productCount`) | — | `productService.getCategories` / `Category[]` |
| Get category | `GET /api/v1/categories/{id}` | Public | Numeric `id` | `200` `CategoryResponse` | `404` | `Category` |

---

## 4. Shopping Cart (`/api/v1/cart`)

| Operation | Method & Path | Auth / Role | Request Body | Response | Errors | Frontend Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Get cart | `GET /api/v1/cart` | Authenticated | — | `200` `CartResponse { id, items, subtotal, itemCount, shippingEstimate, total }` | `401` | `cartService.getCart` / `Cart` |
| Add cart item | `POST /api/v1/cart/items` | Authenticated | `{ productId, quantity }` | `200` `CartResponse` | `400` (`VALIDATION_FAILED`, `PRODUCT_UNAVAILABLE`), `401`, `409` (`INSUFFICIENT_STOCK`) | `cartService.addItem` / `AddToCartPayload` |
| Update item qty | `PATCH /api/v1/cart/items/{itemId}` | Authenticated (owner) | `{ quantity }` | `200` `CartResponse` | `400`, `401`, `404`, `409` (`INSUFFICIENT_STOCK`) | `cartService.updateItem` / `UpdateCartItemPayload` |
| Remove cart item | `DELETE /api/v1/cart/items/{itemId}` | Authenticated (owner) | — | `200` `CartResponse` | `401`, `404` | `cartService.removeItem` |
| Clear cart | `DELETE /api/v1/cart` | Authenticated | — | `200` `CartResponse` | `401` | `useCartStore.clearCart` |

---

## 5. Orders & Checkout (`/api/v1/orders`)

| Operation | Method & Path | Auth / Role | Request Body / Params | Response | Errors | Frontend Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Place order | `POST /api/v1/orders` | Authenticated | `{ savedAddressId? or shippingAddress, deliveryMethod?, paymentMethod, promoCode?, notes? }` | `201` `OrderResponse` (`status: PENDING`, `paymentStatus: UNPAID \| PENDING`) | `400` (`EMPTY_CART`, `INVALID_PROMO_CODE`), `401`, `404`, `409` (`INSUFFICIENT_STOCK`), `422` (`PAYMENT_PROVIDER_UNCONFIGURED`) | `orderService.createOrder` / `CreateOrderPayload`, `Order` |
| My order history | `GET /api/v1/orders` | Authenticated | `page` (default `0`), `size` (default `20`) | `200` `PagedResponse<OrderResponse>` | `401` | `orderService.getMyOrders` / `Order` |
| My order detail | `GET /api/v1/orders/{idOrOrderNumber}` | Authenticated (owner) | Numeric ID or `orderNumber` | `200` `OrderResponse` | `401`, `404` | `orderService.getOrderById` / `Order` |
| Cancel order | `POST /api/v1/orders/{id}/cancel` | Authenticated (owner) | — | `200` `OrderResponse` (restores stock) | `400` (`INVALID_ORDER_STATE`), `401`, `404` | — |

---

## 6. Wishlist (`/api/v1/wishlist`)

| Operation | Method & Path | Auth / Role | Request Body | Response | Errors | Frontend Reference |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Get wishlist | `GET /api/v1/wishlist` | Authenticated | — | `200` `ProductResponse[]` | `401` | `wishlistStore` (`Product[]`) |
| Add wishlist item | `POST /api/v1/wishlist/items` | Authenticated | `{ productId }` | `200` `ProductResponse[]` | `400` (`PRODUCT_UNAVAILABLE`), `401` | `wishlistStore.addItem` |
| Remove wishlist item | `DELETE /api/v1/wishlist/items/{productId}` | Authenticated (owner) | — | `200` `ProductResponse[]` | `401`, `404` | `wishlistStore.removeItem` |

---

## 7. Admin APIs (`/api/v1/admin/**` — `ADMIN` Role Required)

| Operation | Method & Path | Request / Query Params | Response | Errors | Frontend Reference |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Dashboard metrics | `GET /api/v1/admin/dashboard` | — | `200` `AdminDashboardResponse` | `401`, `403` | `adminService.getDashboardStats` |
| List all products | `GET /api/v1/admin/products` | `search`, `category`, `status`, `sort`, `page`, `size` | `200` `PagedResponse<ProductResponse>` | `401`, `403` | `adminService.getProducts` |
| Get admin product | `GET /api/v1/admin/products/{id}` | Numeric `id` | `200` `ProductResponse` | `401`, `403`, `404` | `adminService.getProductById` |
| Create product | `POST /api/v1/admin/products` | `ProductCreateRequest` | `201` `ProductResponse` | `400`, `401`, `403`, `404`, `409` (`SKU_EXISTS`, `PRODUCT_SLUG_EXISTS`) | `adminService.createProduct` |
| Update product | `PUT /api/v1/admin/products/{id}` | `ProductUpdateRequest` (does not alter stock) | `200` `ProductResponse` | `400`, `401`, `403`, `404`, `409` | `adminService.updateProduct` |
| Update product status | `PATCH /api/v1/admin/products/{id}/status` | `{ status }` | `200` `ProductResponse` | `400`, `401`, `403`, `404` | — |
| Archive product | `DELETE /api/v1/admin/products/{id}` | Numeric `id` | `204 No Content` (archives to `ARCHIVED`) | `401`, `403`, `404` | `adminService.deleteProduct` |
| List all categories | `GET /api/v1/admin/categories` | — | `200` `CategoryResponse[]` | `401`, `403` | `adminService.getCategories` |
| Create category | `POST /api/v1/admin/categories` | `CategoryRequest` | `201` `CategoryResponse` | `400`, `401`, `403`, `409` | `adminService.saveCategory` |
| Update category | `PUT /api/v1/admin/categories/{id}` | `CategoryRequest` | `200` `CategoryResponse` | `400`, `401`, `403`, `404`, `409` | `adminService.saveCategory` |
| Delete category | `DELETE /api/v1/admin/categories/{id}` | Numeric `id` | `204 No Content` | `401`, `403`, `404`, `409` (`CATEGORY_IN_USE`) | — |
| List inventory | `GET /api/v1/admin/inventory` | `search`, `page`, `size` | `200` `PagedResponse<InventoryRecordResponse>` | `401`, `403` | `adminService.getInventory` |
| List adjustment logs | `GET /api/v1/admin/inventory/adjustments` | `page`, `size` | `200` `PagedResponse<InventoryAdjustmentLogResponse>` | `401`, `403` | `adminService.getInventory` |
| Get product inventory | `GET /api/v1/admin/inventory/{productId}` | Numeric `productId` | `200` `InventoryRecordResponse` | `401`, `403`, `404` | — |
| Adjust inventory | `PATCH /api/v1/admin/inventory/{productId}` | `{ stock, reason?, lowStockThreshold? }` | `200` `InventoryRecordResponse` | `400`, `401`, `403`, `404` | `adminService.adjustInventory` |
| List admin orders | `GET /api/v1/admin/orders` | `status`, `search`, `page`, `size` | `200` `PagedResponse<OrderResponse>` | `401`, `403` | `adminService.getOrders` |
| Get admin order | `GET /api/v1/admin/orders/{idOrOrderNumber}` | Numeric ID or `orderNumber` | `200` `OrderResponse` | `401`, `403`, `404` | `adminService.getOrderById` |
| Update order status | `PATCH /api/v1/admin/orders/{id}/status` | `{ status }` | `200` `OrderResponse` | `400` (`INVALID_ORDER_STATE`), `401`, `403`, `404` | `adminService.updateOrderStatus` |
| List customers | `GET /api/v1/admin/customers` | `search`, `page`, `size` | `200` `PagedResponse<AdminCustomerSummaryResponse>` | `401`, `403` | `adminService.getCustomers` |
| Get customer detail | `GET /api/v1/admin/customers/{id}` | Numeric `id` | `200` `AdminCustomerSummaryResponse` | `401`, `403`, `404` | — |

---

## 8. Part 1 Frontend Integration Alignment Notes (For Part 3)

Part 1 (`frontend/`) was preserved completely untouched in Part 2. When switching Part 1 from mock mode (`VITE_USE_MOCK_API=true`) to live backend mode (`VITE_USE_MOCK_API=false`) in Part 3, note these canonical backend alignments in `frontend/src/services/`:

1. **Profile & Addresses (`authService.ts`):** Uses canonical `/api/v1/users/me` and `/api/v1/users/me/addresses` (with `PUT /users/me/addresses/{id}` and `DELETE /users/me/addresses/{id}`) rather than `/account/profile` or `/account/addresses`.
2. **Pagination Wrapper (`productService.ts`, `orderService.ts`, `adminService.ts`):** Canonical backend paginated endpoints use 0-based `page` + `size` and return `PagedResponse { content, page, size, totalElements, totalPages, first, last }` (whereas Part 1 mock mode uses 1-based `page` + `pageSize` and `{ items, total, page, pageSize, totalPages }`).
3. **Product Slug Lookup (`productService.ts`):** Numeric IDs call `GET /api/v1/products/{id}` and URL slugs call `GET /api/v1/products/slug/{slug}`.
4. **Inventory Response (`adminService.ts`):** Records are returned from `GET /api/v1/admin/inventory` and adjustment logs from `GET /api/v1/admin/inventory/adjustments`.
5. **Error Field Map (`error.ts`):** Backend validation errors populate `fieldErrors: Record<string, string>` (alongside `code`, `message`, `status`, `timestamp`).
