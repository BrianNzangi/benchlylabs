# DOCS-001 — Implementation Record

## Status

Completed as the document-generation foundation. No invoice, receipt or quotation page is public yet; DOCS-002 starts the first generator.

> Later tickets superseded parts of this record: DOCS-002 to DOCS-006 expose the public pages, expand the template registry to nine type-specific templates, add an accent-colour override and add WebP logo support. The foundation contracts, calculator and renderer described here remain the shared implementation.

## Delivered scope

- A strict, typed business-document contract for invoices, receipts and quotations.
- One deterministic, integer-only totals engine shared by PHP (authoritative) and TypeScript (live preview).
- A reusable template registry with `standard` and `compact` layouts.
- A dedicated Python/pikepdf renderer for flowing business documents with A4/US Letter, pagination, repeated table headers, totals kept together, sections, an optional acceptance block, page numbers, a logo and embedded Unicode fonts.
- One guest-accessible export endpoint, private tokenised download, and the existing expiry/cleanup lifecycle.
- Registry identity for the three generators, registered but disabled so nothing is publicly reachable yet.
- Shared calculation, currency and serialisation fixtures consumed by both PHP and TypeScript tests.

Not in this ticket: generator editor UI, named per-tool template designs, preview surface, public routes, navigation, sitemap and SEO integration.

## Architecture

```text
POST /documents/render
→ RenderDocumentRequest (payload size, logo type/size)
→ RenderDocumentController
→ BusinessDocument::fromArray (strict allow-lists, per-type schema)
→ DocumentCalculator (integer minor units, explicit rounding)
→ ToolOperationManager (private operation, analytics, expiry marker)
→ DocumentRenderModel (labels and display strings resolved in PHP)
→ PythonDocumentRenderer
→ resources/scripts/render_business_document.py
→ manifest cross-check (page count, item count, paper size, logo)
→ PdfInspector (qpdf validity, encryption, page count)
→ ToolOperationManager::complete (download token hash)
→ ToolDownloadController (existing private download)
```

### Why the Create PDF renderer was not reused

The existing `/pdf/create` composer consumes absolutely positioned elements (`x`, `y`, `width`, `height`) with a 20-page/500-element budget. Business documents need flow layout: wrapped descriptions, repeated table headers, row-level pagination, a totals block that must not straddle a page break, sections that flow, and `Page X of Y`. Reusing the canvas model would force the browser to compute page breaks and every baseline, and any drift would silently overflow the page. The Create PDF tool is untouched.

The new renderer reuses the existing infrastructure instead: private `tools` disk, operation directories and expiry, `qpdf` output validation, tokenised download route and headers, rate-limiter conventions, and `RasterImageInspector`.

### Calculation contract

- Money is integer minor units; quantities are integer milli-units (scale 3); rates are basis points (10000 = 100%).
- Currency exponent comes from the `Currency` enum: 0 (JPY/XOF/XAF), 2 (most), 3 (KWD/BHD).
- Rounding is half-up away from zero, applied once per documented step, using integer division only.
- Caps make overflow impossible: line/document totals ≤ 2,000,000,000 minor, unit price ≤ 1,000,000,000 minor, quantity ≤ 1,000,000 milli, 100 lines, 10 charges.
- Order of operations:
  1. line gross = unit price × quantity (milli), rounded once
  2. line discount = percentage of gross or fixed capped at gross
  3. line net = gross − line discount
  4. document discount = percentage of line-net subtotal or fixed capped at it
  5. document discount allocated across lines by largest remainder (sums exactly)
  6. tax per line on the discounted amount, grouped by rate
  7. additional charges are flat and untaxed, added after tax
  8. grand total = subtotal (ex tax) + tax + charges
  9. paid, balance due and (receipt only) change returned
- `pricesIncludeTax` is part of the contract and implemented: tax is extracted from the entered amount with integer arithmetic.
- The client never submits totals. The server recalculates every figure and the renderer echoes its own counts, which PHP cross-checks.

### Currency and Unicode

- 23 currencies with an explicit exponent and a left-to-right display prefix.
- DejaVu Sans Regular and Bold are vendored in `resources/fonts/` under the Bitstream Vera licence and embedded as Type0/CIDFontType2 with Identity-H and a generated `/ToUnicode` CMap. Text stays selectable and searchable.
- `resources/scripts/document_font.py` parses only the OpenType tables it needs (`head`, `hhea`, `maxp`, `cmap`, `OS/2`, `name`-free), so no new Python dependency was added. Widths come from Pillow's metrics.
- `₦`, `₹`, `₵`, `€`, `£`, `¥`, Cyrillic and Greek render correctly. A character the font cannot map aborts the render with a clear message instead of drawing a missing glyph.

### Template system

`DocumentTemplate` defines identity, supported types, paper sizes, colours, margins, typography and table spacing. `DocumentTemplateRegistry` ships `standard` and `compact`; every template consumes the same document schema, calculator and renderer. `build` consumes only the resolved render model, so templates cannot introduce their own maths.

## Security decisions

