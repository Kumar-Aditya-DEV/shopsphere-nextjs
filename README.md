# ShopSphere — Full-Stack Next.js E-Commerce Platform

ShopSphere is a full-stack e-commerce web application built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB with Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**. It provides a complete public storefront, authenticated customer account & checkout workflows, and a visually distinct Admin Console for inventory, order fulfillment, and ledger-based revenue analytics.

---

## Features

### Storefront (Customer Side)
- **Catalog & Discovery**: Home page with hero, featured picks, category directory, and new arrivals; `/products` with server-side pagination, full-text/keyword search, sorting (`newest`, `price_asc`, `price_desc`, `rating`), and sidebar filters (category, subcategory, brand, price range).
- **Nested Category Browsing**: Dynamic category and subcategory routes at `/categories` and `/categories/[...slug]` (e.g. `/categories/electronics/mobile`).
- **Product Details**: Image showcase, variant selector, stock status, quantity selector, Add to Cart, Wishlist toggle, verified customer reviews, and related products streamed with React `<Suspense>`.
- **Cart & Wishlist**: Guest cart & wishlist persisted in `localStorage` via Zustand; automatic database merge & synchronization on login (`PUT /api/cart`), with DB as source of truth for authenticated users.
- **Checkout (Cash on Delivery)**: Protected checkout form built with React Hook Form + Zod; server-side price calculation, atomic stock decrement, order creation (`PENDING`), cart clearing, and order success confirmation.
- **Order Tracking & Self-Service**: Order timeline from `statusHistory`, filterable order list (`/orders`), self-service **Cancel Order** (`PENDING` / `CONFIRMED`) and **Request Return** (`DELIVERED` within 7 days), both requiring confirmation and a reason.
- **Verified Buyer Reviews**: Only customers with a `DELIVERED` order containing the product can submit, edit, or delete a review, automatically recalculating the product's average `rating` and `numReviews`.

### Admin Panel (`/admin`)
- **Operations Dashboard**: MongoDB aggregation-powered KPIs for order counts (`Total`, `Pending`, `In Progress`, `Delivered`, `Cancelled/Rejected`, `Return Requests`), ledger revenue (`Today`, `Yesterday`, `This Week`, `Last Week`, `This Month`, `All-Time`), a 7-day net revenue bar chart, recent orders table, and low-stock product alerts (`stock <= 5`).
- **Order Management (`/admin/orders`)**: Defaults to the **Pending** queue with status tabs, search by order number or customer email, pagination, and a strict workflow transition console showing only allowed next states.
- **Product CRUD (`/admin/products`)**: Search/filter/paginate all products, React Hook Form + Zod product creation (`/admin/products/new`) and editing (`/admin/products/[id]/edit`), soft delete (`isActive: false`) when referenced by existing orders, and on-demand storefront cache revalidation (`revalidateTag` & `revalidatePath`).
- **Users & Reviews (`/admin/users`, `/admin/reviews`)**: Customer directory with order counts and verified review moderation with rating recalculation.

---

## Tech Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Database | MongoDB & Mongoose |
| Authentication | Auth.js (`next-auth` v5) — Credentials (bcrypt) + Google OAuth |
| Client State | Zustand (`persist` middleware for `localStorage`) |
| Forms & Validation | React Hook Form, `@hookform/resolvers/zod`, Zod |
| Backend | Server Actions & App Router Route Handlers + shared Service Layer |

---

## Setup Instructions

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   Required variables (see `.env.example`):
   - `MONGODB_URI` — MongoDB connection string (local or MongoDB Atlas)
   - `AUTH_SECRET` — Random secret string for Auth.js JWT signing
   - `AUTH_URL` — Application base URL (e.g. `http://localhost:3000`)
   - `AUTH_GOOGLE_ID` & `AUTH_GOOGLE_SECRET` — Optional Google OAuth credentials

3. **Seed the database**:
   ```bash
   npm run seed
   ```
   This seeds 17 products from `data/product.json`, sample orders/reviews/revenue entries, and the test user accounts.

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Production build check**:
   ```bash
   npm run build
   npm start
   ```

