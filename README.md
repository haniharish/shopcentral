# ShopCentral

ShopCentral is a Java-based e-commerce platform built using Spring Boot and MySQL. It provides features such as user authentication, product management, shopping cart, order processing, inventory management, and secure REST APIs. The project follows a layered architecture to maintain clean, modular, and scalable backend code paired with a responsive React, Vite, and TypeScript storefront.

---

## 1. Project Overview

ShopCentral delivers a complete end-to-end commerce experience across three integrated layers:
- **Customer Storefront & Account Portal (`frontend/`):** Curated product discovery, search, department filters, wishlist, persistent shopping bag, checkout, and order history.
- **Merchant Administration Console (`frontend/` + `/api/v1/admin/**`):** Real database-derived analytics dashboard, product/category lifecycle management, inventory stock adjustments with audit history, order fulfillment updates, and customer administration.
- **REST API & Persistence Engine (`backend/` + MySQL 8):** Stateless JWT authentication, BCrypt password hashing, pessimistic stock locking on checkout/cancellation, snapshot order records, and Flyway schema migrations (`V1`–`V5`).

---

## 2. Features

- Customer registration, email normalization, BCrypt password hashing, and JWT authentication (`CUSTOMER` and `ADMIN` roles).
- Address book management with customer-scoped ownership enforcement.
- Multi-department product catalog (Fashion, Electronics, Home & Living, Beauty, Accessories, Lifestyle) with server pagination, sorting, search, category, and price filtering.
- Persistent customer shopping bag and wishlist synced to MySQL, including guest-bag merging upon sign-in.
- Concurrency-safe server-calculated checkout (`PESSIMISTIC_WRITE` inventory locking, `CASH_ON_DELIVERY` -> `UNPAID`, `DEMO_CARD` -> `PENDING`, explicit `422` rejection for unconfigured online gateway callbacks).
- Order cancellation with idempotent, transactional inventory restoration.
- Real-time admin dashboard metrics, inventory audit trail (`inventory_adjustments`), and validated order status transitions.

---

## 3. Technology Stack

- **Frontend:** React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7, TanStack Query 5, Zustand 5, React Hook Form, Zod, Axios, Framer Motion, Lucide React
- **Backend:** Java 21, Spring Boot 3.4.4, Spring Web, Spring Security, Spring Data JPA, Hibernate, Jakarta Validation, JJWT 0.12.6, Spring Boot Actuator, Springdoc OpenAPI 2.8.6
- **Database & Infra:** MySQL 8, Flyway, Docker, Docker Compose, Nginx
- **Testing & CI:** JUnit 5, Mockito, Spring Boot Test, MockMvc, H2 (`MODE=MySQL` test isolation), Vitest, React Testing Library, Playwright, GitHub Actions

---

## 4. Architecture

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/DATABASE_DESIGN.md](docs/DATABASE_DESIGN.md), and [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) for full architectural diagrams, database cardinality, and API mappings.

---

## 5. Repository Structure

```text
ShopCentral/
├── .github/workflows/ci.yml       # Automated Maven + Node CI checks
├── .env.example                   # Root Docker Compose environment template
├── docker-compose.yml             # MySQL 8 + Spring Boot + Nginx Vite stack
├── README.md                      # Main full-stack documentation
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DATABASE_DESIGN.md
│   ├── API_INTEGRATION.md
│   ├── TESTING.md
│   ├── SECURITY_REVIEW.md
│   └── DEPLOYMENT.md
├── backend/
│   ├── pom.xml
│   ├── Dockerfile
│   ├── .env.example
│   ├── API_CONTRACT.md
│   ├── DATABASE_DESIGN.md
│   ├── README.md
│   └── src/
│       ├── main/java/com/shopcentral/...
│       ├── main/resources/
│       │   ├── application.yml
│       │   ├── application-dev.yml
│       │   ├── application-test.yml
│       │   └── db/migration/      # Flyway V1..V5 SQL migrations
│       └── test/java/com/shopcentral/...
└── frontend/
    ├── package.json
    ├── Dockerfile
    ├── nginx.conf
    ├── .env.example
    ├── .env.test                  # Mock-mode isolate for Vitest unit suite
    ├── playwright.config.ts
    ├── e2e/shopcentral.spec.ts    # Full-stack Playwright E2E workflows
    └── src/...
```

---

## 6. Prerequisites

