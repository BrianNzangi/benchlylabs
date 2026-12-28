# PDF-CREATE-001 — Implementation Record

## Status

Completed on 2026-11-17.

`/pdf/create` is operational as a blank-document PDF editor. Users can add text, highlights, blackouts, rectangles, ellipses, lines, checkmarks, dates, times, and images across multiple pages, then generate and download a native PDF through private temporary storage.

## Delivered Scope

- Text with Helvetica regular/bold/italic/bold-italic, Latin-1/WinAnsi characters, wrapping, alignment, color, size, line height, and opacity.
- Highlight and blackout annotations.
- Rectangle, ellipse, and line shapes with fill, stroke, stroke width, and opacity.
- Vector checkmark.
- Date and time elements inserted client-side as safe text.
- JPEG/PNG image upload, server-side normalization, and embedding.
- A4/US Letter, portrait/landscape, single page size per document.
- Page add, duplicate, delete, and reorder.
- Drag, resize, z-order changes, undo/redo, zoom, keyboard deletion and nudging, and inline text editing.
- Editable document name and sanitized download filename.
- Local draft autosave/restore. Restored drafts intentionally drop image elements because browser `File` objects cannot be serialized.
- Result state with page/element/image metrics, secure download, expiry note, and "Create another PDF".
- One top ad plus one dismissible floating interstitial; no vertical rail, result ad, or supporting inline ad on this page.

## Architecture

```text
GET /pdf/create
→ Inertia editor (React state + localStorage draft)
→ POST /pdf/create (document JSON + optional images)
→ CreatePdfRequest
→ CreatePdfDocument strict validation
→ GeneratePdfDocument
→ private ToolOperation
→ PythonPdfDocumentComposer
→ resources/scripts/create_pdf.py (pikepdf + Pillow)
→ PdfInspector/qpdf validation
→ ToolDownload
```

- Coordinates are PDF points from the page top-left. PHP validates and normalizes them; the Python renderer converts to PDF bottom-left coordinates.
- The editor's wrapping uses the same Helvetica width table and greedy wrapping algorithm as the Python renderer, so preview and output break in the same places.
- `CreatePdfDocument` centralizes schema, page, element, text, color, opacity, geometry, and image-index validation.
- Images are checked by detected type, dimensions, and pixel count in PHP, then decoded, EXIF-transposed, flattened onto white, and re-encoded as JPEG by Pillow. Raw upload bytes are never embedded.
- The Python renderer creates one native PDF page per model page with Helvetica Type 1 resources, per-page ExtGState opacity dictionaries, and JPEG image XObjects. No pages are rasterized.
- `ToolOperationManager` supplies private operation storage, processing markers, analytics lifecycle, secure download tokens, and failure cleanup.

## Security Decisions

- No raw PDF operators, content streams, file paths, binary names, or process flags are accepted from the browser.
- Element types, fonts, colors, alignments, numeric ranges, page bounds, text character set, page count, element count, and image references are allowlisted and bounded.
- Text is decoded with strict JSON parsing and encoded as PDF literals with backslash/parenthesis escaping before WinAnsi encoding. The Python script revalidates page count, element count, text length, element type, opacity, and image references.
- JPEG/PNG uploads are validated by `getimagesize()` and `finfo`, with per-image and aggregate pixel caps. SVG/GIF/WebP, corrupt, truncated, and oversized images are rejected.
- The document payload is limited to 1 MB, output to 100 MB, processing to 60 seconds, and creation to five requests per minute per IP.
- Documents and images use the private `tools` disk and the existing tokenized download route with `application/pdf`, `private, no-store`, and `nosniff` headers.
- Logs and analytics contain only operation IDs, counts, tool key, duration, and failure category. Document text, names, and image bytes are never logged or sent to analytics.
- Failures delete the whole operation directory; no download capability is issued.

## Important Files

Backend:

```text
app/Support/Tools/ToolRegistry.php
app/Http/Controllers/PublicPageController.php
routes/web.php
app/Http/Requests/Tools/Pdf/CreatePdfRequest.php
app/Http/Controllers/Tools/Pdf/CreatePdfController.php
app/Support/Pdf/CreatePdfDocument.php
app/Support/Pdf/Exceptions/InvalidCreatePdfDocumentException.php
app/Contracts/Pdf/PdfDocumentComposer.php
app/Services/Pdf/PythonPdfDocumentComposer.php
app/Services/Pdf/PdfDocumentComposeResult.php
app/Services/Pdf/CreatePdfResult.php
app/Services/Pdf/RasterImageInspector.php
app/Services/Pdf/RasterImageInspection.php
app/Actions/Tools/Pdf/GeneratePdfDocument.php
app/Services/Tools/ToolOperation.php
app/Services/Tools/ToolOperationManager.php
app/Providers/AppServiceProvider.php
config/pdf.php
config/tools.php
.env.example
resources/scripts/create_pdf.py
resources/scripts/pdf_text_overlay.py
docs/pdf-processing.md
```

