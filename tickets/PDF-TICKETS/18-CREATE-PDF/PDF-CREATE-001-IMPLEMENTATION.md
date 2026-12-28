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

## Settings tab, floating toolbar and direct typing (2026-12-28)

- **Sidebar tabs:** Added `Document` / `Settings` tabs to the Create PDF sidebar using the pill-style tab treatment (white active tab on a light track). `Document` keeps the document name and document summary; `Settings` now hosts the Properties inspector (page size, orientation, selection hint, and selected element controls).
- **Properties moved out of the workspace:** Removed the third workspace column and the free-standing `CreatePdfInspector` aside so the canvas uses the full workspace width. Selecting an element automatically switches the sidebar to `Settings`, and `New task` returns to `Document`.
- **Toolbar parity:** Restyled `CreatePdfToolbar` as the same centered floating white pill toolbar used by Merge, Split, Rotate, Page Numbers and Watermark: `role="toolbar"`, `Page N of M` scope pill, icon-only buttons with tooltips, undo/redo, zoom out/in, and the More popover. Layouts is now an icon-only popover trigger in the same toolbar. Preserved insert-tool promotion, pinning, frequency preferences, snap toggle, delete selected and fit to width.
- **Default editable layout:** Added a new `Document` predefined layout (title, date, divider, editable body) and `DEFAULT_PDF_LAYOUT`. New documents, reset tasks, newly added pages, single-page delete resets and deleted-only pages start with this layout; `Blank page` remains available in Layouts. Changing Layouts replaces the page contents and can be undone.
- **Type directly on the page:** Clicking any text element (text, date or time) now enters inline editing immediately, while dragging beyond a small pointer threshold still moves the element. Placeholder text is selected on focus so typing replaces it directly. The blank-page fallback copy now points to Layouts and toolbar insertion.
- **Tests:** Updated `tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php` source assertions for the sidebar tabs, Settings inspector placement, floating toolbar, default layout and direct typing behavior.

Verification on 2026-12-28:

- `pnpm run build` and `pnpm exec tsc --noEmit` passed.
- `php artisan test --compact tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php` passed: 17 tests, 153 assertions.
- Headless Chrome verified: Document/Settings tabs, Settings showing Properties (page size + orientation + hint), single-click title entering a focused textarea and typing replacing `Document title` with `Quarterly Report`, auto-switching to selected-element properties, switching to `Blank page` (`1 page · 0 elements`) and undoing back to the Document layout, dragging the title moving it 30px without entering edit mode, and zero console/page errors.

## Caret editing, multiple titles and compact page rail (2026-12-28)

- **Caret-based direct editing instead of select-all replacement:** Clicking an existing text element now places the caret at the clicked position using the browser's caret hit-test and normal text selection (no forced select-all), so users can edit part of a title, insert text, or select text to replace. Newly inserted text boxes still select their initial placeholder (`Text`) so typing immediately replaces it.
- **Formatting and multiple titles:** Sidebar Settings continues to format the selected text box (font size, bold, italic, alignment, color, opacity, layer) and now notes that formatting applies to the current text box and another title/text box can be added from the toolbar. The toolbar's Text button is labeled `Add text or title`, each added text box is independently editable/formattable, and layouts with multiple headings (e.g. Report) continue to edit each text element independently.
- **Escape exits editing cleanly:** Pressing Escape while editing or selected deselects and exits inline editing.
- **Compact page rail placement:** Moved the page rail / Add page column inside the canvas host next to the page canvas instead of a separate far-left grid column, with reserved-width scaling so the rail stays ~12px from the ruler and ~32px from the page edge at desktop widths. On smaller screens the rail stays as a horizontal strip above the canvas.

Verification on 2026-12-28:

- `pnpm run build`, `pnpm exec tsc --noEmit` and Laravel Pint passed.
- `php artisan test --compact tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php` passed: 17 tests, 163 assertions.
- Headless Chrome verified: rail-to-ruler gap 12px (rail-to-page 32px), caret placement at clicked index 4 with typing inserting mid-title (`Docu 2026ment title`) instead of replacing all, Escape exiting editing, adding a second title via `Add text or title` (`Text` selected, typing replaces placeholder), formatting the second title Bold (computed weight 700) without affecting the first title, and zero console/page errors.

## Rich-text document flow, sidebar tools and centered canvas (2026-12-28)

