# DentFlow Clinic – Phase 3: Appointment and Patient Management

## Goal
Implement the clinic's two most important daily workflows: managing appointments and finding patient information.

## Appointments page
- Table/list with patient, doctor, date/time, appointment type and status.
- Search by patient name or phone.
- Filters for date, doctor and status.
- Create appointment form with patient, doctor, date, time, reason and notes.
- Validate required fields and prevent obvious same-doctor time conflicts.
- Status actions: Scheduled, Confirmed, Checked In, Completed, Cancelled, No-show.
- Reschedule and cancel actions with confirmation.
- Appointment detail view.
- Calendar-style day/week view if it can be implemented reliably without adding a large dependency.

## Patients page
- Patient list with search and useful filters.
- Add/edit patient form: fictional name, phone, email (optional), date of birth (optional), gender (optional), address (optional), notes.
- Patient detail page/drawer with profile, appointment history, treatment history summary and invoices summary.
- Show a clear timeline of visits and appointment statuses.
- Validate inputs and provide success/error feedback.

## Workflow
Create a patient → book an appointment → confirm it → mark checked-in → complete it → see the appointment in that patient's history.

## Data rules
- Use fictional demo data only.
- Keep state consistent across dashboard, appointments and patients.
- Persist demo changes locally so a page refresh does not erase them.
- Reset demo data must restore original seed records.
- Do not expose sensitive patient data in URLs or logs.

## UX
Use clear status badges, readable dates, helpful empty states and responsive tables/cards. On mobile, avoid forcing users to scroll across very wide tables.

## Verification
Test create/edit/search/filter/status-change/reschedule/cancel flows and the patient history update. Run type-check, lint and build.

## Final report
List working appointment and patient workflows and any limitations. Stop after Phase 3.
