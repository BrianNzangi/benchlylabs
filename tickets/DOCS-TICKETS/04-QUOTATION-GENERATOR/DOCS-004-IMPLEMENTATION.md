# DOCS-004 — Implementation Record

## Status

Completed. `/documents/quotation-generator` is public and usable by guests.

## Delivered scope

- Quotation editor with business, customer, quotation number, issue date, expiry date,
  currency, reference, project name, line items, discounts, charges and totals.
- Scope of work, payment terms, delivery terms, validity conditions, notes and terms.
- Optional acceptance section with a statement, signature label and date line.
- Five quotation templates: standard, simple, modern, professional, corporate.
- A4 and US Letter; download PDF and print.

## Architecture

The quotation reuses `DocumentWorkspace` with `type="quotation"`. Its contract has no
`amountPaidMinor`; payment terms live in `payment.terms`, and the acceptance block is a
validated optional object (`statement`, `signatureLabel`, `showDate`). The renderer keeps
the acceptance block together and starts a new page when it does not fit.

## Templates

| ID | Name | Distinctive treatment |
|---|---|---|
| standard | Standard | Neutral letterhead quotation |
| simple | Simple | Wide margins, minimal decoration |
| modern | Modern | Indigo accent, airy rows |
| professional | Professional | Navy accent, ruled sections |
| corporate | Corporate | Dark slate, compact rows |

## Important files

```text
resources/js/pages/tools/documents/quotation-generator.tsx
resources/js/components/documents/document-workspace.tsx
app/Support/Documents/BusinessDocument.php (acceptance validation)
app/Support/Documents/DocumentRenderModel.php (scope, delivery, validity, acceptance)
resources/scripts/render_business_document.py (acceptance block)
```

## Routes

```text
GET /documents/quotation-generator   documents.tool
```

## Tests

```text
tests/Feature/DocumentGeneratorsTest.php (quotation page, five templates, guest access)
tests/Feature/RealDocumentRenderTest.php (modern/Letter quotation, scope, acceptance)
tests/Unit/Support/Documents/DocumentSchemaTest.php (acceptance and validity validation)
tests/JavaScript/document-preview.test.ts (quotation sections)
```

## Limitations

- No digital signature, cryptographic signing or legally binding e-signature.
- The acceptance area is a printable signature block only.
- Expiry dates are validated on input but no automatic reminders are sent.
