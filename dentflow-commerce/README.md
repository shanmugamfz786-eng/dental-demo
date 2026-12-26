# DentFlow Commerce — Gen-Z Neural-X Demo

A client-facing B2B dental products shop, distributor, and wholesale working demo built for **DentalPro Supplies** (fictional) by **Gen-Z Neural-X**.

> **Important:** This is a sales walkthrough demo using fictional sample data only. Do not enter real customer/dealer details, process real payments, or claim tax/GST compliance.

## Tech Stack
- **Next.js 16** (App Router, Turbopack)
- **React 19** & **TypeScript** (`strict: true`)
- **Tailwind CSS 4**
- **Lucide React** icons
- **Browser `localStorage` persistence** (`dentflow_commerce_demo_v1`)

## Setup & Run
```bash
pnpm install
pnpm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Verification Scripts
```bash
pnpm run typecheck
pnpm run lint
pnpm run build
```

## Features & Routes
- `/` — Dashboard with period filter (`Today`, `This Week`, `This Month`, `All Demo Data`), derived KPIs, recent orders, monthly sales chart, top-selling products, and 5–10 minute walkthrough guide.
- `/catalogue` — Product discovery with category pills, search, availability filters, sorting, **Dealer Context** selector for tier pricing (`Standard`, `Silver`, `Gold`), and **Add to Bulk Cart**.
- `/products` — Admin SKU management (add/edit products, prices, MOQ, stock thresholds).
- `/dealers` — Fictional dealer directory with tier/status filters, add/edit forms, outstanding balance, order/quotation history, and one-click catalogue context.
- `/orders` — Bulk Cart checkout (MOQ & stock validation, illustrative 12% demo tax), order fulfillment pipeline (`Placed → Processing → Dispatched → Delivered`), cancellation with stock restoration, internal admin notes, and one-click **Reorder to Cart**.
- `/inventory` — Single-warehouse stock list, low-stock alerts, negative-stock-safe adjustments, and stock movement audit log.
- `/quotations` — Create wholesale quotation requests, manage statuses (`Draft`, `Sent`, `Accepted`, `Rejected`, `Expired`), and convert `Accepted` quotes to orders.
- `/invoices` — Generate demo invoices from orders with configurable illustrative tax/discount, print-friendly view, record demo payments, and view outstanding balances by dealer.
- `/reports` — Date-filtered summaries and CSV exports for Orders and Inventory.
- `/settings` — Fictional business profile, illustrative pricing configuration, and **Reset Demo Data** with confirmation.

## Stock & Business Rules
- **Single Stock Rule**: Stock is deducted immediately when an order is placed (`Placed` or converted from an `Accepted` quotation), and restored if a non-delivered order is `Cancelled`.
- **Illustrative Pricing & Tax**: All prices, dealer tier discounts, and tax percentages are configurable demo values only.

## Resetting Demo Data
Go to **Settings** (`/settings`) → **Reset Demo Data** → **Confirm Reset** to restore all seeded fictional records before a client walkthrough.

## Known Limitations
- Pure frontend demo with browser `localStorage` persistence; no backend database, real payment gateway, or authentication.
- Single-warehouse inventory model.
