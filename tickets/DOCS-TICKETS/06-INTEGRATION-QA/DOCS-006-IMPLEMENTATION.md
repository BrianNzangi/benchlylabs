# DOCS-006 — Implementation Record

## Status

Integrated and verified locally. Production deployment verification was not performed in
this environment; the exact checklist remains below and the feature should not be declared
production-ready until it is executed.

## ToolRegistry entries

| ID | Name | Slug | Category | Enabled | Group |
|---|---|---|---|---|---|
| invoice-generator | Invoice Generator | invoice-generator | Documents | yes | Create |
| receipt-generator | Receipt Generator | receipt-generator | Documents | yes | Create |
| quotation-generator | Quotation Generator | quotation-generator | Documents | yes | Create |

`ToolCategory::Documents` and `ToolFunction::Create` were added. No separate category or
tool registry exists. The Documents category is discoverable through the existing
navigation, category page, sitemap and `llms.txt` architecture.

## Routes

```text
GET  /documents                       documents.index
GET  /documents/{slug}                documents.tool
POST /documents/render                documents.render        throttle:document-renders
GET  /tools/download/{operation}/{token}                       existing private download
```

`/documents/{slug}` resolves only enabled registry tools; unknown slugs 404.

## Files changed

New:

```text
app/Services/Documents/DocumentLogoInspector.php
resources/js/components/documents/document-workspace.tsx
resources/js/components/documents/document-preview.tsx
resources/js/components/documents/line-items-editor.tsx
resources/js/components/documents/template-picker.tsx
resources/js/components/documents/totals-summary.tsx
resources/js/components/documents/fields.tsx
resources/js/components/documents/number-inputs.tsx
resources/js/lib/documents/input.ts
resources/js/lib/documents/preview.ts
resources/js/pages/tools/documents/invoice-generator.tsx
resources/js/pages/tools/documents/receipt-generator.tsx
resources/js/pages/tools/documents/quotation-generator.tsx
tests/Feature/DocumentGeneratorsTest.php
tests/JavaScript/document-input.test.ts
tests/JavaScript/document-preview.test.ts
tickets/DOCS-TICKETS/02-INVOICE-GENERATOR/
tickets/DOCS-TICKETS/03-RECEIPT-GENERATOR/
tickets/DOCS-TICKETS/04-QUOTATION-GENERATOR/
tickets/DOCS-TICKETS/05-SHARED-EDITOR-TEMPLATES/
tickets/DOCS-TICKETS/06-INTEGRATION-QA/
```

Modified:

```text
app/Support/Tools/ToolRegistry.php            three generators enabled
app/Support/Tools/ToolCategory.php            Documents category
app/Support/Tools/ToolFunction.php            Create group
app/Support/Tools/ToolOperation.php           WebP asset extension
app/Support/Navigation/MainNavigation.php     Documents in navigation order
app/Support/Seo/StructuredData.php            BusinessApplication for documents
app/Support/Seo/LlmsTxt.php                   grouped tools and documents link
app/Support/Documents/BusinessDocument.php    accent colour
app/Support/Documents/DocumentRenderModel.php accent override
app/Support/Documents/DocumentTemplateRegistry.php  nine templates
app/Http/Controllers/PublicPageController.php documents category, tool page, sitemap
app/Actions/Tools/Documents/RenderBusinessDocument.php  logo inspector
app/Http/Requests/Tools/Documents/RenderDocumentRequest.php  WebP
app/Console/Commands/AuditAiReadability.php   llms heading case
config/documents.php                          accent palette
routes/web.php                                documents routes
resources/js/types/index.ts                   input/preview exports
resources/js/lib/documents/{types,state,index}.ts  accent colour and preview helpers
docs/pdf-processing.md                        templates and WebP
tests/Feature/RealDocumentRenderTest.php      receipt and quotation exports
tests/Feature/Http/Controllers/Tools/Documents/RenderDocumentTest.php  WebP and public pages
tests/Feature/DocumentGeneratorsTest.php      accent palette
tests/Unit/ToolRegistryTest.php               enabled documents
tests/Unit/Support/Documents/{DocumentSchemaTest,DocumentRenderModelTest}.php  accent colour
tests/Feature/NavigationMenuTest.php          two navigation categories
tests/Feature/AiDiscoverability/DiscoveryFilesTest.php  llms heading case
tests/Fixtures/documents/calculations.json    accent colour key
```

## Public pages and SEO

- Each tool has a canonical URL from `Tool::route()`.
- Unique `seoTitle` and `seoDescription` from the registry.
- WebApplication JSON-LD (`BusinessApplication` for documents), breadcrumb JSON-LD and
  CollectionPage JSON-LD for the category.
- Open Graph uses the existing override table (`tool:<id>`) with the default OG image
  fallback.
- Sitemap includes `/documents` and every enabled document tool.
- `llms.txt` groups tools by category and lists the three generators.
- `robots.txt` is unchanged and still allows public pages, with `/admin`, `/storage`,
  `/vendor` and `/tools/download/` disallowed.
