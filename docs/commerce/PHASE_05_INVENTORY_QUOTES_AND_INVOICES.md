# DentFlow Commerce – Phase 5: Inventory, Quotations and Invoices

## Goal
Add the operational features that make the B2B demo useful to a distributor or wholesale shop.

## Inventory
- Inventory list with product, SKU, category, available quantity, reorder level and stock status.
- Search/filter by category and low-stock status.
- Stock adjustment with reason: received, sold, damaged, correction.
- Stock movement history.
- Low-stock alerts.
- Optional warehouse selector with two fictional warehouses only if it can be implemented cleanly; otherwise keep one warehouse and do not show a non-functional multi-warehouse feature.
- Prevent accidental negative stock.

## Quotations
- Create quotation request for a dealer with products, quantities, notes and requested date.
- Admin can review and set Draft, Sent, Accepted, Rejected or Expired.
- Convert an accepted quotation to an order without duplicating or losing line items.
- Clearly mark quotations as demo records.

## Invoices and payment tracking
- Generate invoice record from an order.
- Invoice detail with invoice number, dealer, date, line items, subtotal, configurable demo tax/discount fields and total.
- Record demo payments with amount, date, method and note.
- Calculate Paid, Partially Paid or Pending from amounts.
- Show outstanding balance by dealer.
- Print-friendly invoice view.
- Do not process real payments or claim tax/GST compliance. Any tax value is illustrative and configurable.

## Data consistency
- Orders, inventory, quotations, invoices and dealer balances must remain consistent.
- Document whether inventory reduces at order placement or dispatch and follow one rule everywhere.
- Reset restores seed data.

## Verification
Test stock adjustments, low-stock alerts, quotation conversion, invoice totals, partial payments and dealer outstanding balance. Run type-check, lint and build.

## Final report
Explain business rules, calculations and demo-only payment/tax limitations. Stop after Phase 5.
