# PDF-CREATE-001 — Create PDF (Blank Document Editor)

## Objective

Add a new PDF tool that lets a visitor build a PDF document from scratch in the browser and download the generated file.

```text
Create PDF
GET /pdf/create
```

The editor is inspired by TinyWow's "Edit PDF" layout: a document canvas, a page thumbnail rail, a top formatting toolbar, zoom, undo, and download. It creates **new documents only**; it does not open or edit existing PDFs.

## MVP Scope

Supported content:

```text
single-line and multi-line text
highlight
blackout
rectangle
ellipse
line
checkmark
date text
time text
image (JPEG or PNG)
multiple pages
page add / duplicate / delete / reorder
drag, resize, reorder by z-index
undo / redo
zoom
document rename
download
horizontal and vertical rulers in inches
alignment snap guides while dragging
predefined page layouts
```

Not supported in this ticket:

```text
editing an existing PDF
freehand signature drawing
SVG / GIF / WebP image upload
arbitrary fonts or Unicode
rich text runs inside one text element
tables, headers, footers, automatic flowing layout
cloud save or accounts
```

## Architecture

Reuse the existing server-processing architecture:

```text
GET /pdf/create
        ↓
React editor (in-memory document model + localStorage draft)
        ↓
POST /pdf/create  (document JSON + optional images)
        ↓
CreatePdfRequest (top-level validation)
        ↓
CreatePdfDocument (strict model validation and normalization)
        ↓
GeneratePdfDocument action
        ↓
private ToolOperation (input images, work/document.json, output)
        ↓
PythonPdfDocumentComposer → resources/scripts/create_pdf.py (pikepdf + Pillow)
        ↓
PdfInspector + qpdf (valid, unencrypted, expected page count, bounded size)
        ↓
ToolDownload (private, no-store, nosniff)
        ↓
{name}.pdf
```

Screen 0 uses:

```text
server-side generation
pikepdf 10.16.0 (already approved/installed)
Pillow 12.3.0 (already installed in the configured runtime)
Helvetica base-14 font family (regular, bold, italic, bold italic) with WinAnsi encoding
```

No new PHP or npm dependency is introduced.

## Tool Registration

```text
id:             create-pdf
name:           Create PDF
slug:           create
category:       pdf
function group: edit
enabled:        true
featured:       true
icon:           FilePlus2
route:          /pdf/create
```

SEO title:

```text
Create PDF Online | Free PDF Maker | Benchly Labs
```

SEO description:

```text
Create a PDF from scratch with text, shapes, images, annotations and multiple pages. Download your PDF securely.
```

## Document Model

The client sends a JSON document string plus optional image files. Coordinates are in PDF points with a top-left origin; the server converts them to PDF bottom-left coordinates.

```json
{
  "name": "Untitled document",
  "pageSize": "a4",
  "orientation": "portrait",
  "pages": [
    {
      "elements": [
        {
          "type": "text",
          "x": 72,
          "y": 72,
          "width": 300,
          "height": 40,
          "text": "Hello",
          "fontFamily": "helvetica",
          "fontSize": 18,
          "bold": false,
          "italic": false,
          "color": "#111827",
          "align": "left",
          "lineHeight": 1.3,
          "opacity": 1
        },
        {
          "type": "image",
          "x": 72,
          "y": 160,
          "width": 240,
          "height": 120,
          "image": 0,
          "opacity": 1
        }
      ]
    }
  ]
}
```

Element types and required fields:

| Type | Fields |
| --- | --- |
| `text` | x, y, width, height, text, fontFamily, fontSize, bold, italic, color, align, lineHeight, opacity |
| `rectangle` | x, y, width, height, fill, stroke, strokeWidth, opacity |
| `ellipse` | x, y, width, height, fill, stroke, strokeWidth, opacity |
| `line` | x, y, width, height, stroke, strokeWidth, opacity (diagonal of the bounding box) |
| `highlight` | x, y, width, height, opacity (fixed translucent yellow) |
| `blackout` | x, y, width, height, opacity (fixed black) |
| `check` | x, y, width, height, stroke, strokeWidth, opacity (vector checkmark) |
| `date` | same as text, server keeps client-provided date text |
| `time` | same as text, server keeps client-provided time text |
| `image` | x, y, width, height, image index, opacity |

Page size:

```text
a4     = 595.276 × 841.89 pt (portrait base)
letter = 612 × 792 pt (portrait base)
```

Orientation swaps width and height. One page size applies to the whole document in v1.

## Validation and Limits

Server validation is authoritative. Unknown element types, unknown fields, out-of-range numbers, and unsupported characters are rejected with safe messages.

Initial limits (configurable):

```text
pages              1–20
elements per page  0–100 (blank pages are allowed)
elements total     500
text length        1–2,000 characters per text element
font size          6–96 pt
line height        1.0–2.0
opacity            0.05–1.0
stroke width       0.5–12 pt
coordinates        finite, within page bounds
images             max 10, JPEG or PNG, 10 MB each, 40 MP each, 100 MP total
JSON payload       max 1 MB
output             1 byte–100 MB
process timeout    60 seconds
rate limit         5 requests per minute per IP
filename           1–80 characters, sanitized to a safe download name
```

