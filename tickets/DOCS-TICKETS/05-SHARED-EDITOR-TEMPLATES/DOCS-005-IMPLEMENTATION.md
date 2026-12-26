# DOCS-005 — Implementation Record

## Status

Completed. All three generators use one editor, one template registry, one calculator and
one renderer.

## Shared editor

`DocumentWorkspace` (`resources/js/components/documents/document-workspace.tsx`) hosts the
entire editing experience and switches only the document-type sections:

- Business information form, including logo upload.
- Customer form, with company optional for receipts.
- Document metadata: number, dates, reference/PO/project, currency, paper size, template,
  accent colour.
- Line-item editor: description, quantity, unit, unit price, discount type/value, tax,
  per-line total, add/remove.
- Document discount and additional charges.
- Payment details (invoice), amount received (receipt), quotation terms.
- Notes, terms, thank-you and refund policy.
- Optional quotation acceptance.
- Preview, totals summary and export controls.

Shared components:

```text
resources/js/components/documents/document-workspace.tsx
resources/js/components/documents/document-preview.tsx
resources/js/components/documents/line-items-editor.tsx
resources/js/components/documents/template-picker.tsx
resources/js/components/documents/totals-summary.tsx
resources/js/components/documents/fields.tsx
resources/js/components/documents/number-inputs.tsx
resources/js/lib/documents/{types,currency,money,format,calculator,state,input,preview}.ts
```

A source-level regression test asserts that the three pages import `DocumentWorkspace`
with the correct type and that the workspace contains no `localStorage`, `sessionStorage`,
analytics or cookie access.

## Template system

`DocumentTemplate` carries the identifier, display name, description, supported types,
supported paper sizes, colours, margins, typography scale, table spacing, logo visibility
and page-number visibility. `DocumentTemplateRegistry` ships nine definitions:

- Invoice: standard, minimal, modern, professional, corporate.
- Receipt: standard, compact, modern, retail, service.
- Quotation: standard, modern, professional, corporate, simple.

`GET /documents/{slug}` exposes only the templates that support the requested type, and
the contract rejects a template that does not support the document type or paper size.
Templates never contain calculations; they are data consumed by the shared render model.

## Customization

- Template selection, paper size, currency and logo.
- Accent colour from a controlled palette in `config/documents.php`; the value is
  validated against the palette and overrides the template accent in both preview and PDF.
- Visibility of optional sections is content-driven: an empty section is omitted from the
  preview and the PDF. There is no separate "hide this filled section" switch.
- Font selection is not exposed because one font family is bundled (DejaVu Sans). This is
  an intentional limitation rather than an unrestricted font upload.

## Live preview

- Every keystroke recalculates totals through the shared TypeScript calculator.
- The preview uses the same template colours, margins, typography sizes and paper
  dimensions (A4 595.276 × 841.89 pt, Letter 612 × 792 pt) as the renderer.
- Prices, discounts, tax, charges, grand total, paid/balance/change and section ordering
  come from the same helper used by the totals summary (`previewTotalsRows`).
- The server is still authoritative: it recalculates on export and the PDF reports the
  server totals.

Limitation: the HTML preview is a close dimensional approximation, not a pixel-identical
paginator. Page breaks, repeated table headers and page numbers are applied by the PDF
renderer. The preview shows one continuous sheet.

## Logo handling

- JPEG, PNG and WebP accepted.
- Maximum 4 MB, 4000×4000, 16 MP.
- Detected by `getimagesize` plus `finfo`, and the detected type must match the declared
  type.
- Re-encoded to JPEG by Pillow before embedding; raw upload bytes are never embedded.
- Stored only in the operation-scoped private directory and removed by expiry/cleanup.

## Tests

```text
tests/Feature/DocumentGeneratorsTest.php — shared editor source contract, templates, pages
tests/Feature/Http/Controllers/Tools/Documents/RenderDocumentTest.php — webp/png logos
tests/JavaScript/document-{money,calculator,format,input,preview,state}.test.ts
tests/Unit/Support/Documents/DocumentRenderModelTest.php — preview/PDF label parity
```

## Deviations

- The shared editor was built while implementing DOCS-002 instead of after DOCS-004, so
  DOCS-003 and DOCS-004 reuse it from the start rather than rewriting working screens.
- Accent colour is the only colour control; primary colour is derived by the template.
- Font selection is a controlled list of one bundled family.
