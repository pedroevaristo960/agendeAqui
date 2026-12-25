<div align="center">
  <h1>GoCart — Multi-Vendor E-Commerce & Complete REST API</h1>
  <p>
    Full-stack multi-vendor e-commerce platform built with <strong>Next.js 15 App Router</strong>, <strong>Prisma ORM (PostgreSQL)</strong>, <strong>Tailwind CSS</strong>, and <strong>Redux Toolkit</strong>.
  </p>
</div>

---

## Features

- **Authentication & RBAC:** JWT session via `httpOnly` cookie (`gocart_token`) or `Authorization: Bearer <token>` header, supporting `USER`, approved `Seller` stores, and `ADMIN`.
- **Multi-Vendor Stores:** Store application workflow (`/create-store`), admin approval/rejection, active/inactive toggle, and public store storefronts (`/shop/[username]`).
- **Products & File Uploads:** Full CRUD for products with search, category, price range, sorting, pagination, stock toggling, and local image uploads (`/api/upload` -> `public/uploads/`).
- **Cart, Addresses & Coupons:** Persisted user cart synced with PostgreSQL, shipping address management, and coupon validation (`forNewUser`, `forMember`, expiry).
- **Multi-Vendor Orders & Ratings:** Transactional checkout that splits orders per store, applies coupons, clears cart, supports status updates (`ORDER_PLACED` -> `PROCESSING` -> `SHIPPED` -> `DELIVERED`), and verified buyer ratings.
- **OpenAPI Spec:** Machine-readable OpenAPI 3.0 specification at `GET /api/docs`.

---

## Getting Started

### 1. Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

### 2. Start PostgreSQL

Using the included `docker-compose.yml`:

```bash
docker compose up -d
```

### 3. Install Dependencies, Push Schema & Seed Demo Data

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Demo Accounts (from `npm run db:seed`)

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@gocart.com` | `admin123` |
| **Seller** (`happyshop`) | `seller@gocart.com` | `seller123` |
| **Customer** | `buyer@gocart.com` | `user123` |

---

## REST API Reference

Base URL: `/api` (OpenAPI JSON at `GET /api/docs`)

### System & Auth
- `GET /api/health` — Health & database connectivity check
- `POST /api/auth/register` — Register user (`{ name, email, password }`)
- `POST /api/auth/login` — Login (`{ email, password }`) -> sets cookie & returns `{ user, token }`
- `POST /api/auth/logout` — Logout
- `GET /api/auth/me` — Current authenticated user

### Upload
- `POST /api/upload` — Upload image(s) via `multipart/form-data` (`file` or `files`, optional `folder`)

### Products
- `GET /api/products` — List products (`search`, `category`, `storeId`, `inStock`, `minPrice`, `maxPrice`, `sort`, `page`, `limit`)
- `POST /api/products` — Create product *(Approved Seller)*
- `GET /api/products/:productId` — Product details with store & ratings
- `PATCH /api/products/:productId` — Update product / toggle `inStock` *(Seller)*
- `DELETE /api/products/:productId` — Delete product *(Seller)*

### Stores & Seller Dashboard
- `GET /api/stores` — List active approved stores
- `POST /api/stores` — Submit store application *(Authenticated User)*
- `GET /api/stores/me` — Current user's store application status *(Authenticated User)*
- `GET /api/stores/:username` — Public store profile & products
- `GET /api/stores/dashboard` — Seller metrics, products & reviews *(Seller)*
- `GET /api/stores/orders` — Seller's store orders *(Seller)*
- `PATCH /api/stores/orders/:orderId` — Update order status *(Seller)*

### Cart, Addresses, Coupons, Orders & Ratings
- `GET /api/cart` & `PUT /api/cart` — Get / sync user cart (`{ cartItems }`)
- `GET /api/addresses` & `POST /api/addresses` — List / create shipping address
- `DELETE /api/addresses/:addressId` — Delete address
- `GET /api/coupons` — List active public coupons
- `POST /api/coupons/validate` — Validate coupon code (`{ code }`)
- `GET /api/orders` & `POST /api/orders` — List buyer orders / place order
- `GET /api/orders/:orderId` — Order details
- `GET /api/ratings` & `POST /api/ratings` — List ratings / rate delivered product

### Admin
- `GET /api/admin/dashboard` — Platform metrics & orders *(Admin)*
- `GET /api/admin/stores` — List all stores (filter by `?status=pending|approved|rejected`) *(Admin)*
- `PATCH /api/admin/stores/:storeId` — Approve, reject, or toggle `isActive` *(Admin)*
- `GET /api/admin/coupons` & `POST /api/admin/coupons` — List / create coupons *(Admin)*
- `DELETE /api/admin/coupons/:code` — Delete coupon *(Admin)*
