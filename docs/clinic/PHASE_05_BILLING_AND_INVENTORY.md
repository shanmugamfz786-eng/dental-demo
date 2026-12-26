# DentFlow Clinic – Phase 5: Billing, Payments and Inventory

## Goal
Demonstrate how a clinic can organize invoices, payment status and dental consumable stock.

## Billing
- Invoice list with invoice number, patient, date, total, paid amount and balance.
- Search and filters by patient, date and payment status.
- Create invoice linked to a patient and optionally to completed/planned treatment records.
- Line items: description, quantity, unit price and line total.
- Calculate subtotal, configurable demo discount and final total accurately.
- Record demo payments with amount, date, payment method and reference note.
- Support Paid, Partially Paid and Pending status based on amounts.
- Invoice detail view with print-friendly layout.
- Clearly label invoices and payment entries as DEMO; no real payment processing.

## Inventory
- Inventory list with item name, category, SKU, unit, quantity, reorder level and unit cost.
- Search/filter by category and stock status.
- Add/edit item.
- Stock adjustment with reason (received, used, damaged, correction).
- Low-stock alert when quantity is at or below reorder level.
- Stock movement history.
- Prevent negative stock unless an explicitly labelled correction workflow requires it.

## Data consistency
- Dashboard collections and outstanding balance must update from invoices/payments.
- Low-stock dashboard widget must update from inventory.
- Reset demo data restores original records.
- Do not claim GST/tax compliance. If a tax field is shown, label it as configurable demo data and avoid hard-coded legal assumptions.

## Verification
Test invoice totals, partial payments, outstanding balances, stock adjustments, low-stock alerts and reset. Run type-check, lint and build.

## Final report
List calculation rules, invoice/payment limitations and inventory workflows. Stop after Phase 5.
