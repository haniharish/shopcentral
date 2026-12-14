# ShopCentral Frontend

Editorial contemporary e-commerce storefront, customer account portal, and merchant administration console for **ShopCentral**.

Built with React, TypeScript, Tailwind CSS, Framer Motion, TanStack Query, Zustand, React Hook Form, and Zod, structured for seamless integration with the Java / Spring Boot & MySQL backend (Parts 2 & 3).

---

## Technology Stack

- **Framework:** React 19 + Vite 7 + TypeScript (strict mode)
- **Styling & Design System:** Tailwind CSS v4 + CSS Custom Properties (`tokens.css`)
- **Animations:** Framer Motion (`<MotionConfig reducedMotion="user">`)
- **Routing:** React Router DOM v7 with route-level `React.lazy` code splitting
- **Server State & HTTP:** TanStack Query v5 + Axios with request/response interceptors
- **Client State:** Zustand (`authStore`, `cartStore`, `wishlistStore`, `uiStore`)
- **Forms & Validation:** React Hook Form + Zod
- **Icons & Dates:** Lucide React, date-fns
- **Testing:** Vitest + React Testing Library + jsdom

---

## Prerequisites

- **Node.js:** v20+ (tested on Node v22.13.1)
- **npm:** v10+

---

## Installation & Scripts

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` if not already present:

```bash
cp .env.example .env
```

### Available Commands

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start Vite local development server (`http://localhost:5173`) |
| `npm run build` | Run TypeScript type check (`tsc -b`) and build optimized production assets into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across all TypeScript/TSX files |
| `npm test` | Run Vitest + React Testing Library suite |

---

## Environment Variables

Configured in `frontend/.env` (see `frontend/.env.example`):

| Variable | Default | Description |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `http://localhost:8080/api/v1` | Base URL for the Spring Boot REST API |
| `VITE_USE_MOCK_API` | `true` | Enables isolated demo catalog/auth/order persistence when `true`; connects directly to Spring Boot APIs when `false` |
| `VITE_APP_NAME` | `ShopCentral` | Application display name |

---

## Mock API Mode vs. Live Backend Integration

### Mock Mode (`VITE_USE_MOCK_API=true`)
- Isolated inside `src/services/mock/` (`catalogData.ts` & `mockDb.ts`).
- Seeds 12 curated products across 6 departments (`Fashion`, `Electronics`, `Home & Living`, `Beauty`, `Accessories`, `Lifestyle`) and persists session mutations (orders, stock decrements, profile edits, addresses, admin CRUD) in `localStorage`.
- **Demo Accounts:**
  - Customer: `clara@shopcentral.example` / `Customer@123`
  - Admin: `admin@shopcentral.example` / `Admin@123`
- **Demo Promo Code:** `WELCOME10` (10% off subtotal at checkout).

### Live Spring Boot Integration (`VITE_USE_MOCK_API=false`)
- `src/services/api/client.ts` configures Axios with `withCredentials: true` (supporting HttpOnly session cookies) and optional `Authorization: Bearer <token>` header from `sessionStorage`.
- When `VITE_USE_MOCK_API=false`, services communicate exclusively with `VITE_API_BASE_URL` and surface normalized API/network errors without silently falling back to mock data.

Expected REST endpoints:
- **Auth:** `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/logout`, `POST /auth/forgot-password`, `POST /auth/reset-password`
- **Catalog:** `GET /products`, `GET /products/{id}`, `GET /categories`
- **Cart:** `GET /cart`, `POST /cart/items`, `PATCH /cart/items/{itemId}`, `DELETE /cart/items/{itemId}`
- **Orders:** `POST /orders`, `GET /orders`, `GET /orders/{id}`
- **Account:** `PUT /account/profile`, `GET /account/addresses`, `POST /account/addresses`, `DELETE /account/addresses/{id}`
- **Admin:** `GET /admin/dashboard`, `GET /admin/products`, `POST /admin/products`, `PUT /admin/products/{id}`, `DELETE /admin/products/{id}`, `GET /admin/orders`, `PATCH /admin/orders/{id}/status`, `GET /admin/inventory`, `PATCH /admin/inventory/{productId}`, `GET /admin/customers`

---

## Folder Structure

```text
frontend/
  public/
    favicon.svg
    images/                 # Curated product & editorial photography
  src/
    app/                    # App root, Query/Motion providers, lazy router
    components/
      account/              # Customer portal shell
      cart/                 # CartDrawer, CartItem, CartSummary
      common/               # Logo, ProtectedRoute, ErrorBoundary, RouteFallback
      layout/               # AnnouncementBar, Header, Footer, MainLayout, AdminLayout
      navigation/           # DesktopNavigation, MobileNavigation, Breadcrumbs
      product/              # ProductCard, ProductGrid, ProductGallery, QuickView, Filters, Sort
      ui/                   # Button, Input, Select, Modal, Drawer, Badge, Toast, etc.
    constants/              # Routes, config, navigation structure
    hooks/                  # TanStack Query hooks & useDebounce
    pages/                  # Storefront, auth, cart, checkout, orders, account, admin, legal
    services/               # Axios client, error normalizer, domain services, mock adapter
    store/                  # Zustand stores (auth, cart, wishlist, ui)
    styles/                 # Design tokens & global styles
    test/                   # Vitest setup & integration/unit tests
    types/                  # Strict TypeScript DTO & domain contracts
    utils/                  # Currency/date formatters, storage helpers, Zod schemas
```

---

## Routes

### Public & Storefront
- `/` — Editorial Homepage
- `/shop` and `/shop/:category` — Filterable & sortable product catalog
- `/categories` — Six curated departments
- `/collections` — Seasonal capsules
- `/product/:id` — Product detail, gallery zoom, specs, related & recently viewed
- `/search` — Debounced search with suggestions
- `/about`, `/legal/privacy`, `/legal/terms`, `/legal/shipping`
- `/cart` — Full shopping bag
- `/wishlist` — Saved items
- `/login`, `/register`, `/forgot-password`, `/reset-password`

### Protected Customer Routes
- `/checkout` — Contact, shipping, delivery, payment selection, summary
- `/order-success`, `/order-failure`
- `/orders`, `/orders/:id`
- `/account`, `/account/profile`, `/account/addresses`

### Protected Admin Routes (`ADMIN` Role)
- `/admin` — Merchant Dashboard
- `/admin/products`, `/admin/products/new`, `/admin/products/:id/edit`
- `/admin/categories`
- `/admin/orders`, `/admin/orders/:id`
- `/admin/inventory`
- `/admin/customers`
- `/admin/settings`
