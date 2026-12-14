# ShopCentral Deployment & Operations Guide

This document provides verified build, containerization, migration, backup, and production hardening procedures for ShopCentral. *(No remote cloud deployment has been performed; instructions prepare the repository for target staging/production hosts.)*

---

## 1. Recommended Deployment Architecture

```text
Internet (HTTPS / TLS Termination at Load Balancer or Reverse Proxy)
   |
   +--> Static / Nginx Frontend Container (React 19 Vite dist, port 80/443)
   |       |-- Serves SPA bundle with fallback to /index.html
   |       +-- Proxies /api/v1/* and /actuator/health -> backend:8080
   |
   +--> Spring Boot 3.4.4 Backend Container (Java 21 JRE, non-root user, port 8080)
           |-- Runs Flyway migrations (V1..V5) on startup
           |-- Connects via private network to Managed MySQL 8 (port 3306)
           +-- Stateless horizontal scaling supported (JWT auth, DB-persisted carts)
```

---

## 2. Required Environment Variables

Create environment secrets outside Git (using your platform secret manager or host `.env`):

| Variable | Description | Production Guidance |
| :--- | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Active profile (`prod` or empty default; never `dev`) | Disable dev catalog seeding (`app.seed.enabled=false`). |
| `DB_HOST`, `DB_PORT`, `DB_NAME` | MySQL 8 endpoint and `shopcentral` schema | Use private VPC hostname; enable TLS if off-box. |
| `DB_USERNAME`, `DB_PASSWORD` | Application MySQL user credentials | Use dedicated least-privilege DB credentials. |
| `DB_ROOT_PASSWORD` | Root password (Docker Compose MySQL init only) | Strong random secret; not used by Spring Boot. |
| `JWT_SECRET` | HMAC-SHA signing secret (>= 256 bits / 32+ chars) | High-entropy generated secret (`openssl rand -base64 48`). |
| `JWT_EXPIRATION_MS` | Token lifetime in ms (default `86400000` = 24h) | Tune to operational policy (e.g. `3600000`–`86400000`). |
| `FRONTEND_ORIGIN` | Allowed CORS origin(s) | Exact HTTPS frontend origin (e.g. `https://shopcentral.example`). |
| `OPENAPI_ENABLED` | Swagger UI exposure (`true`/`false`) | Set `false` in public production. |
| `VITE_API_BASE_URL` | Frontend API URL baked at Vite build time | `/api/v1` (behind Nginx reverse proxy) or public API origin. |
| `VITE_USE_MOCK_API` | Disables/enables demo fixtures | Must be `false`. |
| `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` | One-time initial ADMIN provisioning | Supply on initial boot or dedicated setup task; unset after provisioning if preferred. |

---

## 3. Build Commands

### Backend JAR
```bash
cd backend
./mvnw clean package
# Artifact: backend/target/shopcentral-backend-1.0.0.jar
```

### Frontend Static Production Bundle
```bash
cd frontend
npm ci
npm run lint
npm test
npm run build
# Output: frontend/dist/
```

### Container Images & Docker Compose
```bash
cp .env.example .env
# Populate real strong secrets in .env before starting
docker compose build
docker compose up -d
```

---

## 4. Database Migrations, Backup & Rollback

1. **Migration Process:** Flyway owns schema structure (`spring.flyway.enabled=true`, `spring.jpa.hibernate.ddl-auto=validate`). Never enable Hibernate `create`, `create-drop`, or `update` in production.
2. **Pre-Release Backup (MySQL 8):**
   ```bash
   mysqldump --single-transaction --routines --triggers -h <host> -u <user> -p shopcentral > shopcentral_backup_$(date +%F_%H%M).sql
   ```
3. **Restore:**
   ```bash
   mysql -h <host> -u <user> -p shopcentral < shopcentral_backup_YYYY-MM-DD_HHMM.sql
   ```
4. **Rollback Guidance:** Always retain backward-compatible additive SQL migrations where feasible. If a release must roll back across a schema change, restore the pre-deploy database snapshot alongside redeploying the prior container image tag.

---

## 5. Health Verification

- Backend health check: `GET /actuator/health` -> expects HTTP `200` `{"status":"UP"}` (`show-details` remains `never` publicly).
- Frontend container check: `GET /` -> expects HTTP `200`.

---

## 6. Production Security Checklist

- [ ] Replaced all `.env.example` placeholder secrets (`JWT_SECRET`, `DB_PASSWORD`, `DB_ROOT_PASSWORD`, `MYSQL_ROOT_PASSWORD`).
- [ ] `SPRING_PROFILES_ACTIVE` does **not** include `dev`.
- [ ] `OPENAPI_ENABLED=false` set in production.
- [ ] `VITE_USE_MOCK_API=false` baked into production frontend build.
- [ ] TLS/HTTPS enabled and `FRONTEND_ORIGIN` restricted to exact HTTPS origin.
- [ ] Reverse proxy rate limiting enabled on `/api/v1/auth/**` and `/api/v1/orders`.
- [ ] Automated daily MySQL backups configured and restore tested.