Text policy:

```text
printable Latin-1 only (WinAnsiEncoding)
no control characters
text is always escaped as a PDF literal
```

## Image Handling

- Accept JPEG and PNG only.
- Validate by detected image type, dimensions, and pixel count; ignore the client-provided MIME type and extension.
- Normalize through Pillow (convert to RGB, strip EXIF/metadata) before embedding.
- Store uploads in the private operation input directory.
- Reference images by array index in the document model; the server maps indices to the stored files.
- Reject SVG, GIF, WebP, malformed images, and decompression bombs.
- An image reference must point to an uploaded file; unused uploads are allowed but bounded.

## Flow

```text
GET /pdf/create
→ editor with one blank A4 portrait page

POST /pdf/create
→ top-level request validation
→ strict document validation
→ private operation
→ normalize images
→ generate PDF
→ validate output
→ flash createPdfResult
→ FileResult with download URL
```

There is no inspect stage because there is no source document. A processing capability is not required for a document the server has never stored.

## UI

- `AppLayout showHeader={false}` and `ToolWorkbench` with Reset and Download actions.
- Editable document name in the header area.
- Toolbar: Select, Text, Image, Layouts, Undo, Redo, zoom on desktop, and a More menu. The toolbar never scrolls horizontally.
- More menu: Highlight, Blackout, Rectangle, Ellipse, Line, Check, Date, Time, Snap, Delete, Fit, and zoom actions on small screens.
- Frequently used insert tools are promoted into the main toolbar after three uses; counts, pins, and manual suppressions persist in localStorage.
- More menu lists frequently used tools first and supports pin/unpin plus removing promoted tools from the toolbar.
- Page rail on the left: thumbnails, add page, duplicate, delete, reorder.
- Canvas in the center: white page with subtle shadow, scaled to fit; elements absolutely positioned and draggable/resizable; inline text editing on double click.
- Inspector: font family, size, bold, italic, alignment, color swatches, opacity, fill, stroke, stroke width.
- Mobile: page rail becomes a horizontal strip; inspector becomes a collapsible bottom panel.
- Keyboard: Delete/Backspace removes, arrow keys nudge (Shift = 10 pt), Cmd/Ctrl+Z undo, Cmd/Ctrl+Shift+Z or Ctrl+Y redo, Escape deselects.
- Persist the draft to localStorage; offer a visible restore/reset path.
- Result: `FileResult` with filename, size, page count, download button, expiry note, and "Create another PDF".
- Privacy notice: server-generated in private temporary storage, deleted after the configured TTL.
- Supporting content: "How to create a PDF" steps and existing ad placements.

## Toolbar Overflow and Persistence

```text
primary: Select, Text, Image, Layouts, Undo, Redo, More
desktop: compact zoom control remains in the primary toolbar
tablet: one promoted tool slot
desktop: two promoted tool slots
wide: three promoted tool slots
mobile: no promoted slots; all non-essential tools stay in More
```

- Promotion threshold: three recorded uses.
- Pinned tools take priority over auto-promoted tools.
- Unpinning a tool suppresses automatic promotion until it is pinned again.
- Persisted storage key: `benchly.create-pdf.toolbar.v1`.
- More menu ordering: frequent tools, remaining inserts, in-toolbar management, actions, and mobile zoom.
- No horizontal toolbar scrolling at any breakpoint.

## Rulers, Snap Guides and Layouts

The editor includes:

```text
horizontal and vertical rulers with quarter-inch ticks and inch labels
live page-centre marker
snap guides for page centre and other element edges/centres while dragging
Snap toggle in the toolbar
predefined layouts: Blank page, Title page, Report, Two columns, Letter, Checklist, Invoice
```

Layout behavior:

```text
applies to the current page
replaces the page content
recorded in undo history
all generated elements remain fully editable
available in portrait and landscape
```

Rulers are decorative (`aria-hidden`) and do not affect page content. Snap guides use a small 4-point threshold and are disabled when the Snap toggle is off.

## Ads

`/pdf/create` uses only two ad surfaces:

```text
top ad via ToolWorkbench (tool-top)
floating interstitial (tool-interstitial)
```

No vertical rail, result ad, or supporting inline ad is rendered on this page.

Floating interstitial rules:

```text
placement:        tool-interstitial (min height 250)
position:         fixed bottom-right on desktop, bottom-inset on mobile
appearance:       after the first edit, when the editor is idle (no selection or active text editing) and not processing/showing a result
dismissal:        close button or Escape; remembered for the browser session
consent:          hidden until ad consent is granted when consent is required
accessibility:    role="complementary", labelled close button, no backdrop, focus trap, or scroll lock
```

The `tool-right` placement remains available for other pages; it is not used by this tool.

## Security

```text
no raw PDF operators or content streams from the client
no file paths, binary names, or process arguments from the client
strict allowlists for element types, fonts, colors, and alignments
finite numeric bounds for every coordinate and style value
text escaped with the proven PDF literal encoder
images decoded and re-encoded, never embedded as raw upload bytes
private operation storage and secure token download
rate limiting and output size/time bounds
no document text, filenames, or image bytes in logs or analytics
failure removes the whole operation
```

