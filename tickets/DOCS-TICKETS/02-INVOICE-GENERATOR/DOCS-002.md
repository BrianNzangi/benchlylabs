# DOCS-002 — Invoice Generator

## Objective

Implement a complete invoice generator using the shared document foundation.

## Tool identity

- Category: Documents
- Slug: invoice-generator
- Name: Invoice Generator
- Follow existing ToolRegistry conventions for identifiers, routes and metadata.

## Invoice functionality

### Business information

- Business name, logo, address, email, phone, website, tax/VAT registration number.

### Customer information

- Customer name, company name, billing address, email, phone, customer tax identifier.

### Invoice metadata

- Invoice number, issue date, due date, currency, payment terms, purchase order reference.

### Line items

- Description, quantity, unit, unit price, discount, tax rate, line total.
- Add and remove line items.

### Calculations

- Subtotal, line-item discounts, overall discount, tax, shipping or additional charges,
  grand total, amount paid, balance due.
- Avoid double-counting discounts or taxes. Calculation order must be explicit.

### Additional details

- Payment instructions, bank details, payment methods, notes, terms and conditions.
- Payment instructions are informational only. No payment collection.

## Templates

- Minimal, Modern, Professional, Corporate.
- All templates use the same underlying invoice data contract.

## Exports

- Download PDF, print, A4, US Letter, through the existing PDF generation infrastructure.

## Frontend

- Responsive invoice editor with a form/editor and document preview layout.
- Side-by-side on desktop, editor-first with an accessible preview on mobile.
- Recalculate totals immediately when values change.
- Do not send document contents to the server for live preview.

## Security

- Validate uploaded logos, restrict types and sizes, temporary/private storage,
  no internal paths exposed, temporary assets cleaned up, no persisted invoices.

## Tests

Invoice creation, validation, line items, taxes, discounts, currency formatting, totals,
PDF generation, logo handling, invalid inputs, guest access.

## Acceptance criteria

A guest can create an invoice, customise it, preview it, print it and download a PDF
without creating an account.
