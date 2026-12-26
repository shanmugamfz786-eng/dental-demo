# DentFlow Commerce – Phase 3: Product Catalogue and Dealer Management

## Goal
Implement product discovery and dealer/customer records.

## Catalogue / Products
- Product catalogue with category navigation, search, filters and sorting.
- Product cards with image/placeholder, name, SKU, category, unit, availability and demo price.
- Product detail page/drawer with description, specifications, pack size, MOQ (where relevant), stock status and pricing.
- Add/edit product form for admin.
- Product category management using seeded categories.
- Show retail/demo price and dealer price according to selected demo customer context; do not imply real personalized pricing until a dealer is selected.
- Avoid using real brand logos or copyrighted catalogue photos.

## Dealers
- Dealer list with search and filters.
- Add/edit dealer form: business name, contact person, phone, email, city, dealer tier, credit limit (demo only), status.
- Dealer detail view with order history, invoice balance and quotation history.
- Dealer active/inactive status.
- Use fictional contact details.

## Workflow
Admin creates a dealer → opens catalogue in dealer context → sees applicable demo price → opens product details.

## Data consistency
- Product updates reflect in catalogue, inventory and order forms.
- Dealer updates reflect in order and quotation forms.
- Persist locally and support reset.
- Validate required fields and sensible numeric values.

## Verification
Test product search/filter/sort, product create/edit, dealer create/edit, dealer context and navigation. Run type-check, lint and build.

## Final report
List working catalogue/dealer features and limitations. Stop after Phase 3.