- **Replaced block-based text with a Word/Google Docs-style rich-text flow editor:**
  - Each page now stores a rich-text document body (`body?: string`) rendered in a contenteditable paper surface; typing flows naturally, wraps, and creates paragraphs with Enter instead of inserting and dragging absolute text boxes.
  - Default text style paragraphs: Title, Subtitle, Heading, Body and Small, selectable from the sidebar. Pressing Enter after a Title/Heading starts a normal Body paragraph, so multiple titles are created by adding a paragraph and choosing Title/Heading.
  - Sidebar Settings includes text formatting for the selection or current paragraph: text style, font size, Bold, Italic, alignment and text color. Partial selections can be bold, italic, colored, or resized independently.
  - Flow text is compiled client-side to positioned single-line Helvetica text elements on submit/validation, so the existing PDF generation pipeline, private download flow and server validation remain compatible. Legacy drafts containing text blocks are migrated into flow paragraphs.
  - Removed the old block text insertion tools (Text/Date/Time/Add text or title). Images, shapes, highlights, blackouts and checks remain optional positioned overlays.
- **Moved toolbar tools into the sidebar:**
  - Page layout selector moved to the Document tab (`Page layout` select with description; applies to the active page and is undoable).
  - Image insertion moved to the Document tab (`Image` section with `Add image`).
  - Text formatting (style, font size, bold/italic, alignment, color) lives in Settings.
  - Toolbar is now the compact floating toolbar: `Page N of M`, optional promoted non-text insert tools, Undo, Redo, Zoom out/in and More (insert shapes/annotations, Snap guides, Delete selected, Fit to width).
  - Document summary now shows `Words` instead of block `Elements`.
- **Centered canvas while keeping the page rail adjacent:** the page paper is centered in the workspace (`pageCenterOffset: 0` at 1280/1440 desktop widths) with the page rail/add page controls positioned directly to its left (12px rail-to-ruler / 32px rail-to-page). Below the `xl` breakpoint the page rail becomes a horizontal strip above the centered canvas.

Verification on 2026-12-28:

- `pnpm run build`, `pnpm exec tsc --noEmit` and Laravel Pint passed.
- `php artisan test --compact tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php` passed: 17 tests, 182 assertions.
- Headless Chrome verified: initial flow document renders; typing edits the clicked location; Enter creates a Body paragraph after a Title; partial word selection gets Bold + red color; text style selection changes a paragraph to Title (28px/700); Center alignment applies; Page layout select applies Title page and Undo restores the previous content; Add page + typing works on page 2; typing undo/redo works via Ctrl+Z and toolbar Redo; font size selection wraps selected text in a `14px` inline span; desktop page center offset = 0 with rail 32px from the page; no console/page errors.
- Downloaded the edited 2-page document through the real UI/server pipeline: generated `untitled-document.pdf` (`2 pages · 3.32 KB`) successfully.
- Initial limitations from that iteration (superseded by the automatic pagination work below): text flowed within each page with manual pages, and images/shapes/annotations remained independently positioned overlays.

## Footer badge, leaner sidebar, compact canvas, and automatic pagination (2026-12-28)

- **Footer**: Added the Twelve Tools badge link (`https://twelve.tools/badge0-white.svg`, `Featured on Twelve Tools`, 148x40) beside the Benchly Labs footer logo.
- **Sidebar cleanup**:
  - Removed repeated/helper copy from the Document tab: document-name usage note, layout description and "Applies to Page", image helper text, and the generated-PDF note.
  - Removed Text Formatting helper paragraphs and the status note.
  - Removed the Image section from the sidebar and restored **Add image** to the floating toolbar.
  - Shortened the page-settings hint and image property note.
  - Redesigned the sidebar scroll area with a thin, hover-revealed scrollbar (`.tool-sidebar-scroll`, WebKit + Firefox styling) and stable gutter.
- **Compact canvas background**: Reduced the gray editor card so it wraps only the canvas/paper (measured ~699px inside a ~945px workspace at 1440px) while the page paper remains centered (`pageCenterOffset: 0`) and the page rail stays attached to the left of the card.
- **Automatic cross-page reflow (Word/Google Docs-style pagination)**:
  - Added measurement-aware overflow detection and split logic to the flow editor. When text exceeds the page content area, overflowing lines/blocks move to the next page, creating pages automatically (up to the configured max page limit) and preserving the caret relative to the moved text.
  - Cascading overflow carries content through subsequent pages automatically.
  - Deleting/shortening content pulls text back from the next page line-by-line/block-by-block; empty trailing/adjacent text-only pages are removed automatically.
  - Floating overlay elements near the overflow boundary migrate to the next page with the overflowing content instead of being stranded; images/shapes/highlights/blackouts remain freely positioned floating objects like Word shapes.
  - Reflow is deferred to an animation frame and accounts for contenteditable scroll offset so long insertions split at the correct line.
- **Tests**: Updated `CreatePdfTest` source assertions for the new toolbar image action, removed helper copy, reflow functions, layout selector labels, and footer badge coverage in `BrandSystemTest`.