- Public navigation now exposes PDF Tools and Documents; the mobile menu reads the same
  shared navigation payload.

## UX verification

- Landing pages: category page with three tools; each tool page renders the shared editor.
- Entry points: navigation mega menu, category page, related tools and sitemap.
- Template selection: only templates that support the type and paper size are shown.
- Validation: client-side checks for business name, customer name (except receipts),
  document number, described line items, a positive total and payload size; server errors
  are displayed on the page.
- Empty/loading/error states: missing totals show a prompt; export shows a processing
  label; failures render a role="alert" message.
- Result state: filename, page count, size, expiry, total, line count, Download and Print.
- Mobile: single-column editor first, preview and actions below; preview scrolls
  horizontally inside its panel.
- Accessibility: labelled fields, `aria-label` on icon buttons, radiogroup semantics for
  templates and accent colours, live totals, alert/status roles, keyboard-usable controls.

## Security review

- Guest access: all three pages and the export endpoint are public; no auth middleware.
- CSRF: the export is a web POST and therefore requires the CSRF token.
- Validation: strict allow-list schema, per-type sections, bounded text/quantities/rates,
  real calendar dates, due/expiry not before issue, unknown keys rejected.
- Rate limiting: `document-renders` at five requests per minute per IP.
- Temporary isolation: private `tools` disk, operation-scoped directories, opaque UUIDs.
- Download authorization: 64-character capability token stored only as a SHA-256 hash;
  sanitised filename; `private, no-store`, `nosniff`, `application/pdf`.
- File validation: logo detected by content, declared type must match, dimensions and pixel
  caps, re-encoded by Pillow.
- Cleanup: working directory cleared on success; whole operation directory deleted on
  failure; expiry cleanup task unchanged.
- Persistence: no document history, no localStorage/sessionStorage, no document content in
  URLs or analytics.
- Logs: tool key, document type, line count, paper size, logo flag, duration and exception
  class only.
- Paths: no storage path, binary path or raw payload is returned to the browser.

## Regression testing

```text
Pest — every suite, executed in five sequential chunks:
  tests/Unit                                              229 passed,  923 assertions
  Admin + Advertising + AiDiscoverability + Entitlements  192 passed, 1868 assertions
  Feature/Http + Feature/Services                          72 passed,  415 assertions
  Feature top level (A–P)                                 158 passed, 2090 assertions
  Feature top level (Real*, Tool*, security, sync)         81 passed,  963 assertions
  -------------------------------------------------------------------------------------
  Total                                                   732 passed, 6259 assertions

JavaScript:   node --test "tests/JavaScript/*.test.ts"      75 passed
TypeScript:   pnpm exec tsc --noEmit                       2 pre-existing errors only
Build:        pnpm build                                   client + SSR passed
Pint:         vendor/bin/pint --dirty --format agent       passed
Routes:       php artisan route:list --path=documents      3 routes verified
```

A single combined `php artisan test --compact` run also completed earlier: 731 of 732
passed and surfaced one stale source-assertion in `DocumentGeneratorsTest` (it expected
`calculate(document)` while the preview now calls `calculate(document, {allowZeroTotal:
true})`). The assertion was corrected and is included in the final chunk results above.
Later monolithic runs were killed by the 60-minute command timeout on this Windows host,
which is why the final evidence is the five sequential chunk runs that execute every test
file in the suite.

TypeScript baseline: the only errors are the two pre-existing
`resources/js/pages/admin/ai-visibility.tsx` errors (`Property 'path' does not exist on type
'Referral'`). No new TypeScript errors were introduced.

## Production verification checklist

Not executed here (no production deployment or credentials). Run on production:

1. Open each tool as a guest and confirm the page loads over HTTPS.
2. Create a document with multiple line items.
3. Change tax and discount and confirm totals update.
4. Change currency and confirm the symbol and precision.
5. Upload a logo and confirm it appears in the PDF.
6. Switch templates and paper size.
7. Preview the document.
8. Download the PDF and open it.
9. Verify totals and layout against the on-screen values.
10. Confirm the temporary operation is removed after expiry (or manually inspect
    `storage/app/private/tools`).
11. Watch memory and CPU during a five-request burst and confirm the VPS limits hold.

## Resource usage observations

- One synchronous Python process per export; no queue, worker or extra service.
- Limits: 20 pages, 100 line items, 256 KB payload, 4 MB logo, 100 MB output, five renders
  per minute.
- A one-page document is roughly 700 KB because the full DejaVu faces are embedded.
- Export time on the local machine is roughly 0.5–1.5 seconds for one page and a few
  seconds for a 60-line multi-page invoice.

## Remaining limitations

- Production verification and production resource measurement are outstanding.
- No automatic production deployment is enabled or implied by this record.
- The HTML preview approximates pagination; the PDF is authoritative.
- Full font embedding inflates PDF size; subsetting is a future optimisation.
- No CJK/Arabic shaping; unsupported characters are rejected.
- Font selection is not user-configurable beyond the bundled family.
- Thermal receipt widths are not supported.
- No payment collection, e-signature, reminders or saved clients.
