# ShopCentral Backend

Modular monolithic Spring Boot 3 REST API for the **ShopCentral** e-commerce platform.

## Prerequisites
- **Java 21+** (compiled with `--release 21`)
- **Maven 3.9+** or the included Maven Wrapper (`mvnw` / `mvnw.cmd`)
- **MySQL 8**
- **Git**

---

## Database Setup (MySQL 8)

Create the `shopcentral` database and application user:

```sql
CREATE DATABASE IF NOT EXISTS shopcentral CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'shopcentral_user'@'localhost' IDENTIFIED BY 'change_me';
GRANT ALL PRIVILEGES ON shopcentral.* TO 'shopcentral_user'@'localhost';
FLUSH PRIVILEGES;
```

Flyway (`classpath:db/migration`) automatically applies `V1`–`V4` migrations on startup. Hibernate runs with `ddl-auto: validate`.

---

## Environment Configuration

Copy `backend/.env.example` to `backend/.env` (never commit `.env`) or export environment variables directly:

| Variable | Default (`dev`) | Description |
| :--- | :--- | :--- |
| `SERVER_PORT` | `8080` | HTTP port |
| `SPRING_PROFILES_ACTIVE` | `dev` | Active Spring profile (`dev`, `test`, or prod override) |
| `DB_HOST` | `localhost` | MySQL host |
| `DB_PORT` | `3306` | MySQL port |
| `DB_NAME` | `shopcentral` | MySQL database name |
| `DB_USERNAME` | `shopcentral_user` | MySQL username |
| `DB_PASSWORD` | `shopcentral_dev_password` (dev only) | MySQL password (required outside `dev`) |
| `JWT_SECRET` | Dev-only fallback in `application-dev.yml` | HS256 signing key (minimum 32 chars / 256 bits; **must** be overridden outside `dev`) |
| `JWT_EXPIRATION_MS` | `86400000` | Access token TTL in ms (24 hours) |
| `FRONTEND_ORIGIN` | `http://localhost:5181` | Allowed CORS origin(s) |
| `BOOTSTRAP_ADMIN_EMAIL` | *(empty)* | Optional email for initial `ADMIN` bootstrap |
| `BOOTSTRAP_ADMIN_PASSWORD` | *(empty)* | Optional password (>= 8 chars, BCrypt-hashed) for initial `ADMIN` bootstrap |
| `BOOTSTRAP_ADMIN_NAME` | `ShopCentral Admin` | Optional display name for initial `ADMIN` bootstrap |

### Development Seed Data & Admin Bootstrap

- When `SPRING_PROFILES_ACTIVE=dev` (and `app.seed.enabled=true`), `DevCatalogSeeder` idempotently seeds the 6 storefront categories and 12 curated products when the catalog tables are empty. It never runs in production or automated test profiles.
- No default administrator password is ever hardcoded. To provision an initial `ADMIN` user safely, set `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` in your environment before starting the backend.

---

## Running & Building

From the `backend/` directory:

- **Run locally (macOS/Linux):**
  ```bash
  ./mvnw spring-boot:run
  ```
- **Run locally (Windows):**
  ```powershell
  mvnw.cmd spring-boot:run
  ```
- **Run automated test suite:**
  ```bash
  ./mvnw test
  ```
- **Clean package build:**
  ```bash
  ./mvnw clean package
  ```

---

## Endpoints & Observability

- **API Base URL:** `http://localhost:8080/api/v1`
- **Swagger UI (`dev` / `test`):** `http://localhost:8080/swagger-ui/index.html` (OpenAPI spec at `/v3/api-docs`; disabled by default when `app.openapi.enabled=false`)
- **Health Endpoint:** `http://localhost:8080/actuator/health` (`show-details: never` — exposes only safe UP/DOWN status)
- **API Contract:** See [API_CONTRACT.md](API_CONTRACT.md)
- **Database Schema:** See [DATABASE_DESIGN.md](DATABASE_DESIGN.md)

---

## Test Database Configuration

Automated integration tests (`application-test.yml`, `@ActiveProfiles("test")`) execute against an isolated **H2 in-memory database in MySQL compatibility mode** (`MODE=MySQL`) with Flyway running all `V1`–`V4` migrations. This ensures deterministic execution without requiring a local MySQL instance during CI/local test runs.

*(Note: `spring-boot-testcontainers` and `mysql` testcontainer dependencies are declared in `pom.xml` for Part 3 full MySQL container verification once Docker daemon integration is finalized.)*

---

## Known Limitations & Payment Status

- **Payment Integration:** No external payment gateway (Stripe/PayPal/etc.) is integrated in Part 2.
  - `CASH_ON_DELIVERY` orders are created with `status = PENDING`, `paymentStatus = UNPAID`.
  - `DEMO_CARD` orders are created with `status = PENDING`, `paymentStatus = PENDING` (never falsely marked `PAID`).
  - `ONLINE_GATEWAY_PENDING` is rejected with `422 Unprocessable Entity` (`PAYMENT_PROVIDER_UNCONFIGURED`).
- **Password Reset Emails:** No SMTP service is configured in Part 2; email dispatch is deferred to Part 3 / production mail integration.
- **Rate Limiting:** Not implemented at the application filter layer; intended to be enforced at the reverse proxy / API gateway layer in deployment.
