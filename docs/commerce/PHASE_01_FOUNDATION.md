# DentFlow Commerce – Phase 1: Foundation, Design System and Navigation

## Goal
Create the foundation for a polished dental products shop/distributor/wholesale working demo for Gen-Z Neural-X.

## Before coding
- Inspect repository, framework, package manager, scripts and existing components.
- If empty, create Next.js App Router + TypeScript + Tailwind using pnpm.
- Preserve existing working code; do not overwrite without explanation.
- Summarize the plan before implementation.

## Product context
DentFlow Commerce helps dental product businesses present a catalogue, manage dealer orders, bulk quantities, stock, invoices and payment status. The demo illustrates ways to organize manual workflows. Do not claim every shop has these problems.

## Design
- Professional B2B commerce SaaS style.
- Clean light UI, readable typography, restrained blue/teal accent palette, clear status colours.
- Responsive dashboard shell with desktop sidebar and mobile navigation.
- Brand: **DentFlow Commerce** with “by Gen-Z Neural-X”.
- Visible **DEMO DATA** indicator.
- Do not invent the official company logo. Use supplied asset only if available; otherwise text brand mark.

## Routes
- `/` – dashboard
- `/catalogue`
- `/products`
- `/orders`
- `/dealers`
- `/inventory`
- `/quotations`
- `/invoices`
- `/reports`
- `/settings`

## Shared components
Sidebar, topbar, page header, metric cards, tables, search/filter controls, forms, dialogs, status badges, toast feedback, empty states and responsive layouts.

## Sample business
Use fictional business **DentalPro Supplies**. Use fictional products, dealers and orders only.

## Functional expectations
- All navigation links work.
- Each route has a meaningful page shell.
- No dead buttons or fake controls.
- Reuse components and typed models.
- Add sensible not-found handling.
- No real authentication, payment gateway or external service integration in this phase.

## Verification
Run available type-check, lint and build. Fix issues introduced.

## Final report
List routes, components, files changed, commands/results and deferred items. Stop after Phase 1.
