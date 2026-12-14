# ATELIER — Full-Stack E-Commerce Platform

ATELIER is a full-stack e-commerce web application for product browsing, shopping cart management, customer accounts, order processing, and store administration. It features a dual-theme **FROST (Light)** and **POLAR (Dark)** liquid-glass UI backed by a REST API and relational SQLite database.

## Key Features

- **Product Catalog & Browsing**: Top category icon bar (`All Objects`, `Audio & Tech`, `Workspace`, `Kitchen & Brew`, `Everyday Carry`), live search (name, SKU, category, description), price range presets, featured & in-stock filters, sorting, pagination, and product detail views with specifications.
- **Shopping Cart**: Persistent database-backed cart supporting guest sessions (`X-Cart-Session`) and authenticated accounts, stock validation, free-shipping progress bar (\$150+ threshold), 8% tax calculation, and automatic guest-to-user cart merge upon sign-in or registration.
- **User Accounts & Order Management**: Salted `scrypt` password hashing, HMAC-SHA256 JWT authentication, saved shipping profiles, atomic transactional checkout (inventory deduction + order creation + bag clearing), itemized order history, and customer cancellation of `pending` orders (restoring stock).
- **Admin Studio & Multi-Currency**: Role-protected (`admin`) CRUD for products and inline stock control, customer order fulfillment status transitions (`pending` → `processing` → `shipped` → `delivered` / `cancelled`), and live store currency switching (`USD`, `EUR`, `GBP`, `INR`, `JPY`, `CAD`, `AUD`) persisted in SQLite.
- **Dual-Theme Liquid Glass UI (`FROST` & `POLAR`)**: Mechanical header toggle switching between translucent frosted-glass cards over parallax Light/Dark 3D backgrounds with button sheen, hover elevation, and add-to-bag micro-animations.

## Tech Stack

- **Frontend**: React 19, React Router DOM 7, Vite 6, Tailwind CSS 3.4 (`@tailwindcss/forms`), Material Symbols Outlined
- **Backend**: Node.js 24, Express 5, `node:sqlite` (`DatabaseSync`), `node:crypto` (`scrypt` + HMAC-SHA256 JWT)
- **Testing**: `node:test` end-to-end API workflow suite

## Quick Start

```bash
# 1. Install dependencies
npm --prefix server install
npm --prefix client install

# 2. Run development servers (API on :4000, Vite client on :5173)
npm run dev
```

Or build and serve the production bundle from Express:

```bash
npm run build
npm start
```

## Automated End-to-End Tests

```bash
npm test
```

## Demo Accounts

- **Admin**: `admin@atelier.store` / `Admin123!`
- **Customer**: `alex@atelier.store` / `Customer123!`
