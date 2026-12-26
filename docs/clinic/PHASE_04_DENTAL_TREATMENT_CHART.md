# DentFlow Clinic – Phase 4: Treatment Records and Dental Chart (Odontogram Demo)

## Goal
Add a dental-specific treatment record experience that makes the demo more relevant than a generic clinic management dashboard.

## Patient treatment area
Inside each patient detail view, add:
- Treatment history timeline.
- Add treatment record form.
- Treatment name/category, tooth number(s), date, dentist, clinical notes, status and estimated/actual charge.
- Status options such as Planned, In Progress and Completed.
- Link each record to the patient and, where relevant, an appointment.

## Interactive odontogram
- Create a clear, responsive tooth chart using a standard adult permanent-tooth numbering convention (FDI numbering).
- Each tooth must be selectable.
- Selecting a tooth opens a panel to view/add demo findings or treatment notes for that tooth.
- Visually distinguish teeth with planned, in-progress and completed demo treatments.
- Include a legend and a reset/clear selection action.
- Make the chart usable on tablet and desktop; provide a list-based alternative on narrow mobile screens.

## Safety and clinical boundary
This is a UI demonstration only, not a diagnostic tool. Do not generate diagnoses, treatment recommendations, prescriptions or clinical decision support. Dentist-entered demo notes are illustrative. Clearly label sample clinical content as fictional.

## Data consistency
- Treatment records must appear in the patient's history.
- Completed treatments should be reflected in the patient's treatment summary.
- Do not silently overwrite existing treatment records.
- Persist changes locally and support demo reset.

## Verification
Test selecting teeth, adding/editing treatment records and seeing them in the correct patient timeline. Check keyboard accessibility and mobile layout. Run type-check, lint and build.

## Final report
Describe the odontogram interaction, tooth numbering convention and clinical limitations. Stop after Phase 4.
