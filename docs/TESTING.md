# ShopCentral Testing Guide

This document describes the automated test suites across the ShopCentral backend, React frontend, and end-to-end Playwright suite, along with test isolation strategy and observed execution limits.

---

## 1. Test Layers & Isolation Strategy

| Layer | Framework / Runner | Database / API Strategy | Command |
| :--- | :--- | :--- | :--- |
| Backend Integration & Reliability | JUnit 5, Spring Boot Test, MockMvc | Isolated in-memory H2 (`MODE=MySQL`) with Flyway `V1`–`V5` (`application-test.yml`) | `./mvnw test` (from `backend/`) |
| Frontend Unit & UI Integration | Vitest 3, React Testing Library | `frontend/.env.test` (`VITE_USE_MOCK_API=true`) and `vi.spyOn` mocks | `npm test` (from `frontend/`) |
| Full-Stack Browser E2E | Playwright Test (`@playwright/test`) | Live React frontend (`http://localhost:5181`) + live Spring Boot backend (`http://localhost:8080/api/v1`) | `npm run test:e2e` (from `frontend/`) |

Never run automated tests against a production database or populate live mode with silent mock fallbacks.

---

## 2. Backend Test Suite (`backend/src/test/java/com/shopcentral/`)

- `SecurityFoundationTest`: Actuator health openness, CORS headers, stateless security filter, 401/403 enforcement.
- `AuthAndUserIntegrationTest`: Registration, email normalization, duplicate email rejection, BCrypt password hashing, JWT login validation, disabled account rejection, invalid/expired token handling, profile updates, and customer address ownership.
- `ProductCatalogIntegrationTest`: Paginated filtering (search, category, price range, sorting), 404 on inactive/missing products, admin product CRUD, SKU/slug conflict detection.
- `CartIntegrationTest`: Persistent server-side cart creation, item add/merge/update/remove/clear, stock limit validation, inactive product rejection, cross-customer isolation.
- `OrderAndInventoryIntegrationTest`: Server-recalculated checkout totals, payment method rules (`CASH_ON_DELIVERY` -> `UNPAID`, `DEMO_CARD` -> `PENDING`, `ONLINE_GATEWAY_PENDING` -> `422`), item/address snapshots, pessimistic lock concurrency test (`ExecutorService` + `CountDownLatch`: 1 buyer succeeds `201`, 1 fails `409`), admin inventory audit logs.
- `WishlistIntegrationTest`: Wishlist deduplication, product availability check, add/remove isolation.
- `AdminAndExceptionIntegrationTest`: Real database dashboard analytics, order status transitions, customer isolation, `VALIDATION_FAILED` field errors, RFC/timestamp error format.
- `DatabaseMigrationAndConstraintsTest`: Validates Flyway `V1`–`V5` migration execution cleanly with zero pending migrations and checks DB `CHECK` constraints (nonnegative prices and stock).
- `DevSeederAndAdminBootstrapTest`: Confirms idempotent `@Profile("dev")` seeding and environment-driven `AdminBootstrapRunner` provisioning without hardcoded passwords.
- `FullStackReliabilityIntegrationTest`: Duplicate order cancellation idempotency (no double stock restoration), atomic transaction rollback on multi-item stock failure, and end-to-end customer/admin HTTP lifecycle.

### MySQL / Testcontainers Note

Docker Desktop was not running in the verification environment and live MySQL root credentials were not supplied, so automated Maven integration tests execute against H2 configured in strict `MODE=MySQL` with real Flyway `V1`–`V5` DDL migrations and Hibernate `ddl-auto: validate`. Before production release, execute `./mvnw test` or boot the stack against a clean MySQL 8 container (`docker compose up -d db`) to verify native MySQL 8 execution directly.

---

## 3. Frontend Test Suite (`frontend/src/test/`)

- `storefront.test.tsx`: Homepage rendering, mobile navigation, catalog filtering/sorting/search, product detail stock bounds.
- `cartWishlist.test.tsx`: Wishlist deduplication/move-to-cart, cart quantity bounds, removal, and storage state.
- `authCheckoutRoutes.test.tsx`: Form validation, invalid login error display, checkout validation and confirmation routing, customer vs admin route guards.
- `apiIntegration.test.tsx`: Backend `fieldErrors` normalization (`normalizeApiError` / `getErrorMessage`), network failure messaging, order cancellation `ConfirmDialog` UI and `paymentStatus` display.

Run with:
```bash
npm --prefix frontend test
npm --prefix frontend run lint
npm --prefix frontend run build
```

---

## 4. Playwright End-to-End Suite (`frontend/e2e/shopcentral.spec.ts`)

Covers all 8 critical workflows plus multi-viewport responsiveness checks (`320px`, `375px`, `425px`, `768px`, `1024px`, `1280px`, `1440px`):
1. Customer registration
2. Customer login and browser refresh persistence
3. Product discovery, search, filtering, and detail navigation
4. Persistent cart add/reload persistence
5. Checkout order creation (`CASH_ON_DELIVERY` -> server total & `UNPAID`)
6. Customer order history and item/price snapshot inspection
7. Admin dashboard metrics, product creation + storefront visibility, inventory, and orders (configured via `E2E_ADMIN_EMAIL` / `E2E_ADMIN_PASSWORD`)
8. Multi-user isolation and customer 403/404 enforcement on admin/other customer resources

### Running Playwright E2E Locally

1. Start the backend server with dev catalog seeding enabled and an explicit test admin account:
   - Against MySQL 8 (`.env` configured) or against an isolated H2 test server on port `8080`.
2. Start the frontend in live mode (`VITE_USE_MOCK_API=false`, `VITE_API_BASE_URL=http://localhost:8080/api/v1`) on port `5181`.
3. Execute:
   ```bash
   E2E_ADMIN_EMAIL=<test-admin-email> E2E_ADMIN_PASSWORD=<test-admin-password> npm --prefix frontend run test:e2e
   ```