- Unknown keys are rejected at every level of the payload, so a client cannot supply totals, file paths, raw PDF operators or template internals.
- Quantity, price, rate, discount, text, date, address and payment values are bounded and type-checked; dates are real calendar dates; due/expiry dates cannot precede the issue date.
- Per-type allow-lists: an invoice cannot carry receipt or quotation sections, and vice versa.
- Logo uploads are limited to 4 MB, JPEG/PNG by detected content (`getimagesize` + `finfo`), 4000×4000 and 16 MP, then re-encoded to JPEG by Pillow. Raw upload bytes are never embedded.
- The document payload is capped at 256 KB, output at 100 MB, pages at 20, line items at 100, and renders at five per minute per IP.
- Documents, logos and outputs live only in the private `tools` disk. Success clears the working directory; failure deletes the whole operation directory. Expiry cleanup is unchanged.
- Downloads keep the existing hashed-token route, `application/pdf`, `private, no-store`, `nosniff` headers and sanitised filename.
- Failure logs contain only the tool key, document type, line count, paper size, logo flag, duration and exception class. Document numbers, names, notes and contents are never logged.
- The renderer rejects unsupported glyphs rather than silently corrupting text.

## Important files

Backend:

```text
app/Support/Documents/BusinessDocument.php
app/Support/Documents/DocumentType.php
app/Support/Documents/Currency.php
app/Support/Documents/Money.php
app/Support/Documents/DocumentCalculator.php
app/Support/Documents/DocumentTotals.php
app/Support/Documents/DocumentTotalsLine.php
app/Support/Documents/DocumentSchema.php
app/Support/Documents/DocumentFormatter.php
app/Support/Documents/DocumentDiscount.php
app/Support/Documents/DocumentCharge.php
app/Support/Documents/DocumentLine.php
app/Support/Documents/DocumentParty.php
app/Support/Documents/DocumentMeta.php
app/Support/Documents/DocumentTemplate.php
app/Support/Documents/DocumentTemplateRegistry.php
app/Support/Documents/DocumentRenderModel.php
app/Support/Documents/Exceptions/InvalidBusinessDocumentException.php
app/Contracts/Documents/DocumentRenderer.php
app/Services/Documents/PythonDocumentRenderer.php
app/Services/Documents/DocumentRenderResult.php
app/Services/Documents/DocumentExportResult.php
app/Actions/Tools/Documents/RenderBusinessDocument.php
app/Http/Requests/Tools/Documents/RenderDocumentRequest.php
app/Http/Controllers/Tools/Documents/RenderDocumentController.php
resources/scripts/render_business_document.py
resources/scripts/document_font.py
resources/fonts/DejaVuSans.ttf
resources/fonts/DejaVuSans-Bold.ttf
resources/fonts/LICENSE-DejaVu.txt
```

Frontend:

```text
resources/js/lib/documents/types.ts
resources/js/lib/documents/currency.ts
resources/js/lib/documents/money.ts
resources/js/lib/documents/format.ts
resources/js/lib/documents/calculator.ts
resources/js/lib/documents/state.ts
resources/js/lib/documents/index.ts
```

Modified:

```text
app/Support/Tools/ToolRegistry.php
app/Support/Tools/ToolCategory.php
app/Support/Tools/ToolFunction.php
app/Providers/AppServiceProvider.php
config/documents.php
config/tools.php
routes/web.php
.env.example
docs/pdf-processing.md
resources/js/components/tools/tool-icon.tsx
resources/js/types/index.ts
tests/Unit/ToolRegistryTest.php
tests/Feature/Admin/OpenGraphSettingsTest.php
tests/Feature/Admin/ToolFeedbackAdminTest.php
```

Tests:

```text
tests/Unit/Support/Documents/MoneyTest.php
tests/Unit/Support/Documents/DocumentCalculatorTest.php
tests/Unit/Support/Documents/DocumentSchemaTest.php
tests/Unit/Support/Documents/DocumentFormatterTest.php
tests/Unit/Support/Documents/DocumentRenderModelTest.php
tests/Feature/Http/Controllers/Tools/Documents/RenderDocumentTest.php
tests/Feature/RealDocumentRenderTest.php
tests/Fixtures/documents/calculations.json
tests/Fixtures/documents/currencies.json
tests/JavaScript/document-money.test.ts
tests/JavaScript/document-calculator.test.ts
tests/JavaScript/document-format.test.ts
tests/JavaScript/document-state.test.ts
```

## Routes and configuration

```text
POST /documents/render   → documents.render   throttle:document-renders
```

No `/documents`, `/documents/invoice-generator`, `/documents/receipt-generator` or `/documents/quotation-generator` page exists yet; all return 404. The three registry entries are `enabled: false`, so they are absent from navigation, `/pdf`, related tools and the sitemap.

New `config/documents.php` → `generation` keys:

