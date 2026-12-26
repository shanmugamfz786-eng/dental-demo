# DentFlow Clinic — Gen-Z Neural-X Demo

A client-facing dental clinic and hospital management working demo built for **BrightSmile Dental Care** (fictional) by **Gen-Z Neural-X**.

> **Important:** This is a sales walkthrough demo using fictional sample data only. Do not enter real patient information, process real payments, or claim clinical/regulatory compliance.

## Tech Stack
- **Next.js 16** (App Router, Turbopack)
- **React 19** & **TypeScript** (`strict: true`)
- **Tailwind CSS 4**
- **Lucide React** icons
- **Browser `localStorage` persistence** (`dentflow_clinic_demo_v1`)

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
- `/` — Dashboard with period filter (`Today`, `This Week`, `This Month`, `All Demo Data`), derived KPIs, today's schedule, monthly collections chart, and 5–10 minute walkthrough guide.
- `/appointments` — Appointment list & schedule view, search/filters, booking with same-doctor slot conflict prevention, status transitions (`Scheduled`, `Confirmed`, `Checked In`, `Completed`, `Cancelled`, `No-show`), reschedule, and cancel.
- `/patients` — Fictional patient directory, add/edit forms, visit & appointment timeline, treatment summary, and billing summary.
- `/treatments` — Interactive adult permanent **FDI Odontogram** (UI demonstration only, not a diagnostic tool), tooth-level treatment records, and mobile list fallback.
- `/billing` — Create demo invoices with line items and configurable discount, print-friendly invoice view, and record demo payments (`Paid`, `Partially Paid`, `Pending`).
- `/inventory` — Dental consumable stock levels, low-stock alerts, negative-stock-safe adjustments, and stock movement log.
- `/reports` — Date-filtered operational summaries and CSV exports for Appointments and Invoices.
- `/settings` — Fictional clinic profile, working hours, clinician roster, and **Reset Demo Data** with confirmation.

## Resetting Demo Data
Go to **Settings** (`/settings`) → **Reset Demo Data** → **Confirm Reset** to restore all seeded fictional records before a client walkthrough.

## Known Limitations
- Pure frontend demo with browser `localStorage` persistence; no backend database, multi-user sync, or authentication.
- Exact date + time slot conflict check per dentist rather than overlapping variable-duration intervals.
- Odontogram is a UI demonstration only and does not provide clinical diagnosis or decision support.
