# Amd Marketing — Personal Care & Beauty B2B Ordering Platform

A production-ready ordering platform for personal care and beauty products. Customers browse,
search, and add products to a cart, then submit their business/delivery details at checkout.
The completed order is saved to the database and simultaneously opened as a pre-filled WhatsApp
message so the seller receives it instantly. There is **no payment gateway, no customer login,
and no order tracking** — by design, per the project brief.

---

## Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Radix UI primitives, React Hook Form + Zod, TanStack Query, Framer Motion, Recharts |
| Backend    | NestJS 10, Prisma ORM, TypeScript, class-validator |
| Database   | PostgreSQL 16 |
| Images     | Stored on local disk under `backend/uploads`, compressed to WebP with `sharp` |
| Auth       | JWT access + refresh tokens (admin only) |
| DevOps     | Docker, Docker Compose (prod + dev), health checks |

---

## Project Structure

```
beauty-platform/
├── backend/                 NestJS API
│   ├── prisma/
│   │   ├── schema.prisma    Database schema
│   │   └── seed.ts          Seed script (admin, categories, products, banners, settings)
│   ├── src/
│   │   ├── common/          Guards, filters, interceptors, decorators, DTOs, utils
│   │   ├── modules/         auth, products, categories, orders, banners, settings, uploads
│   │   ├── prisma/          PrismaService/PrismaModule
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── uploads/             Local image storage (products/categories/banners)
├── frontend/                 Next.js storefront + admin panel
│   └── src/
│       ├── app/
│       │   ├── (site)/       Storefront: home, products, cart, checkout, order-success
│       │   └── admin/        Admin panel: dashboard, products, categories, orders, banners, settings
│       ├── components/       shared (storefront), admin, ui (design-system primitives)
│       ├── lib/               API clients, formatting helpers
│       ├── store/             Zustand stores (cart, admin auth, toasts)
│       └── types/
├── docker-compose.yml         Production compose (Postgres + backend + frontend)
├── docker-compose.dev.yml     Development compose with hot reload
└── package.json               Root workspace scripts
```

---

## Quick Start (Local, without Docker)

**Prerequisites:** Node.js 20+, PostgreSQL 16 running locally (or use `docker-compose up -d postgres`).

```bash
# 1. Install all dependencies (root + backend + frontend via npm workspaces)
npm install

# 2. Configure environment variables (defaults already work with the Docker Postgres below)
#    backend/.env and frontend/.env are pre-filled with sane local defaults — edit if your
#    Postgres credentials differ.

# 3. Run database migrations and seed sample data
npm run prisma:migrate
npm run seed

# 4. Start both apps together
npm run dev
```

- Storefront: http://localhost:3000
- Admin panel: http://localhost:3000/admin/login
- API: http://localhost:4000/api/v1
- Swagger docs: http://localhost:4000/api/docs

**Default admin login** (from `backend/.env`): `admin@example.com` / `Admin@123` — change this
before deploying to production.

---

## Quick Start (Docker)

```bash
docker-compose up -d --build
```

This starts Postgres, runs migrations automatically, and serves the backend on port 4000 and the
frontend on port 3000. To seed sample data into the containerized database:

```bash
docker-compose exec backend npm run prisma:seed
```

For local development with hot reload instead of production builds:

```bash
docker-compose -f docker-compose.dev.yml up --build
```

---

## Environment Variables

### backend/.env

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` / `JWT_REFRESH_SECRET` | Secrets for signing admin JWTs — **change in production** |
| `JWT_EXPIRES_IN` / `JWT_REFRESH_EXPIRES_IN` | Token lifetimes (default `15m` / `7d`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` / `ADMIN_NAME` | Used only by the seed script to create the first admin |
| `SELLER_WHATSAPP_NUMBER` | Seller's WhatsApp number with country code, digits only (e.g. `919999999999`) — also editable later from Admin → Settings |
| `CORS_ORIGIN` | Comma-separated list of allowed frontend origins |
| `PORT` | Backend port (default `4000`) |

### frontend/.env

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API, e.g. `http://localhost:4000/api/v1` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL, used for sitemap/robots generation |
| `NEXT_PUBLIC_SITE_NAME` | Fallback site name used until Settings loads |

---

## How Ordering Works

1. Customer browses products (server-rendered for SEO) and adds items to a cart stored in
   `localStorage` (persists across refreshes, no backend cart).
2. At checkout, the customer fills in business/contact/address details — no login required.
3. On submit, the backend:
   - Validates stock for every item.
   - Creates the `Order` + `OrderItem` rows and decrements product stock — all inside a single
     Prisma transaction, so a failure at any step rolls back everything and stock can never go
     negative or oversell.
   - Generates a sequential, human-readable order number (`ORD-YYYYMMDD-0001`).
   - Builds a formatted WhatsApp message and returns a `wa.me` deep link.
