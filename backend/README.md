# ShopCentral Backend

Modular monolithic Spring Boot 3 REST API for the **ShopCentral** e-commerce platform.

## Prerequisites
- **Java 21** (compiled with `--release 21`)
- **Maven 3.9+** or included Maven Wrapper (`mvnw` / `mvnw.cmd`)
- **MySQL 8**

## Local Setup & Commands
```bash
cd backend
cp .env.example .env
./mvnw spring-boot:run
```
On Windows:
```powershell
cd backend
mvnw.cmd spring-boot:run
```

Run tests:
```bash
./mvnw test
```

## Endpoints (Foundation)
- **API Base URL:** `http://localhost:8080/api/v1`
- **Health Check:** `http://localhost:8080/actuator/health`
- **Swagger UI (dev):** `http://localhost:8080/swagger-ui/index.html`