```text
DOCUMENT_PYTHON (falls back to PDF_CREATE_PYTHON, then PDF_PAGE_NUMBERS_PYTHON)
DOCUMENT_RENDER_TIMEOUT=60
DOCUMENT_RENDER_RATE_LIMIT=5
DOCUMENT_MAX_PAGES=20
DOCUMENT_MAX_LINE_ITEMS=100
DOCUMENT_MAX_CHARGES=10
DOCUMENT_MAX_PAYLOAD_BYTES=262144
DOCUMENT_MAX_OUTPUT_SIZE_MB=100
DOCUMENT_MAX_LOGO_SIZE_MB=4
DOCUMENT_MAX_LOGO_WIDTH=4000
DOCUMENT_MAX_LOGO_HEIGHT=4000
DOCUMENT_MAX_LOGO_PIXELS=16000000
```

Paper sizes, font paths and logo display limits are also centralised there. `config/tools.php` gains `rate_limits.document_renders_per_minute`.

## Environment and production requirements

- Provide a Python 3 runtime with `pikepdf` and `Pillow` (the pinned `requirements.txt` runtime), then set `DOCUMENT_PYTHON` to its absolute interpreter path.
- Keep `qpdf` available for output validation.
- The vendored DejaVu fonts must ship with the application. The current Dockerfile's `COPY . .` includes `resources/fonts`.
- Ensure the PHP user can read/write/delete `storage/app/private/tools`; the existing `tools:cleanup` schedule handles expiry.
- Raise `post_max_size`, `upload_max_filesize`, web-server and proxy body limits to cover a 4 MB logo plus the 256 KB JSON payload.
- No queue, worker, Redis job or additional service is required.

## Verification

Focused document suites:

```text
tests/Unit/Support/Documents
tests/Unit/ToolRegistryTest.php
tests/Feature/Http/Controllers/Tools/Documents
tests/Feature/RealDocumentRenderTest.php

118 tests passed
584 assertions
```

Real renderer coverage:

```text
one-page invoice with logo, Naira amounts, Cyrillic customer name and exact totals
60-line invoice spanning multiple pages with a repeated table header and "Page 2 of N"
unsupported CJK character rejected with a clear message and no leftover files
qpdf validity, encryption and page count
poppler A4 raster dimensions (596 x 842 at 72 dpi)
mutool text extraction of headings, totals, Cyrillic and page numbers
```

Frontend:

```text
node --test "tests/JavaScript/*.test.ts"
64 tests passed (27 pre-existing + 37 new)
```

TypeScript:

```text
pnpm exec tsc --noEmit
2 errors, both pre-existing and unrelated:
resources/js/pages/admin/ai-visibility.tsx(92,89) Property 'path' does not exist on type 'Referral'
resources/js/pages/admin/ai-visibility.tsx(93,88) Property 'path' does not exist on type 'Referral'
No new TypeScript errors were introduced.
```

Pint:

```text
vendor/bin/pint --dirty --format agent   passed after fixes
```

Frontend build:

```text
pnpm build   passed (client and SSR)
```

Route verification:

```text
POST documents/render   documents.render   Tools\Documents\RenderDocumentController
```

Full suite:

```text
php artisan test --compact
716 tests passed
5,965 assertions
```

Registry verification:

```text
19 registered / 16 enabled / 13 featured / 3 documents (disabled)
PDF catalogue groups unchanged: organize, optimize, convert, edit, security, intelligence
Documents category has no enabled tools, so it is absent from navigation, /pdf and the sitemap
```

## Limitations

- No public document pages, navigation, sitemap entries, Open Graph overrides or SEO copy until DOCS-002 to DOCS-006.
- No editor or preview component in this ticket; the browser utilities are headless by design.
- The PDF embeds the full font files, so output is roughly 700 KB per document. Subsetting is a future optimisation.
- No CJK or Arabic shaping. Unsupported characters are rejected rather than transliterated.
- Number formatting is deterministic but not locale-aware: comma grouping, a full stop decimal separator and a fixed currency prefix.
- Tax-inclusive pricing exists in the contract and calculator but has no editor UI yet.
- Additional charges are not taxed; a taxed charge must be entered as a line item.
- Templates are limited to `standard` and `compact`; the four named designs per generator land in DOCS-002 to DOCS-005.
- Document totals are capped at 2,000,000,000 minor units and documents at 20 pages / 100 line items.
- The business contact line is rendered as one combined line and may wrap.
- No payment collection, e-signature or legally binding acceptance mechanics.

## Deviations

- The three tools are registered in DOCS-001 with `enabled: false` instead of DOCS-006, so server operations carry a real tool key and analytics. They have no public surface.
- `ToolCategory` gains `Documents` and `ToolFunction` gains `Create`; admin tool counts changed from 16 to 19 because the admin OpenGraph and feedback pages read `ToolRegistry::all()`.
- The shared party schema gained `company` and `website` beyond the minimum listed in the ticket, because the business and customer blocks both need them.
- Receipt "amount received" reuses the shared `amountPaidMinor` field; receipt-specific payment fields are the method and reference.
- Two templates (`standard`, `compact`) ship now instead of one, to prove the template contract with more than a single case.
- `DocumentRenderer` is a new contract rather than an extension of `PdfDocumentComposer`, because the input is a resolved business document, not positioned elements.