Frontend:

```text
resources/js/pages/tools/pdf/create.tsx
resources/js/hooks/use-pdf-document-editor.ts
resources/js/lib/pdf-editor-model.ts
resources/js/components/tools/pdf/create-pdf-toolbar.tsx
resources/js/components/tools/pdf/create-pdf-page-rail.tsx
resources/js/components/tools/pdf/create-pdf-canvas.tsx
resources/js/components/tools/pdf/create-pdf-element.tsx
resources/js/components/tools/pdf/create-pdf-inspector.tsx
resources/js/components/ads/ad-slot.tsx
resources/js/components/ads/floating-interstitial.tsx
resources/js/components/tools/tool-workbench.tsx
resources/js/components/tools/tool-icon.tsx
resources/js/types/index.ts
```

Tests:

```text
tests/Unit/Support/Pdf/CreatePdfDocumentTest.php
tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php
tests/Feature/RealCreatePdfTest.php
```

Updated expectations:

```text
tests/Unit/ToolRegistryTest.php
tests/Feature/PublicPagesTest.php
tests/Feature/FeaturedToolsTest.php
tests/Feature/CategoryDiscoveryTest.php
tests/Feature/NavigationMenuTest.php
tests/Feature/FoundationConfigurationTest.php
```

## Routes and Configuration

```text
GET  /pdf/create   → tools/pdf/create
POST /pdf/create   → CreatePdfController (throttle:pdf-create-document)
```

New rate limiter:

```text
pdf-create-document = PDF_CREATE_RATE_LIMIT (default 5/minute per IP)
```

New `config/pdf.php` → `create` keys:

```text
PDF_CREATE_PYTHON (falls back to PDF_PAGE_NUMBERS_PYTHON)
PDF_CREATE_TIMEOUT=60
PDF_CREATE_MAX_PAGES=20
PDF_CREATE_MAX_ELEMENTS_PER_PAGE=100
PDF_CREATE_MAX_ELEMENTS=500
PDF_CREATE_MAX_TEXT_LENGTH=2000
PDF_CREATE_MAX_IMAGES=10
PDF_CREATE_MAX_IMAGE_SIZE_MB=10
PDF_CREATE_MAX_IMAGE_WIDTH=10000
PDF_CREATE_MAX_IMAGE_HEIGHT=10000
PDF_CREATE_MAX_IMAGE_PIXELS=40000000
PDF_CREATE_MAX_TOTAL_IMAGE_PIXELS=100000000
PDF_CREATE_MAX_PAYLOAD_BYTES=1048576
PDF_CREATE_MAX_OUTPUT_SIZE_MB=100
PDF_CREATE_MAX_NAME_LENGTH=80
```

Font and color allowlists, page sizes, highlight/blackout colors, and the editor font-size list are also centralized in `config/pdf.php` and exposed to the frontend through Inertia limits.

## Environment and Production Requirements

- Provide a Python 3 runtime with `pikepdf` 10.16.0 and `Pillow` installed, then set `PDF_CREATE_PYTHON` to its absolute interpreter path. It falls back to `PDF_PAGE_NUMBERS_PYTHON`.
- Keep `qpdf` installed and configured through `PDF_QPDF_BINARY`.
- Ensure the PHP user can read/write/delete `storage/app/private/tools`.
- Run `php artisan schedule:run` every minute for the existing `tools:cleanup` task.
- Raise `upload_max_filesize`, `post_max_size`, web-server, and proxy body limits to cover up to ten 10 MB images plus the 1 MB JSON payload and multipart overhead.
- Ads must be enabled, consent granted where required, and a `tool-interstitial` managed/AdSense creative configured for the floating card to render.
- The local verification runtime used `C:\Users\Nzzangi\AppData\Local\BenchlyLabs\pdf-to-word\venv\Scripts\python.exe`; production paths remain environment-specific.

## Verification

Focused create PDF suite:

```text
tests/Unit/Support/Pdf/CreatePdfDocumentTest.php
tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php
tests/Feature/RealCreatePdfTest.php

37 tests passed
191 assertions
```

Full suite:

```text
460 tests passed
3,196 assertions
```

Other checks:

```text
Pint:              passed
TypeScript:        passed
Vite production build: passed
Python compilation: passed (create_pdf.py, pdf_text_overlay.py)
Route list:        POST /pdf/create verified
Sitemap:           /pdf/create verified
Tool registry:     16 enabled / 13 featured / Edit group updated
qpdf output check: passed on browser-generated PDF
```

Real generation test creates a two-page PDF with text, accents, rectangle, ellipse, line, check, highlight, blackout, image, date, and a second page. It verifies qpdf validity/encryption/page count, Poppler rendering at A4 dimensions, and mutool text extraction of the expected strings.

## Browser QA

Performed with headless Chrome and the Chrome DevTools Protocol against `http://benchlylabs.test/pdf/create`.

Verified:

```text
desktop 1600×1200 and emulated mobile 390×844
text insertion and inline editing
rectangle, check, highlight, date, and image insertion
image file upload
add page, page switch, delete page
undo, redo
zoom out
portrait/landscape switch
document rename
top ad and floating interstitial rendered; rail, result, and inline ads absent
no console errors, warnings, or page exceptions
```

End-to-end download:

```text
HTTP 200
Content-Type: application/pdf
Content-Disposition: attachment; filename=browser-qa-document.pdf
Signature: %PDF-
Size: 21,987 bytes
Pages: 2
qpdf: no syntax or stream encoding errors; unencrypted
```

Poppler rendered the browser-generated PDF and the visible text, rectangle, checkmark, highlight, image, and layout matched the editor.

Browser QA was headless only; no physical-device fingerprinting or screen-reader session was performed.

## Preservation and Limitations

- Text uses the Helvetica base-14 family only. Times and Courier were intentionally deferred so client wrapping and server rendering share one exact metric table. Printable Latin-1 and common WinAnsi punctuation are supported; arbitrary Unicode, emoji, and custom fonts are not.
- Dates and times are plain text values generated in the browser; the server does not substitute a clock.
- Transparent PNG pixels are composited onto white before JPEG embedding.
- All images are re-encoded to JPEG at quality 90, which may reduce quality versus the original.
- One page size applies to the whole document. Changing page size/orientation clamps elements into the new bounds rather than scaling the layout.
- Images are uploaded only when the user downloads, so they are not included in localStorage drafts. Restoring a draft removes image elements and shows a notice.
- Freehand signatures, existing-PDF import, rich text runs, tables, headers/footers, and automatic flow layout are not implemented.
- The floating interstitial is session-capped, appears only after the editor becomes idle following the first edit, and is hidden while an element is selected or text is being edited.
- No new PHP, JavaScript, or Python dependency was installed; the feature uses the existing pikepdf/Pillow runtime and qpdf.

## Deviations

- The ticket listed Times/Courier as possible base fonts; delivery uses the Helvetica family only for metric parity and predictable wrapping.
- Blank pages are allowed (0 elements per page), while the original draft limit text described 1–100.
- `PdfDocumentComposer::version()` is available for diagnostics but no health-check UI was added.
- The floating interstitial is a dismissible corner card, not a full-page modal. It never traps focus or locks scrolling.

## Ad Delivery Revision — 2026-11-17

The ad layout was revised after the initial delivery to improve editor usability.

### Delivered changes

- Added the `tool-interstitial` placement with a 250 px minimum height. It is available to managed ads and AdSense slot settings through the existing `AdPlacement` configuration.
- Added `resources/js/components/ads/floating-interstitial.tsx`, a dismissible, non-modal corner card.
- Added a `card` variant and optional label control to `AdSlot`.
- Added a `showResultAd` option to `ToolWorkbench` (default `true` for existing tools).
- `/pdf/create` now renders only:
  - the shared `tool-top` ad,
  - the `tool-interstitial` card.
- Removed the `tool-right` rail, the `content-inline` ad, and the `tool-result` ad from this page.

### Behavior

```text
position:   fixed bottom-right on desktop, bottom-inset on mobile
delay:      7 seconds after the editor becomes idle following the first edit
visibility: hidden while an element is selected or text is being edited
            hidden during upload/processing and on the result state
frequency:  shown at most once per browser session
dismissal:  close button or Escape, stored in sessionStorage per placement
consent:    hidden until consent is granted when required
access:     role="complementary"; no backdrop, focus trap, or scroll lock
```

