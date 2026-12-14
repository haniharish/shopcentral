# ShopCentral Security Review

> **Scope Note:** This review reflects an engineering inspection and automated security-test verification of the ShopCentral codebase (`frontend/` and `backend/`). It is **not** a formal third-party penetration test or compliance certification.

---

## 1. Security Controls Verified

| Area | Implementation | Status |
| :--- | :--- | :--- |
| **Password Hashing** | `BCryptPasswordEncoder` in `ApplicationConfig` / `AuthService`; plaintext passwords rejected before persistence and `passwordHash` is omitted from all DTOs and `toString()`. | Verified |
| **Authentication & JWT** | Stateless `SessionCreationPolicy.STATELESS` (`SecurityConfig`), HMAC-SHA JWT (`JwtTokenProvider`), signature/expiration verification in `JwtAuthenticationFilter`. Tokens are stored in `sessionStorage` on the client and never logged in backend logs. | Verified |
| **Registration Privilege Lock** | `AuthService.register()` assigns `Role.CUSTOMER` unconditionally and ignores client role fields. `AdminBootstrapRunner` provisions `ADMIN` only when `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` env vars are set. | Verified |
| **RBAC & Route Security** | `/api/v1/admin/**` enforces `.hasRole("ADMIN")` in `SecurityConfig` plus `@PreAuthorize("hasRole('ADMIN')")` across admin controllers. Customer 403 rejection verified via MockMvc and Playwright E2E. | Verified |
| **Resource Ownership Isolation** | Cart, Wishlist, Addresses, and Orders resolve user identity exclusively from `SecurityUtils.requireCurrentUserId()` (JWT principal). Client-submitted `userId` is never trusted; unauthorized access returns `404`/`403`. | Verified |
| **Server-Authoritative Pricing & Stock** | Checkout ignores client totals/prices, reads active database prices inside `@Transactional`, locks `inventory` rows with `PESSIMISTIC_WRITE`, and validates non-negative database `CHECK` constraints (`V5`). | Verified |
| **CORS & HTTP Headers** | Explicit allowed origin from `FRONTEND_ORIGIN` (`CorsConfig`), zero wildcard+credentials combinations, `X-Content-Type-Options`, `X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`. | Verified |
| **CSRF Posture** | CSRF disabled strictly because authentication uses `Authorization: Bearer <JWT>` headers rather than browser session cookies. *(If migrating to HttpOnly cookies later, CookieCsrfTokenRepository must be enabled.)* | Verified |
| **SQL Injection** | Parameterized Spring Data JPA / JPQL queries and `Specification` criteria; zero string-concatenated SQL. | Verified |
| **Mass Assignment & Validation** | Strict DTO records with Jakarta Bean Validation (`@NotBlank`, `@Email`, `@Positive`, `@DecimalMin`), plus `GlobalExceptionHandler` stripping stack traces and SQL internals from JSON responses. | Verified |
| **Actuator & OpenAPI Policy** | Public Actuator exposes only `/actuator/health` (`show-details: never`, `/env` and `/beans` disabled). Swagger UI is gated behind `app.openapi.enabled` (`OPENAPI_ENABLED=false` recommended in production). | Verified |
| **Secrets & Git Hygiene** | `.gitignore` excludes `.env`, `frontend/.env`, `backend/.env`, `target/`, `dist/`. `.env.example` files and `docker-compose.yml` use variable substitution with no embedded production credentials. | Verified |

---

## 2. Findings & Remediation Applied During Part 3

1. **Client Mock Fallback Guard:** Removed fallback demo data leakage by defaulting `VITE_USE_MOCK_API=false` in `frontend/.env.example` and isolating mock mode to Vitest (`frontend/.env.test`).
2. **Unauthorized Token Eviction:** Added `shopcentral:unauthorized` custom event dispatch on HTTP `401` in `frontend/src/services/api/client.ts` so expired or tampered tokens immediately wipe in-memory auth, cart, wishlist, and React Query caches.
3. **Database-Level Invariants (`V5`):** Added SQL `CHECK` constraints enforcing non-negative prices/stock and positive item quantities directly in MySQL in addition to service-layer checks.
4. **Production Dependency Audit (`npm audit --omit=dev`):**
   - Reported 1 high-severity advisory in `zod <4.6.6` (`GHSA-mrhx-c7xc-m3w5`, memory exhaustion on oversized constrained collections, remediable by major upgrade `zod@4.6.7`).
   - Backend Java Maven dependencies are managed by Spring Boot `3.4.4` BOM; OWASP `dependency-check` CLI was not installed in this environment.

---

## 3. Remaining Limitations & Recommended Production Controls

- **Edge Rate Limiting:** Login, registration, and checkout endpoints do not implement application-level rate limiting; configure Nginx, Cloudflare, or API Gateway rate limits before public internet exposure.
- **HTTPS / TLS Termination:** Terminate TLS at the reverse proxy or load balancer in production and set `FRONTEND_ORIGIN` to the `https://` origin.
- **Bearer Token XSS Trade-off:** `sessionStorage` prevents cross-tab persistence and avoids CSRF, but any XSS vulnerability could read tokens; maintain strict CSP headers (`Content-Security-Policy`) at the reverse proxy or consider migrating to `HttpOnly; Secure; SameSite=Strict` cookies with CSRF protection.
- **Payment Integration:** No live payment gateway SDK is integrated. Real card capture and webhook signature verification must be completed before accepting online card payments.
- **Database Least Privilege:** In production MySQL deployments, provision a dedicated application account restricted to `SELECT, INSERT, UPDATE, DELETE` (and `ALTER/CREATE` only in the migration step if Flyway runs at app startup) rather than using `root`.
