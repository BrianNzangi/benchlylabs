# DOCS-002 — Implementation Record

## Status

Completed. `/documents/invoice-generator` is public and usable by guests.

## Delivered scope

- Full invoice editor with business, customer, metadata, line items, discounts, charges,
  payment details, notes, terms, template, paper size, currency and accent colour.
- Five invoice templates: standard, minimal, modern, professional, corporate.
- Live totals and a PDF-like preview that recalculate on every keystroke in the browser.
- Logo upload (JPEG/PNG/WebP), validated by detected content, re-encoded by Pillow and
  embedded in the PDF.
- Download PDF and Print, A4 and US Letter, through the shared `/documents/render`
  endpoint and the existing private tokenised download.
- Guest access with no account, no persistence and no document content sent for preview.

## Architecture

```text
GET /documents/invoice-generator
→ PublicPageController::documentTool
→ ToolRegistry (Documents / invoice-generator)
→ DocumentTemplateRegistry::forType(Invoice) + Currency::catalog()
→ Inertia page tools/documents/invoice-generator
→ DocumentWorkspace type="invoice"
→ shared editor components + lib/documents calculator/formatter/preview
→ POST /documents/render (on demand only)
→ BusinessDocument schema + DocumentCalculator + Python renderer
```

The invoice uses the shared foundation from DOCS-001 without a parallel schema,
calculator or renderer. The same editor component is used by the receipt and quotation
generators with type-specific sections.

## Templates

| ID | Name | Distinctive treatment |
|---|---|---|
| standard | Standard | Neutral letterhead, 26pt title |
| minimal | Minimal | Wide margins, quiet black accent, 24pt title |
| modern | Modern | Indigo accent, airy rows, 28pt title |
| professional | Professional | Navy accent, ruled sections |
| corporate | Corporate | Dark slate, compact rows and totals |

All five consume the same document contract and renderer.

## Security

- Invoice content is never posted for preview; only the final export leaves the browser.
- The export payload is revalidated by `BusinessDocument::fromArray`; unknown keys, client
  totals, invalid dates and out-of-range values are rejected.
- Logo uploads are limited to 4 MB, JPEG/PNG/WebP by detected content, 4000×4000 and
  16 MP, then re-encoded to JPEG by Pillow.
- Payment instructions are informational text only; no payment collection or gateway.
- Failure logs exclude invoice numbers, names and contents.
- The operation directory is deleted on failure; the working directory is cleared on success.

## Important files

```text
resources/js/pages/tools/documents/invoice-generator.tsx
resources/js/components/documents/document-workspace.tsx
resources/js/components/documents/document-preview.tsx
resources/js/components/documents/line-items-editor.tsx
resources/js/components/documents/template-picker.tsx
resources/js/components/documents/totals-summary.tsx
resources/js/components/documents/fields.tsx
resources/js/components/documents/number-inputs.tsx
app/Support/Documents/DocumentTemplateRegistry.php
app/Http/Controllers/PublicPageController.php
```

## Routes

```text
GET /documents/invoice-generator   documents.tool
```

## Tests

```text
tests/Feature/DocumentGeneratorsTest.php (invoice page, templates, metadata, guest access)
tests/Feature/RealDocumentRenderTest.php (real invoice PDF, logo, Cyrillic, totals, A4)
tests/Feature/Http/Controllers/Tools/Documents/RenderDocumentTest.php (export, logo, validation)
tests/JavaScript/document-calculator.test.ts (shared totals)
tests/JavaScript/document-input.test.ts (money, quantity, rate editing)
```

## Limitations

- Preview is a close HTML approximation of the PDF; pagination is applied by the renderer.
- No invoice history, saved customers or reusable catalog; content is in-memory only.
- Payment collection, reminders and e-signature are out of scope.
