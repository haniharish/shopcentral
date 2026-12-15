<div align="center">

# SHOPCENTRAL

**Modern Brutalist Full-Stack E-Commerce Platform built with React 19, Spring Boot 3, and MySQL 8**

[![Java](https://img.shields.io/badge/Java-21-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.4.4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)

[Architecture](#architecture) • [Tech Stack](#technology-stack) • [Features](#features) • [Quick Start](#local-development-setup) • [Docker](#docker-setup) • [Testing](#testing) • [API Docs](#api-documentation)

</div>

---

## Overview

**ShopCentral** is a modular full-stack e-commerce platform pairing a **Season 04 Modern Brutalist** editorial React storefront with a **layered Spring Boot 3 REST API** and a **Flyway-managed MySQL 8** database.

All monetary values are formatted consistently in **Indian Rupees (`INR ₹`)** via `Intl.NumberFormat('en-IN')`, while catalog pricing, server-side cart totals, inventory reservations, and order state transitions remain strictly authoritative on the backend.

> **Default Local Ports:** Storefront runs permanently on **`http://localhost:5181`** and the Spring Boot API runs on **`http://localhost:8080/api/v1`**.

---

## Documentation Index

| Document | Description |
| :--- | :--- |
| [System Architecture](docs/ARCHITECTURE.md) | Layered monolith structure, request flow, and frontend/backend boundaries |
| [Database Design](docs/DATABASE_DESIGN.md) | ER schema, constraints, indexes, and Flyway `V1`–`V5` migration history |
| [API Integration Guide](docs/API_INTEGRATION.md) | Live Axios client configuration, auth lifecycle, and error handling |
| [Backend API Contract](backend/API_CONTRACT.md) | Complete REST endpoint specification, payloads, and HTTP status codes |
| [Backend Guide](backend/README.md) | Spring Boot profiles, Maven wrapper usage, and service layer conventions |
| [Frontend Guide](frontend/README.md) | Vite setup, Tailwind v4 tokens, state stores, and component structure |
| [Testing Strategy](docs/TESTING.md) | Backend MockMvc, frontend Vitest/RTL, and Playwright E2E coverage |
| [Security Review](docs/SECURITY_REVIEW.md) | JWT verification, BCrypt hashing, RBAC guards, and CORS configuration |
| [Deployment Guide](docs/DEPLOYMENT.md) | Container build notes, environment checklist, and runtime verification |

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser<br/>http://localhost:5181"] -->|"Vite Dev / Nginx Reverse Proxy (/api)"| Frontend["React 19 + TypeScript SPA<br/>Zustand + TanStack Query + Axios"]
    Frontend -->|"REST JSON + Bearer JWT"| Backend["Spring Boot 3.4.4 API<br/>http://localhost:8080/api/v1"]
    Backend -->|"Spring Security + JJWT"| Auth["RBAC (CUSTOMER / ADMIN)"]
    Backend -->|"Spring Data JPA + Hibernate<br/>(ddl-auto: validate)"| MySQL[("MySQL 8<br/>Flyway V1–V5")]
```

---

## Technology Stack

### Frontend

| Technology | Purpose | Link |
| :--- | :--- | :--- |
| **React 19** | Component UI runtime | [react.dev](https://react.dev/) |
| **TypeScript** | Static typing & strict API DTO contracts | [typescriptlang.org](https://www.typescriptlang.org/) |
| **Vite 7** | Dev server (port `5181`) & production bundler | [vite.dev](https://vite.dev/) |
| **Tailwind CSS 4** | Utility styling & Season 04 CSS tokens | [tailwindcss.com](https://tailwindcss.com/) |
| **React Router 7** | Client-side routing & protected route guards | [reactrouter.com](https://reactrouter.com/) |
| **TanStack Query 5** | Server-state caching, invalidation & retries | [tanstack.com/query](https://tanstack.com/query/latest) |
| **Zustand 5** | Client session & UI state stores | [zustand.docs.pmnd.rs](https://zustand.docs.pmnd.rs/) |
| **React Hook Form + Zod** | Schema-validated checkout, auth & admin forms | [react-hook-form.com](https://react-hook-form.com/) • [zod.dev](https://zod.dev/) |
| **Axios** | HTTP client with JWT interceptor & error normalization | [axios-http.com](https://axios-http.com/) |
| **Framer Motion** | Editorial transitions & reduced-motion-safe interactions | [motion.dev](https://motion.dev/) |
| **Lucide React** | Sharp vector UI iconography | [lucide.dev](https://lucide.dev/) |

### Backend

| Technology | Purpose | Link |
| :--- | :--- | :--- |
| **Java 21** | LTS JVM runtime | [openjdk.org/projects/jdk/21](https://openjdk.org/projects/jdk/21/) |
| **Spring Boot 3.4.4** | Modular monolithic application framework | [spring.io/projects/spring-boot](https://spring.io/projects/spring-boot) |
| **Spring Web** | REST controllers & centralized `@RestControllerAdvice` | [docs.spring.io/spring-framework](https://docs.spring.io/spring-framework/reference/web/webmvc.html) |
| **Spring Security** | Stateless Bearer JWT auth & role-based authorization | [spring.io/projects/spring-security](https://spring.io/projects/spring-security) |
| **Spring Data JPA & Hibernate** | Relational persistence & transaction boundaries | [spring.io/projects/spring-data-jpa](https://spring.io/projects/spring-data-jpa) • [hibernate.org](https://hibernate.org/orm/) |
| **Jakarta Bean Validation** | Request DTO validation at controller boundaries | [beanvalidation.org](https://beanvalidation.org/) |
| **JJWT 0.12.6** | HMAC-SHA signed JWT creation and verification | [github.com/jwtk/jjwt](https://github.com/jwtk/jjwt) |
| **Spring Boot Actuator** | Readiness & health endpoints (`/actuator/health`) | [docs.spring.io/actuator](https://docs.spring.io/spring-boot/reference/actuator/index.html) |
| **Springdoc OpenAPI 2.8.6** | Auto-generated OpenAPI 3 specs & Swagger UI | [springdoc.org](https://springdoc.org/) |

### Database & Infrastructure

| Technology | Purpose | Link |
| :--- | :--- | :--- |
| **MySQL 8** | Primary relational database (`shopcentral`) | [mysql.com](https://www.mysql.com/) |
| **Flyway** | Versioned SQL migrations (`V1`–`V5`) | [documentation.red-gate.com/fd](https://documentation.red-gate.com/fd) |
| **Docker & Docker Compose** | Multi-container local stack & persistent volume | [docs.docker.com/compose](https://docs.docker.com/compose/) |
| **Nginx** | Production static serving & `/api/` proxy in Docker | [nginx.org](https://nginx.org/) |

### Testing & CI

| Technology | Purpose | Link |
| :--- | :--- | :--- |
| **JUnit 5 & Mockito** | Unit & service-layer verification | [junit.org/junit5](https://junit.org/junit5/) • [site.mockito.org](https://site.mockito.org/) |
| **Spring Boot Test & MockMvc** | Full Spring Security & controller integration tests | [docs.spring.io/testing](https://docs.spring.io/spring-boot/reference/testing/index.html) |
| **H2 (`MODE=MySQL`)** | Isolated in-memory profile for automated CI runs | [h2database.com](https://www.h2database.com/) |
| **Vitest & React Testing Library** | Frontend component & integration tests | [vitest.dev](https://vitest.dev/) • [testing-library.com](https://testing-library.com/) |
| **Playwright** | End-to-end browser verification on port `5181` | [playwright.dev](https://playwright.dev/) |
| **GitHub Actions** | Automated build & test pipeline ([ci.yml](.github/workflows/ci.yml)) | [github.com/features/actions](https://github.com/features/actions) |

---

## Features

### Storefront & Visual System (Season 04 Modern Brutalist)
- **Design Language:** Sharp zero-radius geometry, persistent fixed SVG `feTurbulence` noise overlay (`pointer-events: none`), asymmetric 12-column editorial grids, `Clash Grotesk` display type, `General Sans` body copy, and `Space Mono` technical metadata.
- **Color Tokens:** `#E3E2DE` Stone Canvas, `#1B0E0D` Deep Espresso Ink, `#C72A09` Burnt Red Accent, `#61220F` Secondary Dark Brown, `#31EF07` Neon Interaction Green, and `#D9D9D9` Border Gray.
- **Currency Formatting:** Unified **INR (`₹`)** display across cards, cart drawers, checkout summaries, invoices/receipts, customer orders, and admin revenue KPIs (`formatCurrency` in `frontend/src/utils/format.ts`).
- **Discovery:** Full-text product search, category filtering, price-range filters, sorting, pagination, quick-view product modal, and responsive mobile drawer navigation.

### Customer Experience
- **Authentication:** BCrypt-hashed registration/login with stateless JWT persistence and automatic session restoration (`CUSTOMER` and `ADMIN` roles).
- **Persistent Cart & Wishlist:** Server-synchronized shopping cart and wishlist tied to the authenticated account with stock validation and duplicate-item prevention.
- **Checkout & Orders:** Saved address management, server-side subtotal/shipping/total calculation, concurrency-safe stock deduction, order snapshots, order history, and eligible cancellation with stock restoration.

### Admin Console
- **KPI Dashboard:** Live database-derived metrics for total revenue (`₹`), order counts, active products, registered customers, and low-stock alerts.
- **Operations:** Full product CRUD + status toggling, category management, inventory adjustments with audit history, customer directory, and guarded order status transitions.

---

## Repository Structure

```text
ShopCentral/
├── .github/workflows/ci.yml      # GitHub Actions backend + frontend CI pipeline
├── .env.example                  # Root Docker Compose environment template
├── docker-compose.yml            # MySQL 8 + Backend + Frontend/Nginx stack (5181:80)
├── README.md                     # Project overview and runbook
├── docs/
│   ├── ARCHITECTURE.md           # System layers and design decisions
│   ├── DATABASE_DESIGN.md        # Schema, indexes, and Flyway migrations
│   ├── API_INTEGRATION.md        # Frontend-backend contract & auth flows
│   ├── TESTING.md                # Test suites, coverage, and E2E verification
│   ├── SECURITY_REVIEW.md        # Security controls, RBAC, and secrets checklist
│   └── DEPLOYMENT.md             # Local Docker and production readiness guide
├── backend/
│   ├── .env.example              # Backend environment variable template
│   ├── API_CONTRACT.md           # Canonical /api/v1 REST endpoint spec
│   ├── DATABASE_DESIGN.md        # Entity design and transaction model
│   ├── Dockerfile                # Multi-stage Maven + Eclipse Temurin 21 image
│   ├── pom.xml                   # Maven dependencies (Spring Boot 3.4.4, Java 21)
│   ├── mvnw / mvnw.cmd           # Maven Wrapper scripts
│   └── src/
│       ├── main/java/com/shopcentral/
│       │   ├── admin/            # Dashboard KPIs, customer & order admin APIs
│       │   ├── auth/             # Login, registration, /me endpoints
│       │   ├── cart/             # Persistent customer cart
│       │   ├── category/         # Category entities & services
│       │   ├── common/           # Exceptions, enums, seeders, bootstrapper
│       │   ├── config/           # Security, CORS, OpenAPI configuration
│       │   ├── inventory/        # Authoritative stock & adjustment history
│       │   ├── order/            # Checkout, snapshots, transactional cancellation
│       │   ├── product/          # Catalog specifications, search & admin CRUD
│       │   ├── security/         # JWT provider, filter, custom UserDetails
│       │   ├── user/             # Customer profiles & shipping addresses
│       │   └── wishlist/         # Persistent customer wishlist
│       ├── main/resources/
│       │   ├── application*.yml  # Default, dev, prod, test Spring profiles
│       │   └── db/migration/     # Authoritative Flyway SQL migrations (V1–V5)
│       └── test/                 # JUnit 5 & MockMvc integration test suite
└── frontend/
    ├── .env.example              # Frontend Vite environment template
    ├── Dockerfile                # Multi-stage Vite build -> Nginx Alpine
    ├── nginx.conf                # SPA routing & /api/ reverse proxy config
    ├── package.json              # React 19, Vite 7, Tailwind CSS 4, Vitest, Playwright
    ├── playwright.config.ts      # E2E browser test suite targeting port 5181
    ├── vite.config.ts            # Vite dev/preview permanently bound to port 5181
    └── src/                      # Pages, components, hooks, stores, API services & tests
```

---

## Prerequisites

- **[Java 21](https://openjdk.org/projects/jdk/21/)** (JDK 21+)
- **[Node.js 20+](https://nodejs.org/)** and **npm**
- **[Git](https://git-scm.com/)**
- **[Docker Desktop](https://www.docker.com/products/docker-desktop/)** (recommended) **or** standalone **[MySQL 8](https://www.mysql.com/)**

---

## Environment Configuration

Copy the tracked environment templates before running locally or via Docker Compose (never commit `.env` files):

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**Frontend (`frontend/.env`):**
```env
VITE_API_BASE_URL=http://localhost:8080/api/v1
VITE_USE_MOCK_API=false
VITE_APP_NAME=ShopCentral
```

**Backend (`backend/.env` / `.env`):**
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USERNAME`, `DB_PASSWORD`
- `JWT_SECRET` (minimum 32-character cryptographically random secret)
- `FRONTEND_ORIGIN=http://localhost:5181`
- `BOOTSTRAP_ADMIN_EMAIL`, `BOOTSTRAP_ADMIN_PASSWORD` (optional initial local admin provisioning)

---

## Database Setup

For a standalone local MySQL 8 instance (when not using Docker Compose):

```sql
CREATE DATABASE IF NOT EXISTS shopcentral
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER IF NOT EXISTS 'shopcentral_user'@'localhost' IDENTIFIED BY '<strong_password>';
GRANT ALL PRIVILEGES ON shopcentral.* TO 'shopcentral_user'@'localhost';
FLUSH PRIVILEGES;
```

Flyway (`V1`–`V5`) automatically applies tables, foreign keys, `CHECK` constraints, and indexes on startup. Hibernate enforces schema integrity via `ddl-auto: validate`.

---

## Docker Setup

### Full Stack (`db` + `backend` + `frontend`)

```bash
cp .env.example .env
# Edit .env with non-placeholder DB_PASSWORD, DB_ROOT_PASSWORD, and JWT_SECRET
docker compose up -d
docker compose ps
docker compose logs -f
```

- **Storefront (Docker):** `http://localhost:5181` (Nginx proxies `/api/` to `backend:8080`)
- **Backend Health (host-mapped):** `http://localhost:8080/actuator/health`

Stop containers while **preserving** the `shopcentral_mysql_data` volume:
```bash
docker compose down
```

> **Warning:** `docker compose down -v` **deletes** `shopcentral_mysql_data` and erases all local database records. Use only when intentionally resetting local data.

### Hybrid Option (MySQL in Docker + Local Backend/Frontend)

```bash
docker compose up -d db
```
Set `DB_HOST=localhost` in your environment and run the backend and frontend natively below.

---

## Local Development Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/haniharish/shopcentral.git
   cd ShopCentral
   ```
2. **Copy and configure `.env` files** from `.env.example`, `backend/.env.example`, and `frontend/.env.example`.
3. **Start MySQL 8** (`docker compose up -d db` or local `MySQL80`).

### Backend Startup

From `backend/` against MySQL (`dev` profile applies Flyway `V1`–`V5` and runs `DevCatalogSeeder` when enabled):

**Linux / macOS:**
```bash
cd backend
SPRING_PROFILES_ACTIVE=dev ./mvnw spring-boot:run
```

**Windows PowerShell:**
```powershell
cd backend
$env:SPRING_PROFILES_ACTIVE="dev"
.\mvnw.cmd spring-boot:run
```

**Quick UI Testing Without MySQL (H2 `MODE=MySQL` + Seeded Catalog):**
```powershell
$env:APP_SEED_ENABLED="true"
mvn -f backend\pom.xml spring-boot:run "-Dspring-boot.run.useTestClasspath=true" "-Dspring-boot.run.profiles=dev,test"
```

### Frontend Startup (Port `5181`)

```bash
cd frontend
npm install
npm run dev
```

Open **[http://localhost:5181](http://localhost:5181)**.

---

## Testing

```bash
# Backend unit & MockMvc integration tests (H2 MySQL-mode, 28 tests)
cd backend && ./mvnw test        # Windows: .\mvnw.cmd test

# Frontend lint, unit/component tests (Vitest + RTL), and production build
cd frontend
npm run lint
npm test
npm run build

# End-to-end Playwright suite (runs against port 5181)
npm run test:e2e
```

---

## API Documentation

With the backend running locally:
- **Swagger UI:** [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)
- **OpenAPI Spec JSON:** [http://localhost:8080/v3/api-docs](http://localhost:8080/v3/api-docs)
- **Health Endpoint:** [http://localhost:8080/actuator/health](http://localhost:8080/actuator/health)

Full route schemas and payload examples live in [backend/API_CONTRACT.md](backend/API_CONTRACT.md).

---

## Demo Data & Initial Admin Provisioning

- **Development Catalog Seeder (`DevCatalogSeeder`):** Active when `app.seed.enabled=true` (`dev` profile / `APP_SEED_ENABLED=true`) and the catalog is empty. Seeds **6 departments** (`Fashion`, `Electronics`, `Home & Living`, `Beauty`, `Accessories`, `Lifestyle`) and **12 curated products**. Never runs in production.
- **Initial Admin Bootstrap (`AdminBootstrapRunner`):** Runs when both `BOOTSTRAP_ADMIN_EMAIL` and `BOOTSTRAP_ADMIN_PASSWORD` are supplied in the environment and no user exists with that email, hashing the password with BCrypt and assigning `ROLE_ADMIN`. Public registration strictly assigns `ROLE_CUSTOMER`.

---

## Security Highlights

- Passwords hashed exclusively with **BCrypt** and never exposed in DTOs or logs.
- Stateless **Bearer JWT** (`io.jsonwebtoken` / JJWT) validated on signature, expiration, and server-side authorities.
- Strict server-side ownership checks across cart items, addresses, wishlists, and customer orders.
- Server-authoritative pricing and transactional inventory locking on checkout and order cancellation.
- Strict CORS origin binding (`FRONTEND_ORIGIN=http://localhost:5181`) without wildcard credentials.
- Centralized `@RestControllerAdvice` error normalization without stack traces or internal SQL leakage.

---

## Current Limitations & Payment Honesty

- **Payment Processing:** No external payment gateway (Stripe / Razorpay / PayU) is integrated. Supported development/order workflows are `CASH_ON_DELIVERY` (`UNPAID`) and `DEMO_CARD` (`PENDING`); selecting `ONLINE_GATEWAY_PENDING` returns HTTP `422` (`PAYMENT_PROVIDER_UNCONFIGURED`).
- **Rate Limiting & Search Scaling:** API rate limiting is expected at the reverse-proxy / gateway layer in production ([docs/SECURITY_REVIEW.md](docs/SECURITY_REVIEW.md)).

---

## Troubleshooting

| Issue | Resolution |
| :--- | :--- |
| **Port `5181` or `8080` already in use** | Check running processes on `5181` / `8080` and stop stale Vite or Java instances before relaunching. |
| **Frontend CORS blocked** | Ensure backend `FRONTEND_ORIGIN` matches `http://localhost:5181`. |
| **Flyway validation failure** | Verify no manual schema edits conflict with `V1`–`V5`; reset local Docker volume only via `docker compose down -v`. |
| **JWT errors on restart** | Ensure `JWT_SECRET` is configured and at least 32 characters long. |

---

## Future Roadmap

- External payment gateway integration (Razorpay / Stripe INR checkout + signed webhook confirmation)
- Product review & moderation pipeline
- Automated transactional email notifications (order confirmation & shipping updates)
- Full-text / faceted search indexing for larger catalogs
