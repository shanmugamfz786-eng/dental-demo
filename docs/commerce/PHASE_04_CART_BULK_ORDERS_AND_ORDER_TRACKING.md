# DentFlow Commerce – Phase 4: Bulk Cart, Orders and Order Tracking

## Goal
Demonstrate a complete dealer ordering workflow without processing real payments.

## Dealer ordering experience
- Demo dealer selector/login simulation; do not build insecure fake production authentication.
- Add products to cart.
- Change quantities and remove items.
- Validate available stock and minimum order quantity where configured.
- Display unit price, line total, subtotal and estimated demo charges if configured.
- Clearly label prices/charges as illustrative demo values.
- Place a demo order and generate a readable order reference.
- Do not collect real card/bank details or invoke a payment gateway.

## Admin order management
- Orders list with search, date/status/dealer filters.
- Order detail with dealer, line items, quantities, pricing, delivery address (fictional), notes and status history.
- Status transitions: Placed → Processing → Dispatched → Delivered; allow Cancelled with confirmation and sensible rules.
- Add internal admin note.
- Stock should be reserved/reduced consistently according to the chosen demo rule; document the rule and avoid double deduction.
- Cancelled order stock should be restored if stock had been deducted/reserved.

## Dealer order history
- Dealer view of previous orders, status and details.
- Reorder action that creates a new cart from an old order, rechecking current stock and price.

## Workflow to verify
Choose demo dealer → add several products → submit bulk order → admin sees new order → update status → dealer order history reflects update → stock reflects the documented rule.

## UX
Use responsive tables/cards, clear progress/status indicators, confirmations and success/error feedback.

## Verification
Test quantity validation, totals, order creation, status changes, reorder and stock consistency. Run type-check, lint and build.

## Final report
Explain the order lifecycle and stock deduction/restoration rules. Stop after Phase 4.