Verification on 2026-12-28:

- `pnpm run build`, `pnpm exec tsc --noEmit` and Laravel Pint passed.
- `php artisan test --compact tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php tests/Feature/BrandSystemTest.php` passed: 19 tests, 227 assertions.
- Headless Chrome verified: minimal sidebar copy, toolbar `Add image`, canvas card ~699px wide with page center offset 0, a 6,710-character insertion automatically split across three pages (3,072 / 3,400 / 268 rendered characters) with caret ending on page 3, and shrinking page 1 pulled lines back from page 2 automatically (page 1 grew from 8 to 3,145 characters while page 2 shrank to 265); no console/page errors.

## Workspace background token and toolbar formatting controls (2026-12-28)

- **Workspace background**: Added `.bg-workspace { background-color: #F5F5F5; }` in `resources/css/app.css` and switched the ToolWorkbench workspace/main panel backgrounds from `bg-(--background)` to `bg-workspace`.
- **Formatting in the toolbar**: Added compact text-formatting controls to the floating Create PDF toolbar wired to the same flow editor actions and active format state as the Settings sidebar:
  - Text style select (Title/Subtitle/Heading/Body/Small).
  - Font size select.
  - Bold and Italic toggle buttons with active states.
  - Align left / Align center / Align right toggle buttons.
  - Text color popover palette with current-color swatch.
  - Formatting controls disable while a non-text floating element is selected.

Verification on 2026-12-28:

- `pnpm run build`, `pnpm exec tsc --noEmit`, and Laravel Pint passed.
- `CreatePdfTest` + `BrandSystemTest`: 19 tests, 252 assertions passed.
- Headless Chrome verified: workspace computed background `rgb(245, 245, 245)`, toolbar labels include Text style, Font size, Bold, Italic, Align left/center/right, and Text color; selecting text and using toolbar Bold produced `<span style="font-weight: bold;">`, toolbar Center set the paragraph alignment, and toolbar Text color applied red `rgb(220, 38, 38)`; no console errors.

## Google Fonts and document headers/footers (2026-12-28)

- **Self-hosted Google Fonts**:
  - Downloaded full static TTF files (Regular, Bold, Italic, Bold Italic) for **Inter**, **Lora**, and **JetBrains Mono** from Google Fonts (instanced from the official variable fonts) into `public/fonts/google/{family}/`, with each family's OFL license.
  - Added `@font-face` rules and `data-font-family` utility styles in `app.css`.
  - Added `resources/scripts/generate_pdf_font_metrics.py` and generated `resources/js/lib/pdf-font-metrics.json` for client layout/pagination width calculations.
  - Extended `config/pdf.php` font catalog, `CreatePdfDocument` validation, `PythonPdfDocumentComposer` font-catalog passing, and `create_pdf.py` to embed TrueType fonts via `document_font.py` (Type0/CIDFontType2 + ToUnicode) with per-style faces.
  - Added **Font** selectors to the toolbar and Settings formatting; supports selection/paragraph font changes and extended Latin validation for embedded fonts.
- **Document headers and footers**:
  - Added document-level header/footer config with left/center/right zones, `{page}`, `{pages}`, `{title}`, `{date}` tokens, and different-first-page support.
  - Added both **inline editing** on the page header/footer bands and **sidebar controls** in the Document tab, including token insertion buttons.
  - Added JPEG/PNG image/logo upload for the left zone (replaces left text) with replace/remove controls; image elements are embedded in the generated PDF.
  - Added live resolved previews on the canvas and page-rail thumbnails; compiled decoration elements per page into `toServerDocument` and `validateDocument`.
  - Header/footer settings persist in drafts (image references are cleared safely when drafts are restored without image blobs).
- **Tests**: Extended `CreatePdfDocumentTest` and `CreatePdfTest` source assertions; added a real embedded-font PDF test to `RealCreatePdfTest`.

Verification on 2026-12-28:

- `pnpm run build`, `pnpm exec tsc --noEmit`, and Laravel Pint passed.
- `CreatePdfTest` + `CreatePdfDocumentTest` + `RealCreatePdfTest` + `BrandSystemTest`: 44 tests, 395 assertions passed.
- Direct Python render test embedded all three Google font families with extended Latin text and produced a valid PDF (~296 KB).
- Headless Chrome verified: toolbar Font selector applied `data-font-family="inter"` to selected text; inline header editing accepted `Doc {page} of {pages}` and displayed resolved `Doc 1 of 2` on page 1 and `Doc 2 of 2` on auto/added page 2; sidebar Header & Footer section showed zones, token buttons and different-first-page option; two-page PDF downloaded successfully through the real server pipeline; no console errors.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