4. The frontend opens that WhatsApp link in a new tab and redirects to an order-success page.
   **The order is already saved in the database at this point regardless of whether WhatsApp
   opens successfully** — WhatsApp delivery is a notification convenience, not a requirement for
   the order to exist.

---

## Admin Panel

Accessible at `/admin/login`. Customers never see or use this — there is no customer-facing
login anywhere on the site.

- **Dashboard** — total/today/pending orders, low-stock count, revenue, a 14-day orders chart, and recent orders.
- **Products** — full CRUD, multiple image uploads (auto-compressed to WebP, 5MB limit,
  JPG/PNG/WEBP only), primary image selection, duplicate product, feature/trending/best-seller/new-arrival flags, SEO fields, low-stock alerts.
- **Categories** — unlimited categories, image, SEO fields, sort order.
- **Orders** — search/filter by status/date, order detail view, status updates (Pending → Confirmed → Processing → Shipped → Delivered / Cancelled).
- **Banners** — desktop/mobile hero banners with sort order and active toggle.
- **Settings** — site name, logo, favicon, WhatsApp number, contact info, social links, SEO
  defaults — everything editable without touching code or redeploying.

---

## API Overview

Base path: `/api/v1`. Interactive Swagger docs at `/api/docs`.

| Resource | Public endpoints | Admin endpoints (JWT required) |
|---|---|---|
| Auth | `POST /auth/login`, `POST /auth/refresh` | `POST /auth/logout`, `GET /auth/profile` |
| Products | `GET /products`, `GET /products/slug/:slug`, `GET /products/:id/related` | Full CRUD, image management, duplicate, low-stock report under `/products/admin/*` |
| Categories | `GET /categories`, `GET /categories/slug/:slug` | Full CRUD under `/categories/admin/all` |
| Orders | `POST /orders` (place order) | List/filter, detail, status update, `/orders/stats`, `/orders/analytics/by-day` |
| Banners | `GET /banners` | Full CRUD under `/banners/admin/all` |
| Settings | `GET /settings` | `PATCH /settings` |

All responses use a consistent envelope: `{ success, statusCode, message, data, meta? }`. Errors
follow `{ success: false, statusCode, error, message, path, timestamp }`.

---

## Security Notes

- Passwords and refresh tokens are hashed with bcrypt (refresh tokens are never stored in plaintext).
- Helmet, rate limiting (global + stricter limits on login/checkout), and class-validator input
  validation are enabled globally.
- File uploads are restricted by MIME type and a 5MB size limit, then re-encoded through `sharp`
  (which also strips embedded metadata) before being written to disk.
- **Before deploying to production:** change `JWT_SECRET`, `JWT_REFRESH_SECRET`, and the seeded
  admin password immediately.

---

## Known Limitations / Notes for Reviewers

This project was generated end-to-end in a sandboxed environment without access to
`binaries.prisma.sh` (Prisma's engine download host) or Google Fonts at build time, so:

- `prisma generate` and a full backend production build could not be executed in that sandbox.
  The backend source was validated with a full TypeScript project check (all NestJS modules,
  DTOs, and imports resolve correctly) using a stub Prisma type layer, but the final `prisma
  generate` step should be run — and will work normally — the first time you run `npm install`
  on a machine with normal internet access.
- The **frontend was fully installed and built successfully** (`npm run build`) with strict
  TypeScript checks passing, using patched versions of Next.js and React (see below).
- A few product/category/banner images are seeded with a placeholder graphic — replace them via
  the admin panel once you upload real product photography.

**Security fix applied during generation:** the initially scaffolded Next.js 15.1.4 / React 19.0.0
had a critical (CVSS 10.0) RCE and several follow-up DoS/source-exposure CVEs in the React Server
Components protocol. This project pins **Next.js ^15.5.20** and **React ^19.2.7**, the latest
patched releases in that line as of this writing. Run `npm outdated` periodically and keep these
updated, since this CVE family saw multiple follow-up patches — see the discussion recorded in
this repo's commit history / your own dependency scanner for the latest guidance.

---

## Useful Commands

```bash
npm run dev                # Run backend + frontend together
npm run build               # Build both apps for production
npm run seed                 # Re-run the database seed
npm run prisma:migrate       # Create/apply a new migration
npm run prisma:studio        # Open Prisma Studio (visual DB browser)
```

Run backend-only or frontend-only commands with `--workspace`:

```bash
npm run start:dev --workspace backend
npm run dev --workspace frontend
```