## Analytics

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Safe properties only: `tool=create-pdf`, `page_count`, `element_count`, `image_count`, `duration`. Never text, filenames, or image data.

## Tests

Feature:

```text
GET /pdf/create renders the editor with configured limits
invalid/missing/oversized JSON is rejected
page, element, coordinate, font, color, opacity, and text limits are enforced
unsupported element types and unknown fields are rejected
non-Latin-1 text is rejected
SVG/GIF/WebP, fake, corrupt, and oversized images are rejected
image index references are validated
successful generation returns a private download with the expected filename and page count
unique generated filename is sanitized
rate limiting is applied
failure cleans up the operation and produces no download
```

Unit:

```text
document model normalization and top-left → bottom-left conversion
element and page factory defaults
composer argument safety and manifest parsing
Helvetica width/wrapping parity between client and server
```

Real integration (skipped when the configured runtime is unavailable):

```text
two-page PDF with text, rectangle, highlight, check, date, and image
qpdf inspection passes
page count matches
Poppler render succeeds
extracted text contains the expected strings
```

## Important Files

Backend:

```text
app/Support/Tools/ToolRegistry.php
app/Http/Controllers/PublicPageController.php
routes/web.php
app/Http/Requests/Tools/Pdf/CreatePdfRequest.php
app/Http/Controllers/Tools/Pdf/CreatePdfController.php
app/Support/Pdf/CreatePdfDocument.php
app/Support/Pdf/CreatePdfPage.php
app/Support/Pdf/CreatePdfElement.php
app/Contracts/Pdf/PdfDocumentComposer.php
app/Services/Pdf/PythonPdfDocumentComposer.php
app/Services/Pdf/PdfDocumentComposeResult.php
app/Services/Pdf/RasterImageInspector.php
app/Actions/Tools/Pdf/GeneratePdfDocument.php
app/Services/Tools/ToolOperation.php
app/Services/Tools/ToolOperationManager.php
app/Providers/AppServiceProvider.php
config/pdf.php
config/tools.php
.env.example
resources/scripts/create_pdf.py
resources/scripts/pdf_text_overlay.py
```

Frontend:

```text
resources/js/pages/tools/pdf/create.tsx
resources/js/components/ads/ad-rail-layout.tsx
resources/js/components/tools/pdf/create-pdf-toolbar.tsx
resources/js/components/tools/pdf/create-pdf-page-rail.tsx
resources/js/components/tools/pdf/create-pdf-canvas.tsx
resources/js/components/tools/pdf/create-pdf-element.tsx
resources/js/components/tools/pdf/create-pdf-inspector.tsx
resources/js/components/tools/pdf/create-pdf-properties.tsx
resources/js/hooks/use-pdf-document-editor.ts
resources/js/lib/pdf-editor-model.ts
resources/js/types/index.ts
```

Tests and docs:

```text
tests/Feature/Http/Controllers/Tools/Pdf/CreatePdfTest.php
tests/Feature/RealCreatePdfTest.php
tests/Unit/Support/Pdf/CreatePdfDocumentTest.php
tests/Unit/Services/Pdf/PythonPdfDocumentComposerTest.php
docs/pdf-processing.md
tickets/PDF-TICKETS/18-CREATE-PDF/PDF-CREATE-001-IMPLEMENTATION.md
```

## Acceptance Criteria

1. `/pdf/create` is publicly reachable and renders the editor.
2. The tool appears in the PDF category, homepage featured tools, related tools, and sitemap.
3. A user can create a document with text, shapes, annotations, images, and multiple pages.
4. The server validates the complete model and rejects unsafe or out-of-range input.
5. Text is limited to safe printable Latin-1 and is never interpreted as PDF syntax.
6. JPEG/PNG images are validated, normalized, and embedded.
7. The generated file is a valid, unencrypted PDF with the requested page count.
8. The download uses the existing secure route and private/no-store/nosniff headers.
9. Filenames are sanitized.
10. Processing is rate limited and bounded.
11. Failures clean up private files and expose no download.
12. The editor supports undo/redo, zoom, page management, drag/resize, and keyboard deletion.
13. The editor is usable on mobile and desktop.
14. One vertical ad renders on the far right when a `tool-right` creative is configured.
15. Analytics receive only safe metadata.
16. Feature, unit, and real integration tests pass.
17. Pint, TypeScript, and the production build pass.
18. The implementation record is complete and truthful.

## Do Not Do

```text
do not add pdf-lib or any other JS PDF library
do not add a PHP PDF library
do not accept raw PDF syntax, paths, or process flags from the client
do not edit or import existing PDFs
do not add freehand signatures in this ticket
do not add arbitrary fonts or Unicode
do not log document text or filenames
do not add queues, workers, Redis, or accounts
do not claim browser QA that was not performed
```

## Implementation Record

After delivery, write:

```text
tickets/PDF-TICKETS/18-CREATE-PDF/PDF-CREATE-001-IMPLEMENTATION.md
```
