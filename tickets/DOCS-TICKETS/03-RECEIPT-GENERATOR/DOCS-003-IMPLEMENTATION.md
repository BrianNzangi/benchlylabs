# DOCS-003 — Implementation Record

## Status

Completed. `/documents/receipt-generator` is public and usable by guests.

## Delivered scope

- Receipt editor with business, optional customer, receipt metadata, payment date and
  method, transaction reference, currency, purchased items, discounts, tax, amount
  received, change returned and balance.
- Notes, thank-you message and refund/return policy.
- Five receipt templates: standard, compact, modern, retail, service.
- A4 and US Letter; compact and retail use tighter margins and type for narrow printing.
- Download PDF and Print through the shared endpoint.

## Architecture

The receipt reuses `DocumentWorkspace` with `type="receipt"`:
it shares the line-item editor, preview, totals, template picker, currency selector,
logo uploader and export controls. Receipt-specific fields are:

- `meta.paymentDate`, `meta.reference` (transaction reference)
- `payment.method`
- `amountPaidMinor` as "amount received"
- `thankYou`, `refundPolicy`

The shared calculator produces `changeMinor` only for receipts, and the render model
prints "Amount received", "Change returned" and "Balance due" instead of invoice payment
rows. An unpaid receipt shows the balance due.

## Templates

| ID | Name | Distinctive treatment |
|---|---|---|
| standard | Standard | Neutral full-page receipt |
| compact | Compact | Smaller type, tighter margins for short receipts |
| modern | Modern | Indigo accent, airy rows |
| retail | Retail | Narrowest margins, smallest type, no page numbers |
| service | Service | Teal accent, roomy rows |

## Important files

```text
resources/js/pages/tools/documents/receipt-generator.tsx
resources/js/components/documents/document-workspace.tsx
app/Support/Documents/DocumentType.php (receipt allow-lists)
app/Support/Documents/DocumentCalculator.php (change returned)
app/Support/Documents/DocumentRenderModel.php (receipt totals rows)
```

## Routes

```text
GET /documents/receipt-generator   documents.tool
```

## Tests

```text
tests/Feature/DocumentGeneratorsTest.php (receipt page, five templates, guest access)
tests/Feature/RealDocumentRenderTest.php (retail template, tax, fixed discount, change)
tests/Unit/Support/Documents/DocumentCalculatorTest.php (receipt change fixture)
tests/JavaScript/document-preview.test.ts (receipt totals and sections)
```

## Limitations

- A4 and US Letter only; no thermal 58 mm/80 mm roll width.
- The receipt records a completed or manually reported payment; it does not process one.
- Change and balance are display values only.
