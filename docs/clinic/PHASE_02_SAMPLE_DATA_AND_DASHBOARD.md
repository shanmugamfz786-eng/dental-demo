# DentFlow Clinic – Phase 2: Sample Data and Dashboard

## Goal
Add a coherent fictional data model and a working dashboard for BrightSmile Dental Care.

## Inspect first
Review Phase 1 implementation and preserve its design system. Identify the existing state/data approach before adding anything.

## Seeded demo data
Create believable fictional records for:
- 6–8 dentists with specialties and availability.
- 20–30 patients with fictional names and contact details.
- 15–20 appointments across today, upcoming and completed dates.
- Treatment categories and sample treatment records.
- 10–15 invoices with paid, partially paid and pending statuses.
- 8–12 dental consumable inventory items with varied stock levels.

Use clearly fictional Indian-style sample data and fictional phone numbers. Do not use real patient records or real contact details.

## Dashboard widgets
- Today's appointments.
- Total demo patients.
- Pending appointments.
- This month's collections.
- Outstanding balance.
- Low-stock items.
- Today's appointment schedule.
- Recent patient activity.
- Appointment status summary.
- Monthly collections chart.

## Behaviour
- Dashboard metrics must be calculated from the seeded data.
- Date filters or a simple period selector should update relevant figures.
- Clicking a dashboard item should navigate to the related page with an appropriate filter where practical.
- Show useful empty states.
- Add a visible “Reset demo data” action in Settings, with confirmation. Reset must restore the original sample data.

## Important
Do not use arbitrary hard-coded KPI values that contradict the records. Keep all demo data in a central typed data layer so later phases can reuse it.

## Verification
Check metric calculations, date handling, navigation and reset behaviour. Run type-check, lint and build.

## Final report
Explain the data model and show the dashboard metrics derived from it. Stop after Phase 2.