Image creatives are capped at 280 px high and the card at 360 px to avoid covering the canvas or inspector for long vertical banners.

### Files changed

```text
config/advertising.php
resources/js/components/ads/ad-slot.tsx
resources/js/components/ads/floating-interstitial.tsx
resources/js/components/tools/tool-workbench.tsx
resources/js/pages/tools/pdf/create.tsx
tests/Feature/FoundationConfigurationTest.php
tests/Feature/Admin/AdSettingsTest.php
tests/Feature/Admin/AdvertisementManagementTest.php
tests/Feature/ToolWorkbenchTest.php
tests/Feature/Advertising/AdResolutionTest.php
tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php
```

### Verification

Focused ad/create suite:

```text
52 tests passed
490 assertions
```

Full suite:

```text
460 tests passed
3,196 assertions
```

Headless Chrome QA with a temporary `tool-interstitial` managed creative:

```text
top ad:                1
tool-right:            0
tool-result:           0
content-inline:        0
card before edit:      hidden
card after edit:       appeared after delay
card role/label:       complementary / Sponsored message
desktop card:          320 × 300 px, bottom-right
mobile card:           366 × 300 px, within the 390 px viewport
card on selection:     hidden
card after deselect:   stayed hidden for the session
close button:          present and dismissed the card
session dismissal:     sessionStorage key set; card did not return after reload
console/page errors:   none
```

The temporary QA advertisement was removed after verification.

## Alignment and Layout Revision — 2026-11-17

Added editor alignment aids and predefined page layouts.

### Delivered changes

- Added `resources/js/components/tools/pdf/create-pdf-ruler.tsx` with horizontal and vertical inch rulers, quarter-inch ticks, inch labels, and a page-centre marker.
- Added 4-point alignment snapping while dragging:
  - targets the page centre,
  - targets other elements' left/centre/right and top/centre/bottom edges,
  - shows dashed vertical/horizontal guides during the drag,
  - can be disabled with the new Snap toolbar toggle.
- Added `resources/js/components/tools/pdf/create-pdf-layout-picker.tsx` with seven layouts:
  - Blank page
  - Title page
  - Report
  - Two columns
  - Letter
  - Checklist
  - Invoice
- Applying a layout replaces the current page content and is recorded in undo history. All generated text, lines, and checkmarks remain fully editable.
- Layouts use only the existing validated element model; no new server fields, routes, or dependencies were added.
- `clampElement` now preserves zero-height line elements so layout divider lines remain horizontal.

### Files changed

```text
resources/js/components/tools/pdf/create-pdf-ruler.tsx
resources/js/components/tools/pdf/create-pdf-layout-picker.tsx
resources/js/components/tools/pdf/create-pdf-canvas.tsx
resources/js/components/tools/pdf/create-pdf-toolbar.tsx
resources/js/hooks/use-pdf-document-editor.ts
resources/js/lib/pdf-editor-model.ts
resources/js/pages/tools/pdf/create.tsx
tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php
```

### Verification

```text
Focused create PDF tests: 16 passed, 124 assertions
Full suite:                461 passed, 3,214 assertions
TypeScript:                passed
Vite production build:     passed
Pint:                      passed
```

Headless Chrome QA against the production build:

```text
horizontal ruler:       rendered, 0"–8" labels
vertical ruler:         rendered, 0"–11" labels
snap guide while drag:  visible
snap guide after drop:  removed
snap disabled:          no guide shown
layouts applied:        Title page (4 elements)
                        Report (9 elements)
                        Two columns (6 elements)
                        Letter (8 elements)
                        Checklist (17 elements)
                        Invoice (20 elements)
pages generated:        6
download:               HTTP 200, %PDF-, 14,369 bytes
mobile 390px:           rulers, layouts, and snap controls present; no horizontal overflow; canvas width 276 px
console/page errors:    none
```

The downloaded six-page PDF passed server-side validation, proving every layout's element geometry, colors, text, checkmarks, and divider lines are accepted by the existing document model and Python renderer.

### Limitations

- Snap guides apply while moving elements, not while resizing.
- Rulers use inches only; there is no centimetre toggle.
- Layouts are fixed starting points and do not include images or user branding.
- Applying a layout replaces the current page rather than appending a new page; undo restores the previous content.

