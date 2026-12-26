# DentFlow Clinic – Phase 1: Foundation, Design System and Navigation

## Goal
Create the foundation for a polished dental clinic/hospital management working demo for Gen-Z Neural-X. This phase is only the app shell and design system. Do not build all business modules yet.

## Before coding
- Inspect the current repository, framework, package manager, scripts and existing components.
- If this is an empty folder, create a Next.js App Router + TypeScript + Tailwind project using pnpm.
- Do not overwrite existing working code without explaining why.
- Summarize the implementation plan before making changes.

## Product context
DentFlow Clinic helps a dental clinic organize appointments, patient records, treatment history, billing, stock and reports. The demo should show how digital workflows can reduce manual coordination and improve visibility. Do not claim every clinic has these problems or guarantee business results.

## Required design
- Premium, clean, professional healthcare SaaS dashboard.
- Calm light background, restrained teal/blue accent palette, readable dark text, subtle borders and shadows.
- Strong typography, generous spacing, consistent radii and clear hierarchy.
- Responsive sidebar on desktop; compact drawer/navigation on mobile.
- Brand text: **DentFlow Clinic** with a small “by Gen-Z Neural-X” attribution.
- Add a visible **DEMO DATA** indicator.
- Do not invent the official company logo. Support an optional logo asset if supplied later.

## Main application shell
Create these routes/pages:
- `/` – dashboard
- `/appointments`
- `/patients`
- `/treatments`
- `/billing`
- `/inventory`
- `/reports`
- `/settings`

Create:
- Sidebar navigation with active state.
- Top bar with page title, search affordance, notifications icon and demo user profile.
- Reusable page header, cards, tables, badges, dialogs/drawers, form controls, empty states and toast feedback.
- Mobile responsive navigation.
- A demo data reset action in Settings (it may be wired in a later phase, but do not show a fake working control).

## Sample business identity
Use a fictional clinic: **BrightSmile Dental Care**. Use fictional doctors and patients only. Avoid real personal information.

## Functional expectations
- All navigation links must work.
- Each route must render a purposeful page shell, not a blank page.
- Use shared layout/components rather than duplicated markup.
- No dead buttons. If an action is not implemented in this phase, do not present it as an active control.
- Add sensible not-found handling.

## Technical expectations
- TypeScript strict mode where practical.
- Accessible labels, keyboard focus states and semantic HTML.
- Keep components small and maintainable.
- No real authentication or external API integration in this demo phase.

## Verification
Run available type-check, lint and build commands. Fix issues introduced by this phase.

## Final report
List routes, components, files changed, commands/results, and anything intentionally deferred. Stop after Phase 1; do not start Phase 2.