- **Java:** JDK 21+ (`java -version`)
- **Node.js:** Node 20+ or Node 22+ (`node -v`, `npm -v`)
- **MySQL 8** (local installation or via Docker Desktop)
- **Docker & Docker Compose v2** (recommended for containerized startup)
- **Git**

---

## 7. Environment Configuration

Copy the environment templates before starting services (never commit real `.env` files):

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

Key frontend settings (`frontend/.env`):
```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_USE_MOCK_API=false
VITE_APP_NAME=ShopCentral
```

Key backend settings (`backend/.env` / `.env`):
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
- `JWT_SECRET` (minimum 32-character random secret)
- `FRONTEND_ORIGIN=http://localhost:5173`
- `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` (for initial local admin provisioning)

---

## 8. Database Setup

For a standalone local MySQL 8 installation (without Docker):

```sql
CREATE DATABASE IF NOT EXISTS shopcentral
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'shopcentral_user'@'localhost' IDENTIFIED BY '<strong_password>';
GRANT ALL PRIVILEGES ON shopcentral.* TO 'shopcentral_user'@'localhost';
FLUSH PRIVILEGES;
```

Flyway (`V1`–`V5`) automatically creates tables, foreign keys, `CHECK` constraints, and indexes on Spring Boot startup. Hibernate uses `ddl-auto: validate`.

---

## 9. Docker Setup

Start the full stack (`db` + `backend` + `frontend`) with persistent MySQL named volume (`shopcentral_mysql_data`):

```bash
cp .env.example .env
# Edit .env with real non-placeholder DB_PASSWORD, DB_ROOT_PASSWORD, and JWT_SECRET
docker compose up -d
docker compose ps
docker compose logs -f
```

- Storefront URL (Docker): `http://localhost:5173` (Nginx proxies `/api/` to `backend:8080`)
- Backend Health (Docker host-mapped): `http://localhost:8080/actuator/health`

Stop containers while **preserving** local database data:
```bash
docker compose down
```

> **Warning:** Running `docker compose down -v` **deletes** the `shopcentral_mysql_data` volume and erases all local database records. Use only when intentionally resetting local data.

### Hybrid Option: MySQL in Docker + Local Backend/Frontend

To run only MySQL 8 in Docker while debugging Java/React natively on your host:
```bash
docker compose up -d db
```
Then set `DB_HOST=localhost` in your environment and run the backend and frontend locally as shown below.

---

## 10. Local Development Setup (Step-by-Step)

1. **Clone the repository:** `git clone <repo-url> && cd ShopCentral`
2. **Verify tools:** Ensure Java 21, Node 20+, Git, and either Docker Desktop or MySQL 8 are installed.
3. **Configure environment files:** Copy `.env.example`, `backend/.env.example`, and `frontend/.env.example` to `.env` files and populate secrets (`JWT_SECRET`, `DB_PASSWORD`, and optional `BOOTSTRAP_ADMIN_*`).
4. **Start MySQL 8:** Run `docker compose up -d db` or ensure local `MySQL80` is running with the `shopcentral` schema.
5. **Start the backend with dev seed profile:** Apply Flyway `V1`–`V5` migrations and load the 6 categories / 12 products (`DevCatalogSeeder`).
6. **Install and start the frontend:** `cd frontend && npm install && npm run dev`.
7. **Open ShopCentral:** Navigate to `http://localhost:5173`.
8. **Verify Swagger & health endpoints:** Check `http://localhost:8080/actuator/health` and `http://localhost:8080/swagger-ui/index.html`.
9. **Run tests:** Execute backend tests, frontend tests, and Playwright E2E suite.

---

## 11. Backend Startup

From `backend/` (Linux/macOS use `./mvnw`, Windows uses `mvnw.cmd` or `mvn`):

```bash
cd backend
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
```

On Windows PowerShell:
```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE="dev"
.\mvnw.cmd spring-boot:run
```

For quick local UI testing without a local MySQL instance, you can launch against H2 (`MODE=MySQL`) with seeded catalog data:
```powershell
mvn -f backend\pom.xml spring-boot:run -Dspring-boot.run.useTestClasspath=true -Dspring-boot.run.profiles=dev,test
```

---

## 12. Frontend Startup

```bash
cd frontend
npm install
npm run dev
```

Frontend serves at `http://localhost:5173` and connects to `VITE_API_BASE_URL` (`http://localhost:8080/api/v1`).

---

## 13. Testing Commands