## Toolbar Overflow and Persistence Revision — 2026-11-17

Replaced the horizontally scrolling create toolbar with a fixed primary row and a More menu.

### Delivered changes

- Added `resources/js/hooks/use-media-query.ts` for responsive toolbar slots.
- Added `resources/js/hooks/use-pdf-toolbar-preferences.ts`:
  - versioned localStorage key `benchly.create-pdf.toolbar.v1`,
  - usage counts,
  - pinned tools,
  - suppressed tools,
  - three-use promotion threshold.
- Added `resources/js/components/tools/pdf/create-pdf-toolbar.tsx` refactor:
  - fixed primary row: Select, Text, Image, Layouts, Undo, Redo, More,
  - desktop zoom control,
  - responsive promoted slots: 0 mobile, 1 tablet, 2 desktop, 3 wide,
  - frequency-ordered More menu,
  - pin/unpin controls,
  - “In toolbar” management section with remove controls,
  - Snap, Delete, Fit, and mobile zoom actions in More.
- Added `toolbarScroll` to `ToolWorkbench` and a `scroll` option to `ToolToolbar`. The create page passes `toolbarScroll={false}`; other tools keep scrolling behavior.
- No more horizontal overflow on the create toolbar.

### Files changed

```text
resources/js/components/tools/pdf/create-pdf-toolbar.tsx
resources/js/components/tools/tool-toolbar.tsx
resources/js/components/tools/tool-workbench.tsx
resources/js/hooks/use-media-query.ts
resources/js/hooks/use-pdf-toolbar-preferences.ts
resources/js/pages/tools/pdf/create.tsx
tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php
```

### Verification

```text
Focused create/toolbar tests: 20 passed, 175 assertions
Full suite:                    462 passed, 3,229 assertions
TypeScript:                    passed
Vite production build:         passed
Pint:                          passed
```

Headless Chrome QA against the production build:

```text
1600 px:  toolbar scrollWidth === clientWidth (1216)
1024 px:  no overflow (945 / 945)
 768 px:  no overflow (705 / 705)
 360 px:  no overflow (328 / 328)
More menu: opens with tools, actions, management, and mobile zoom sections
Highlight used 3×: promoted into primary toolbar
reload: Highlight remains promoted; localStorage usage persisted
Pin Check: appears in primary toolbar
Remove Check: removed from primary; suppressed state persisted
More ordering: frequent section shows Date by usage
Layout regression: Report applied with 9 elements
console/page errors: none
```

### Limitations

- Frequency and pin preferences are local to the browser profile; they are not tied to accounts or synchronized across devices.
- Promotion slots are responsive and capped; a pinned tool may remain in More on narrower screens until space is available.
- Pin management is available inside More rather than directly on primary toolbar buttons.
- Toolbar counts are best effort if localStorage is unavailable.

## Workspace/sidebar refactor (2026-12-27)

- Moved Create PDF into the shared workbench workspace layout:
  - Added the Apps rail + `ToolSidebar` with primary `Download PDF`, secondary `New task`, a `Document name` section (`.pdf` suffix), and a `Document` summary (pages, elements, page size, orientation, export note).
  - Added a shared `ToolWorkspaceHeader` showing document stats, busy/download actions, cancel, and New task.
  - Moved `CreatePdfToolbar` out of the global top header into a rounded workspace toolbar card directly above the editor grid.
  - Removed the old top-header Reset/Download `actions` and `toolbar` props from this page; the page now uses `app`, `sidebar`, `workspaceHeader`, `formId="create-pdf-form"`, and `onSubmit={submit}` on `ToolWorkbench`.
  - Removed the nested page-owned `<form>` because `ToolWorkbench` now owns the form wrapper; the hidden image input remains outside it.
  - Added result-sidebar handling (`ToolResultSidebar`) with Keep editing / New task / Delete my files, while keeping inline `ToolProgressPanel` and workflow actions.
  - Moved the draft-restored notice above the workspace toolbar.

Verification on 2026-12-27:

- `pnpm run build` and `pnpm exec tsc --noEmit` passed.
- Create/controller test suite passed; only the pre-existing stale `ToolRolloutFoundationTest` "Open with" assertion failed (unrelated shared result-file-actions text change from another task).
- Headless Chrome verified `/pdf/create`: apps rail, sidebar (Download PDF / New task / Document name / Document summary), workspace header, toolbar inside `main`, page rail, canvas, and inspector all render in the new workspace layout.
