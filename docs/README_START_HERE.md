# Gen-Z Neural-X – Dental Industry Demo Projects

This package contains two **separate, client-facing working demo projects**:

1. **DentFlow Clinic** – Dental clinic and hospital management demo.
2. **DentFlow Commerce** – Dental products shop, distributor and wholesale demo.

These are sales demos, not production-ready healthcare or commerce systems. Use fictional sample data only. Do not enter real patient information, process real payments, or claim legal/regulatory compliance.

## How to use in Antigravity

1. Create a new project folder for **DentFlow Clinic**.
2. Open that folder in Antigravity.
3. Give Antigravity `clinic/PHASE_01_FOUNDATION.md`.
4. Let it complete the phase, run the checks, and review the result.
5. Continue with the next clinic phase in numerical order.
6. Repeat the same process in a separate folder for **DentFlow Commerce**, using its own phase files.

**Important:** Run only one phase prompt at a time. Do not ask Antigravity to execute every phase together. Each phase must inspect the existing code before changing it, preserve completed work, and report files changed, commands run, test/build results, and known limitations.

## Demo quality target

Build a polished, responsive, interactive working demo with realistic fictional sample data. Main navigation, forms, filters, status changes, calculations, and core workflows must work. Avoid dead buttons and placeholder pages.

The demo should be good enough for a 5–10 minute sales walkthrough. Keep scope focused; do not overbuild production infrastructure.

## Branding

Use **Gen-Z Neural-X** as the software company / developer brand and the product names:
- DentFlow Clinic
- DentFlow Commerce

Use a professional, modern, trustworthy healthcare/technology visual style. Do not invent or recreate the Gen-Z Neural-X logo. If the user supplies the official logo asset, use it. Otherwise use a clean text-based brand mark and configurable theme tokens. Keep the two products visually related but clearly distinct.

## Suggested implementation baseline

- Next.js App Router, TypeScript, Tailwind CSS.
- Use the package manager already present in the repository; if starting fresh, use pnpm.
- Use reusable components and clear feature folders.
- For this demo, local seeded data and browser persistence are acceptable. Do not add external services, paid APIs, real payment gateways, or unnecessary infrastructure.
- If a database is already configured, inspect and reuse it only if it materially helps. Do not introduce a database solely for this demo.
- Provide a README with exact setup/run instructions.

## Definition of done for each demo

- Responsive desktop, tablet and mobile layouts.
- Consistent navigation and visual design.
- Realistic fictional sample data.
- Main workflows work end-to-end.
- Search/filter/sort where specified.
- Forms validate and show success/error feedback.
- Dashboard numbers derive from the demo data, not unrelated hard-coded totals.
- Empty states, loading states where relevant, and confirmation for destructive actions.
- No broken routes, console errors, dead buttons, or obvious layout overflow.
- `typecheck`, lint and production build pass where scripts are available.
- A clearly visible **DEMO DATA** label and a reset-demo-data option.