- **Backend Integration & Reliability Suite (JUnit 5 + MockMvc + Flyway):**
  ```bash
  cd backend
  ./mvnw test
  ```
- **Frontend Unit & Component Tests (Vitest + React Testing Library):**
  ```bash
  cd frontend
  npm test
  ```
- **Frontend Lint & TypeScript/Vite Production Build:**
  ```bash
  cd frontend
  npm run lint
  npm run build
  ```
- **Playwright End-to-End Tests (requires live backend on `8080` and frontend on `5173`):**
  ```bash
  cd frontend
  npm run test:e2e
  ```

See [docs/TESTING.md](docs/TESTING.md) for coverage details and isolation notes.

---

## 14. API Documentation

- **Swagger UI (dev/test when `OPENAPI_ENABLED=true`):** `http://localhost:8080/swagger-ui/index.html`
- **OpenAPI Spec JSON:** `http://localhost:8080/v3/api-docs`
- **Health Endpoint:** `http://localhost:8080/actuator/health`
- **Full API Contract:** [backend/API_CONTRACT.md](backend/API_CONTRACT.md)

---

## 15. Demo Data Information

When `SPRING_PROFILES_ACTIVE=dev` and `APP_SEED_ENABLED=true`, `DevCatalogSeeder` idempotently seeds **6 departments** (`Fashion`, `Electronics`, `Home & Living`, `Beauty`, `Accessories`, `Lifestyle`) and **12 curated products** mapped to local image assets in `frontend/public/images/` whenever the database catalog is empty. Demo seeders are strictly isolated from production (`@Profile("dev")`) and never create customer reviews or hardcoded admin passwords.

---

## 16. Admin Setup

Public `/api/v1/auth/register` always enforces `Role.CUSTOMER`. To provision the first `ADMIN` safely in local or staging environments, start the backend once with explicit environment variables:

```bash
export BOOTSTRAP_ADMIN_EMAIL=admin@shopcentral.example
export BOOTSTRAP_ADMIN_PASSWORD=<strong-password-at-least-8-chars>
```

`AdminBootstrapRunner` hashes the password using `BCryptPasswordEncoder` and skips creation if that email already exists.

---

## 17. Security Notes

- Passwords use BCrypt; JWT secrets and database credentials are read exclusively from environment variables.
- Backend authorizes customer vs admin endpoints server-side (`SecurityConfig` + `@PreAuthorize`) and scopes orders, carts, wishlists, and addresses to the authenticated JWT principal.
- Full security assessment details and recommendations are documented in [docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md).

---

## 18. Troubleshooting

- **CORS errors in browser:** Confirm `FRONTEND_ORIGIN` on the backend matches the exact browser origin (`http://localhost:5173`) and restart the backend.
- **Database schema validation failure:** Ensure MySQL 8 schema `shopcentral` has no conflicting manually altered tables outside Flyway (`V1`–`V5`).
- **`mvn` / Docker unavailable:** Ensure JDK 21 is on `PATH` (`java -version`); if Docker Desktop is stopped, start Docker Desktop before running `docker compose up -d`.
- **Playwright executable or trace lock issues on Windows:** `frontend/playwright.config.ts` defaults to `trace: 'on-first-retry'` and detects local Chrome/Edge or CI headless Chromium cleanly.

---

## 19. Current Limitations

- **Payment Provider:** No external card processor (Stripe/Razorpay) is integrated. `CASH_ON_DELIVERY` records `UNPAID`, `DEMO_CARD` records `PENDING` (no card numbers stored), and `ONLINE_GATEWAY_PENDING` returns HTTP `422` (`PAYMENT_PROVIDER_UNCONFIGURED`).
- **Docker Daemon / Local MySQL Verification:** Docker Compose syntax was validated (`docker compose config`), while container runtime and native local MySQL server execution were verified via Flyway + Hibernate `validate` under `H2 MODE=MySQL` because Docker Desktop was stopped and live `MySQL80` user credentials were not configured during verification.
- **Edge Rate Limiting:** Application-layer rate limiting is not implemented and should be configured at Nginx or the API Gateway in production.

---

## 20. Future Enhancements

- Integrate Stripe / Razorpay server-side PaymentIntent creation and signed webhook verification to transition `paymentStatus` to `PAID` asynchronously.
- Add transactional email notifications (order confirmation, shipping updates, password reset tokens).
- Enable automated Playwright execution in CI against ephemeral Docker Compose / Testcontainers MySQL 8 instances.
