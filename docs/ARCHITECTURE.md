# ShopCentral Full-Stack Architecture

ShopCentral is a modular monolithic e-commerce application combining a React 19 / TypeScript single-page storefront and admin portal with a Java 21 / Spring Boot 3.4.4 REST backend and a relational MySQL 8 database managed by Flyway.

---

## 1. High-Level Topology

```text
Browser (React + Vite SPA)
   |
   | HTTP / JSON (/api/v1/*) + Authorization: Bearer <JWT>
   v
Spring Boot 3.4.4 REST API (Port 8080)
   |-- Spring Security (Stateless JWT filter, CORS, RBAC)
   |-- Controllers -> Services (@Transactional) -> JPA Repositories
   |-- Flyway Migrations (V1..V5) + Hibernate schema validation
   v
MySQL 8 Relational Database (Port 3306, schema: shopcentral)
```

- **Local Development (Native / Hybrid):** Vite runs on `http://localhost:5181` (`VITE_API_BASE_URL=http://localhost:8080/api/v1`) and talks directly to the Spring Boot server on `http://localhost:8080`.
- **Docker Compose Deployment:** Nginx in `frontend` serves the production Vite build on port `5181` and proxies `/api/` and `/actuator/` to the `backend` service on internal Docker DNS (`http://backend:8080`), while the backend connects to `db:3306`.

---

## 2. Backend Module Structure (`backend/src/main/java/com/shopcentral/`)

The backend follows a modular layered architecture without unnecessary microservice splitting:

- `config/` — Spring Security filter chain, CORS policy (`FRONTEND_ORIGIN`), OpenAPI/Swagger configuration, `AppProperties`, `AdminBootstrapRunner`, and `@Profile("dev")` `DevCatalogSeeder`.
- `security/` — `JwtTokenProvider`, `JwtAuthenticationFilter`, `CustomUserDetailsService`, `SecurityUtils`, and JSON `401`/`403` entry points.
- `auth/` & `user/` — Registration (BCrypt, normalized email, forced `CUSTOMER` role), JWT login, current user (`/users/me`), and customer address CRUD (`/users/me/addresses`).
- `category/` & `product/` — Public active catalog discovery with JPA `Specification` filtering, stable sorting, pagination (`size <= 48`), `@EntityGraph` eager loading of `category` + `inventory`, and admin management (`/admin/products/**`, `/admin/categories/**`).
- `cart/` — Persistent per-customer shopping bag calculated strictly from database unit prices.
- `wishlist/` — Persistent per-customer wishlist preventing duplicates and verifying active product status.
- `order/` — Server-authoritative checkout creating immutable shipping address snapshots and order-item price/name/SKU snapshots inside a single ACID transaction, plus customer cancellation and lifecycle enforcement.
- `inventory/` — Single authoritative `inventory` record per product using pessimistic locking (`PESSIMISTIC_WRITE`) on checkout/cancellation and auditable `inventory_adjustments` logs.
- `admin/` — Database-derived merchant dashboard metrics, order status orchestration, customer inspection (password hashes excluded), and inventory controls.
- `common/` — `@RestControllerAdvice` `GlobalExceptionHandler` and domain exception hierarchy.

---

## 3. Frontend Architecture (`frontend/src/`)

- **UI & Design System (`styles/`, `components/ui/`):** Warm editorial ivory palette, Tailwind CSS 4, Framer Motion transitions, and reusable accessible components (`Button`, `Input`, `Select`, `Modal`, `ConfirmDialog`, `Pagination`, `EmptyState`, `Skeleton`).
- **Routing (`app/router.tsx`):** Route-level code splitting via `React.lazy`, public storefront routes, `ProtectedRoute` customer portal, and `ProtectedRoute allowedRoles={['ADMIN']}` merchant console.
- **State & Caching (`store/`, `hooks/`):**
  - `TanStack Query` manages server catalog, order history, and admin queries/invalidations.
  - `Zustand` manages authentication (`useAuthStore`), UI toasts (`useUIStore`), persistent cart (`useCartStore` with server synchronization and guest-cart merge on login), and persistent wishlist (`useWishlistStore`).
- **API Layer (`services/`):** Single Axios client (`apiClient`) attaching Bearer JWT from `sessionStorage`, normalizing backend `ApiError` / `fieldErrors` payloads, and dispatching `shopcentral:unauthorized` on `401`. When `VITE_USE_MOCK_API=false`, live requests go directly to `/api/v1` without fallback to mock fixtures.

---

## 4. Reliability & Performance Design

- **Database N+1 Prevention:** `ProductRepository` and `OrderRepository` apply `@EntityGraph` on `category`/`inventory` and `items`/`user`; dashboard analytics and customer order summaries use grouped aggregate JPQL queries (`countGroupedByCategory`, `countGroupedByStatus`, `sumRevenueByPaymentStatus`).
- **Bundle Code Splitting (`frontend/vite.config.ts`):** Splits `react-vendor`, `motion`, `query`, and `forms` vendor chunks alongside lazy route chunks (`index.js` ~96 kB gzipped).
- **Concurrency:** Concurrent checkout attempts serialize per-product inventory updates via pessimistic write locking, preventing negative stock or overselling.
