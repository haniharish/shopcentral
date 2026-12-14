# ShopCentral Frontend–Backend API Integration Guide

This guide summarizes how the React/Vite frontend integrates with the Spring Boot `/api/v1` backend. For complete endpoint-by-endpoint request/response schemas, see [backend/API_CONTRACT.md](../backend/API_CONTRACT.md).

---

## 1. Environment Configuration

Frontend behavior is controlled by `frontend/.env` (see [frontend/.env.example](../frontend/.env.example)):

```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_USE_MOCK_API=false
VITE_APP_NAME=ShopCentral
```

- **Live Mode (`VITE_USE_MOCK_API=false`):** Every storefront, cart, wishlist, checkout, account, and admin service invokes the real Spring Boot backend via `apiClient` (`frontend/src/services/api/client.ts`). Mock adapters are never silently used as fallbacks when the backend is unavailable.
- **Test Mode (`frontend/.env.test`):** Vitest sets `VITE_USE_MOCK_API=true` strictly inside isolated unit tests; Playwright E2E tests execute against the live backend build (`VITE_USE_MOCK_API=false`).

---

## 2. Authentication & Session Lifecycle

- **Strategy:** Stateless **Bearer JWT** (`HS256`), issued on `/api/v1/auth/register` and `/api/v1/auth/login`.
- **Storage & Transmission:** The frontend persists the signed JWT in `sessionStorage` (`shopcentral.auth.token`) and injects `Authorization: Bearer <token>` via an Axios request interceptor.
- **Hydration & Expiry:**
  - `getCurrentUser()` returns `null` cleanly if no token exists in `sessionStorage` (preventing spurious unauthenticated `401` traffic on initial load).
  - On `401 Unauthorized` responses from non-auth requests, `apiClient` dispatches `window` event `shopcentral:unauthorized`, clearing `useAuthStore`, `useCartStore`, `useWishlistStore`, and `queryClient`.
- **Logout:** Invokes `POST /api/v1/auth/logout`, removes the token, and clears client auth, cart, and wishlist caches.

---

## 3. Contract Adaptations Between Part 1 UI and Part 2 Backend

1. **Paginated Collections:** Spring Data `Page` wrappers return `{ content, page, size, totalElements, totalPages, first, last }`. `productService`, `orderService`, and `adminService` adapt 1-based UI page state (`page - 1` -> `size`) cleanly and unwrap `.content`.
2. **Product Lookups:** `productService.getProductBySlug(identifier)` routes numeric IDs to `GET /products/{id}` and text slugs to `GET /products/slug/{slug}`.
3. **Wishlist & Cart Sync:**
   - Upon login or registration, `mergeGuestCartAndSync()` pushes any guest items held in local storage to `POST /cart/items` and reconciles against authoritative server prices and stock limits.
   - Wishlist toggles invoke `POST /wishlist/items` and `DELETE /wishlist/items/{productId}` while authenticated.
4. **Checkout & Payment Honesty:**
   - The frontend submits only `shippingAddress` (or `savedAddressId`), `deliveryMethod`, `paymentMethod`, optional `promoCode`, and optional `notes`.
   - The backend calculates all subtotals, shipping fees (`$12.00`, waived at `>= $120.00`), discounts (`WELCOME10` 10%), and totals authoritatively.
   - `CASH_ON_DELIVERY` records `paymentStatus=UNPAID`; `DEMO_CARD` records `paymentStatus=PENDING` (no card numbers collected); `ONLINE_GATEWAY_PENDING` returns HTTP `422` (`PAYMENT_PROVIDER_UNCONFIGURED`) with a user-visible checkout error because no external payment gateway is integrated.
5. **Validation & Error Contract:**
   - Backend errors return `{ timestamp, status, code, error, message, path, fieldErrors? }`.
   - `normalizeApiError()` maps `fieldErrors` into `details` and surfaces field-level messages cleanly via inline form errors and toast notifications (`getErrorMessage()`).