---

## Test Accounts (Seeded)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@shopsphere.com` | `Admin@1234` |
| **Customer** | `customer@shopsphere.com` | `Customer@1234` |

> **Security Note**: There is no public UI to promote a user to `ADMIN`. Admin accounts are provisioned exclusively via `scripts/seed.ts` or direct database administration.

---

## Order Status Transition Table

The state machine is defined once in `src/lib/order-status.ts` and enforced on both the server and UI:

| From Status | Allowed To Status | Allowed Role(s) | Reason Required | Side Effects |
| --- | --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | `ADMIN` | No | Appends `statusHistory` |
| `PENDING` | `REJECTED` | `ADMIN` | Yes | Restores product stock |
| `PENDING` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores product stock |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | No | Appends `statusHistory` |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Yes | Restores product stock |
| `CONFIRMED` | `CANCELLED` | `USER`, `ADMIN` | Yes | Restores product stock |
| `SHIPPED` | `DELIVERED` | `ADMIN` | No | Sets `deliveredAt`, creates `SALE` `RevenueEntry` (`+order.total`) |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` (within 7 days of `deliveredAt`) | Yes | Appends `statusHistory` |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | Yes | Restores product stock, creates `REFUND` `RevenueEntry` (`-order.total`) |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Yes | Appends `statusHistory` |

Terminal statuses (no further transitions): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

Because every order uses **Cash on Delivery (COD)**, revenue is tracked in a dedicated `RevenueEntry` ledger rather than inferred from mutable order statuses:
- When an order transitions to `DELIVERED`, a `SALE` entry is recorded with `+order.total`.
- When an order transitions to `RETURNED`, a `REFUND` entry is recorded with `-order.total`.
- `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders do **not** generate revenue entries.
- Dashboard ranges (`src/lib/date-ranges.ts`) aggregate `RevenueEntry.amount` by `createdAt`:
  - **Today**: `00:00:00` local server time today → now
  - **Yesterday**: `00:00:00` yesterday → `00:00:00` today
  - **This Week**: Monday `00:00:00` of current week → now
  - **Last Week**: Previous Monday `00:00:00` → current Monday `00:00:00`

---

## State Management Architecture

- **Why Zustand for Cart & Wishlist**: Cart and wishlist items need instant, synchronous client-side updates across the navbar badge, product cards, product detail actions, and `/cart` page, plus seamless `localStorage` persistence (`zustand/middleware` `persist`) for unauthenticated guests.
- **Why Local UI State Stays Local**: Form inputs, filter drawers, confirmation modals, selected product variants, and pending button states stay in component-local React state (`useState`, `useActionState`, `useForm`) so transient UI state does not pollute global stores or persist across unrelated routes.
- **Why No Global Store Provider Is Needed**: Zustand stores live outside the React component tree as module-scoped hooks (`useCartStore`, `useWishlistStore`), eliminating Context Provider boilerplate and preventing unnecessary tree-wide re-renders. Hydration mismatches are avoided via `useHydrated` and `hasHydrated` checks before rendering persisted counts.
- **Why Backend Product Data Is Not the Source of Truth in the Store**: Product catalogs, inventory stock, and authoritative prices belong in MongoDB and are queried directly by Server Components and Route Handlers. At checkout, `placeOrderFromUserCart` reads the user's database cart and recalculates prices, shipping fees, and stock directly from MongoDB rather than trusting client-side store values.
- **How Cart Sync Works on Login**: Guest cart items live only in `localStorage`. Upon authentication (Credentials or Google OAuth), `LoginFormClient` and `AppProviders` (`CartAndWishlistSyncEffect`) push the guest items to `PUT /api/cart` with `mode: "merge"`. The server merges matching `productId + variant` quantities (capped at live stock), drops inactive/unavailable items, persists the result to MongoDB `Cart`, and returns the authoritative cart to replace the Zustand store. Every subsequent mutation while logged in writes through to `/api/cart`, and logging out clears the local store while leaving the user's DB cart intact for their next login.
