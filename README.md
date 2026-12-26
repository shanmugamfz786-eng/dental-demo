# Gen-Z Neural-X — Dental Industry Demo Suite

This repository contains two separate Next.js 16 (App Router) sales-demo applications:

1. **`dentflow-clinic/`** — **DentFlow Clinic** (Dental clinic & hospital management demo for BrightSmile Dental Care)
2. **`dentflow-commerce/`** — **DentFlow Commerce** (B2B dental products shop & wholesale demo for DentalPro Supplies)

## Deploying on Vercel (Monorepo Setup)

Deploy each app as a separate Vercel project pointing to this repository:

### Project 1: DentFlow Clinic
- **Root Directory**: `dentflow-clinic`
- **Framework Preset**: `Next.js`
- **Install Command**: `pnpm install`
- **Build Command**: `pnpm run build`
- **Optional Environment Variables**:
  - `ADMIN_DEMO_EMAIL` (default: `admin@brightsmile.demo`)
  - `ADMIN_DEMO_PASSWORD` (default: `DemoAdmin@2026`)
  - `ADMIN_DEMO_SECRET` (random string for HMAC session signing)

### Project 2: DentFlow Commerce
- **Root Directory**: `dentflow-commerce`
- **Framework Preset**: `Next.js`
- **Install Command**: `pnpm install`
- **Build Command**: `pnpm run build`
- **Optional Environment Variables**:
  - `ADMIN_DEMO_EMAIL` (default: `admin@dentalpro.demo`)
  - `ADMIN_DEMO_PASSWORD` (default: `DemoAdmin@2026`)
  - `ADMIN_DEMO_SECRET` (random string for HMAC session signing)
