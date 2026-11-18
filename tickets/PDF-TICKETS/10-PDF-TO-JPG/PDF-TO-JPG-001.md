# PDF-TO-JPG-001 — Convert PDF to JPG

## Objective

Implement the next operational Benchly Labs PDF tool:

```text
PDF to JPG
```

Public URL:

```text
/pdf/to-jpg
```

The tool allows an anonymous user to upload one unencrypted PDF, convert its pages into high-quality JPG images, and download the result.

Core flow:

```text
Upload PDF
→ inspect
→ choose pages
→ choose image quality
→ render selected PDF pages
→ validate JPG outputs
→ download JPG or ZIP
```

Examples:

```text
1-page PDF
→ page-001.jpg
```

```text
5-page PDF
→ page-001.jpg
→ page-002.jpg
→ page-003.jpg
→ page-004.jpg
→ page-005.jpg
→ pdf-to-jpg.zip
```

This ticket introduces the first **PDF rasterization engine** in Benchly Labs.

qpdf MUST remain responsible for PDF structure/manipulation where appropriate, but:

> qpdf is not a PDF renderer and must not be forced into image conversion.

---

# 1. Current Verified Baseline

Project root:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local URL:

```text
http://benchlylabs.test
```

Verified environment:

```text
Windows
Laravel Herd
PHP 8.4.25
Laravel 13
React 19
Inertia React
TypeScript
Tailwind CSS 4
shadcn/ui
PostgreSQL
Pest
PNPM
qpdf 12.4.2
```

Canonical regression baseline:

```text
88 tests passed
349 assertions
Pint passed
```

Herd Lite PHP:

```text
8.4.0
```

must NOT be used because the project requires:

```text
PHP >= 8.4.1
```

Use the verified Herd PHP:

```text
8.4.25
```

for backend verification.

---

# 2. Current Operational PDF Tools

Current operational tools:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
Unlock PDF
```

This ticket adds:

```text
PDF to JPG
```

After completion:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
Unlock PDF
PDF to JPG
```

---

# 3. Architectural Difference

Previous PDF tools primarily manipulate PDF structure using:

```text
qpdf
```

PDF to JPG requires:

```text
PDF page rasterization
```

Therefore this ticket introduces a renderer.

Architecture should become conceptually:

```text
PDF structural operations
        ↓
      qpdf

PDF rasterization
        ↓
PdfRenderer contract
        ↓
chosen rendering engine
```

Do not mix renderer-specific syntax into:

```text
QpdfProcessor
```

---

# 4. Processing Engine Decision

Before implementing conversion, evaluate:

```text
Poppler
MuPDF
```

Primary candidates:

```text
Poppler:
pdftoppm
pdftocairo

MuPDF:
mutool
```

Do NOT automatically install:

```text
Ghostscript
ImageMagick
LibreOffice
```

for this ticket.

---

# 5. Engine Evaluation Criteria

Evaluate the candidates against:

1. reliable PDF rasterization
2. JPG output
3. Windows compatibility
4. server/Linux deployment compatibility
5. selected-page rendering
6. DPI/resolution control
7. JPEG quality control
8. predictable output filenames
9. process timeout support
10. encrypted PDF behavior
11. malformed PDF behavior
12. resource consumption
13. licensing implications for a commercial SaaS
14. maintenance maturity
15. security track record
16. ease of isolated CLI execution
17. Laravel/Symfony Process compatibility

Document the decision.

---

# 6. Licensing Is a Required Decision Factor

Benchly Labs is intended to be a commercial product.

Do not select a renderer solely because:

```text
it works locally
```

Review the renderer's current licensing terms before adoption.

The implementation record must state:

```text
Renderer:
License:
Why acceptable for this architecture:
```

Do not make unsupported legal guarantees.

If licensing remains ambiguous, document it rather than guessing.

---

# 7. Preferred Direction

If evaluation confirms suitability, prefer:

```text
Poppler
```

using the most appropriate renderer between:

```text
pdftoppm
pdftocairo
```

for controlled JPEG generation.

However:

> The implementation agent must verify the actual installed/current CLI behavior before committing to the choice.

Do not choose solely because this ticket says "prefer".

---

# 8. Renderer Contract

Introduce a renderer abstraction.

Suggested:

```text
app/Contracts/Pdf/PdfRenderer.php
```

Conceptually:

```php
interface PdfRenderer
{
    public function render(
        string $input,
        string $outputDirectory,
        array $pages,
        PdfRenderOptions $options
    ): PdfRenderResult;
}
```

Follow project conventions.

Do not overengineer the DTOs if simpler existing patterns fit.

---

# 9. Renderer Implementation

Example if Poppler wins:

```text
app/Services/Pdf/PopplerPdfRenderer.php
```

or a more precise name based on chosen binary.

Responsibilities:

- binary availability
- CLI argument construction
- structured process invocation
- timeout
- controlled output directory
- selected-page rendering
- quality/resolution configuration
- renderer failure classification
- safe output discovery

It must NOT own:

- ToolOperation lifecycle
- HTTP validation
- capability authorization
- ZIP download semantics
- analytics
- UI behavior

---

# 10. Configuration

Create a central renderer configuration.

Example:

```text
config/pdf.php
```

or existing PDF configuration.

Conceptually:

```text
PDF_RENDERER=poppler
PDF_RENDERER_BINARY=...
PDF_RENDER_TIMEOUT=...
PDF_RENDER_DPI=...
PDF_JPEG_QUALITY=...
PDF_RENDER_MAX_PAGES=...
PDF_RENDER_MAX_PIXELS=...
```

Do not create unnecessary environment variables where application config/constants are sufficient.

Configuration must remain centralized.

---

# 11. No Hard-Coded Local Binary Path

Do not commit a developer-specific path such as:

```text
C:\Users\...
```

into application source.

Binary path must be configurable.

`.env.example` may include:

```text
PDF_RENDERER_BINARY=
```

or equivalent.

Local `.env` may contain an absolute path where needed.

---

# 12. Deployment Documentation

Document that production requires the chosen renderer binary.

Example:

```text
qpdf
+
Poppler
```

Do not bundle Windows binaries into the repository unless the project has an explicit dependency-distribution strategy.

---

# 13. Scope

The tool accepts:

```text
exactly one PDF
```

The user may convert:

```text
all pages
```

or:

```text
selected pages/ranges
```

Selected syntax reuses the existing page parser.

Examples:

```text
1
1-5
1,3,5
1,3-5,8
```

---

# 14. Output

Each selected page produces:

```text
one JPG
```

Controlled filenames:

```text
page-001.jpg
page-002.jpg
page-003.jpg
```

Important:

> Output numbering should correspond to the original PDF page number, not merely the output array index.

Example:

```text
selected:
2,5,9
```

outputs:

```text
page-002.jpg
page-005.jpg
page-009.jpg
```

Use enough zero-padding for the source document's page count.

For a 1,250-page document:

```text
page-0001.jpg
```

or equivalent consistent width.

---

# 15. Single vs Multiple Output

If exactly one page is converted:

```text
download JPG directly
```

Public filename:

```text
page-001.jpg
```

or corresponding original page:

```text
page-007.jpg
```

If multiple pages are converted:

```text
package into ZIP
```

Public filename:

```text
pdf-to-jpg.zip
```

---

# 16. ZIP

Reuse existing ZIP packaging patterns from:

```text
PDF-SPLIT-001
```

Do not create another ZIP abstraction unnecessarily.

PHP:

```text
ZipArchive
```

is already part of the verified environment.

---

# 17. Explicit Non-Scope

Do NOT implement:

- PNG output
- WebP output
- TIFF output
- OCR
- editable text extraction
- PDF compression
- JPG to PDF
- image editing
- image cropping
- image rotation UI
- image filters
- thumbnail editor
- graphical PDF page preview
- PDF.js
- authentication
- database persistence
- queues
- Redis
- R2
- Ghostscript unless engine evaluation unexpectedly proves it necessary and is explicitly documented
- ImageMagick
- LibreOffice

This ticket is:

```text
PDF pages → JPG images
```

---

# 18. Encrypted PDFs

Reject encrypted/password-protected PDFs.

User-safe message:

```text
This PDF is password protected. Unlock it before converting it to JPG.
```

Link/recommend:

```text
Unlock PDF
```

through existing ToolRegistry behavior.

Do not add password entry to PDF to JPG.

---

# 19. Source Upload

Reuse existing single-PDF upload architecture.

Current expected limit:

```text
TOOLS_MAX_UPLOAD_SIZE_MB=50
```

Do not create another upload implementation.

---

# 20. Two-Stage Workflow

Reuse the established inspection architecture:

```text
GET /pdf/to-jpg
        ↓
Upload PDF
        ↓
POST /pdf/to-jpg/inspect
        ↓
PDF validation
        ↓
Encryption check
        ↓
Page count
        ↓
Private ToolOperation
        ↓
Processing capability
        ↓
Conversion options
        ↓
POST /pdf/to-jpg/process
        ↓
Capability authorization
        ↓
Page parsing
        ↓
Resource validation
        ↓
PdfRenderer
        ↓
JPG outputs
        ↓
Image validation
        ↓
ZIP if necessary
        ↓
ToolDownload
```

Do not re-upload the source.

---

# 21. Inspection

Reuse existing:

- PDF MIME validation
- signature validation
- structural inspection
- encryption detection
- page count
- private operation storage
- capability issuance

Return safe metadata:

```text
filename
fileSize
pageCount
operationId
processingCapability
expiresAt
```

---

# 22. Processing Capability

Reuse existing capability security.

UUID alone remains insufficient.

Invalid page selection or option validation must not unnecessarily consume the capability.

---

# 23. Page Selection

Offer:

```text
All pages
Selected pages
```

Default:

```text
All pages
```

If selected pages:

```text
Pages to convert
[ 1, 3-5, 8 ]
```

Reuse the existing backend page parser.

---

# 24. Page Parser

Do not create a renderer-specific page parser.

Reuse the same parser used by:

```text
Split
Rotate
Delete Pages
Extract Pages
```

Preserve:

- validation
- bounds
- deduplication
- normalized source order

---

# 25. All Pages

Do not generate a giant page selection string in the browser.

Server knows:

```text
pageCount
```

and can create the controlled selected-page representation.

---

# 26. Maximum Rendered Pages

Rendering hundreds or thousands of pages synchronously can exhaust:

- CPU
- memory
- disk
- request duration

Introduce a configurable synchronous render-page limit.

Suggested starting point:

```text
PDF_RENDER_MAX_PAGES=50
```

The agent should assess whether 50 is appropriate for the chosen renderer/current architecture.

Do not allow arbitrary thousands of pages in one synchronous request.

---

# 27. Large Documents

A source PDF may contain more pages than the render limit.

Example:

```text
PDF:
300 pages

limit:
50
```

The user may still be allowed to convert:

```text
selected pages <= 50
```

Do not necessarily reject the source merely because its total page count exceeds the conversion limit.

---

# 28. Too Many Selected Pages

User-safe error:

```text
You can convert up to 50 pages at a time.
```

Use configured limit dynamically.

Do not hard-code `50` into UI if config can change.

---

# 29. Resource Protection

PDF rasterization is significantly more resource-intensive than qpdf page manipulation.

The backend must protect against pathological rendering.

At minimum consider:

- maximum pages
- process timeout
- output dimensions
- total pixel count
- output file sizes
- disk usage
- renderer exit status
- malformed output

Do not rely only on upload file size.

---

# 30. Render DPI

Use a controlled default.

Suggested starting point:

```text
150 DPI
```

This usually provides good screen-quality output without the resource cost of print-level rendering.

Verify with the chosen renderer.

Do not default to extreme values such as:

```text
600 DPI
1200 DPI
```

---

# 31. Quality Options

Keep UX simple.

Suggested options:

```text
Standard
High
```

Example mapping:

```text
Standard:
150 DPI
JPEG quality ~85

High:
200 DPI
JPEG quality ~90
```

These are starting recommendations, not blindly required values.

Validate actual renderer behavior and output.

Do not expose arbitrary DPI/quality sliders in MVP.

---

# 32. Default Quality

Default:

```text
Standard
```

The tool should work without the user understanding DPI.

---

# 33. Configuration Mapping

Server owns actual rendering values.

Frontend sends semantic value:

```text
standard
high
```

Server maps:

```text
standard → configured DPI/quality
high → configured DPI/quality
```

Do not trust client-supplied raw:

```text
dpi=9999
quality=100000
```

---

# 34. Maximum Dimensions

A PDF page can have unusually large physical dimensions.

A moderate DPI can still generate an enormous bitmap.

The renderer layer must protect against excessive dimensions/pixel counts.

If the chosen renderer supports safe scaling constraints, use them.

Otherwise validate page dimensions before rendering if reliable metadata is available.

Do not allow an adversarial PDF page to produce an effectively unbounded bitmap.

---

# 35. Pixel Budget

Introduce a reasonable configurable output pixel budget if technically practical.

Conceptually:

```text
width × height × selected pages
```

or per-page maximum.

The exact implementation should depend on renderer capabilities.

Document the chosen protection.

---

# 36. Process Timeout

Do not automatically reuse qpdf's timeout if rendering requires a different value.

Introduce:

```text
PDF_RENDER_TIMEOUT
```

Suggested starting point:

```text
60 seconds
```

Assess based on real rendering tests.

Keep it bounded.

---

# 37. Process Invocation

Use:

```text
Symfony Process
```

with structured argument arrays.

Never interpolate:

- paths
- page ranges
- DPI
- quality

into an unsafe shell command.

---

# 38. Output Directory

Use operation-scoped private storage.

Example:

```text
storage/app/private/tools/{uuid}/output/images/
```

Files:

```text
page-001.jpg
page-002.jpg
```

ZIP:

```text
storage/app/private/tools/{uuid}/output/result.zip
```

Do not use public storage.

---

# 39. Renderer Output Naming

Do not trust renderer-generated filenames blindly.

If the CLI emits names using its own conventions:

```text
prefix-1.jpg
prefix-2.jpg
```

normalize/move them into controlled Benchly Labs filenames after validating them.

Do not allow arbitrary filesystem traversal through output prefix handling.

---

# 40. Image Validation

Every rendered image must be validated.

At minimum verify:

1. exists
2. non-empty
3. expected JPEG MIME/type
4. valid image dimensions
5. dimensions > 0
6. belongs to controlled operation output
7. output count matches selected page count

Do not trust extension alone.

---

# 41. JPEG Signature

Where appropriate verify JPEG magic bytes / image decoding metadata.

Do not accept:

```text
renderer wrote something called .jpg
```

as sufficient validation.

---

# 42. Output Count

If:

```text
selected pages:
1,3-5
```

normalized:

```text
1,3,4,5
```

Expected:

```text
4 JPG files
```

Mismatch is processing failure.

---

# 43. Output Mapping

Maintain explicit server-side mapping:

```text
PDF page 1 → page-001.jpg
PDF page 3 → page-003.jpg
PDF page 4 → page-004.jpg
PDF page 5 → page-005.jpg
```

Do not infer mapping solely from directory enumeration order.

---

# 44. Selected Page Rendering

Prefer rendering only requested pages rather than:

```text
render entire PDF
→ delete unwanted JPGs
```

For small selected subsets of large PDFs, unnecessary rendering wastes resources.

If renderer CLI limitations require ranges rather than arbitrary lists, design an efficient controlled strategy.

---

# 45. Multiple Renderer Invocations

If arbitrary non-contiguous selections require multiple renderer calls, minimize calls safely.

Example selection:

```text
1,3-5,8
```

may be grouped into:

```text
1
3-5
8
```

or handled through renderer-supported syntax.

Do not create one process per page unnecessarily if the renderer supports better batching.

---

# 46. Atomicity

Treat conversion as all-or-nothing.

If 10 pages requested and page 8 fails:

```text
do not present pages 1-7 as successful final result
```

No final download capability until all expected outputs validate.

---

# 47. Partial Failure Cleanup

On failure:

- remove partial JPGs
- remove partial ZIP
- do not issue download capability
- mark operation appropriately
- retain source only according to normal operation lifecycle/TTL

---

# 48. ZIP Validation

For multiple outputs verify ZIP:

- exists
- non-empty
- opens as ZIP
- contains exactly expected JPGs
- controlled filenames only

Do not include:

```text
source PDF
operation metadata
.processing
internal files
```

---

# 49. ZIP Structure

Keep ZIP flat:

```text
page-001.jpg
page-002.jpg
page-003.jpg
```

Do not unnecessarily create:

```text
pdf-to-jpg/page-001.jpg
```

unless established ZIP conventions require it.

---

# 50. Download Infrastructure

Reuse existing:

```text
ToolDownload
```

Generalize safely only if needed for:

```text
image/jpeg
application/zip
```

Do not create a separate public download controller.

---

# 51. Download MIME

Single JPG:

```text
image/jpeg
```

Multiple:

```text
application/zip
```

Preserve:

```text
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 52. Download Filename

Single page:

```text
page-001.jpg
```

or selected original page number.

Multiple:

```text
pdf-to-jpg.zip
```

Never use unsanitized source filename for physical paths.

---

# 53. Application Action

Create:

```text
ConvertPdfToJpg
```

Suggested:

```text
app/Actions/Tools/Pdf/ConvertPdfToJpg.php
```

Responsibilities:

1. authorize operation
2. check expiration
3. resolve source
4. obtain authoritative page count
5. parse mode
6. normalize selected pages
7. enforce render-page limit
8. resolve quality preset
9. enforce resource policy
10. mark processing
11. invoke PdfRenderer
12. validate every image
13. verify output count/mapping
14. ZIP if multiple
15. validate final artifact
16. complete operation
17. issue download capability
18. return safe metadata

---

# 54. Controller

Keep controllers thin.

Potential:

```text
PdfToJpgInspectionController
PdfToJpgController
```

Do not put:

- renderer CLI
- page parser
- ZIP creation
- filesystem enumeration
- image validation

inside controller.

---

# 55. Request

Use focused processing request.

Validate:

```text
operation
processing capability
page mode
selected pages when required
quality preset
```

Allowed quality:

```text
standard
high
```

Reject arbitrary values.

---

# 56. Frontend Initial State

Suggested:

```text
PDF to JPG

Convert PDF pages into high-quality JPG images.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to 50 MB
```

Use configured upload limit.

---

# 57. Inspection State

After upload:

```text
document.pdf

12 pages
4.8 MB
```

Then show conversion options.

---

# 58. Page Selection UI

Use:

```text
Pages

(o) All pages
( ) Selected pages
```

If Selected:

```text
Pages to convert
[ 1, 3-5, 8 ]

Enter page numbers or ranges separated by commas.
Pages 1–12
```

---

# 59. Selected Count

Display:

```text
5 pages selected
```

Use normalized selection.

If All Pages:

```text
12 pages will be converted
```

---

# 60. Render Limit UI

If source has more pages than configured synchronous limit:

Example:

```text
This PDF has 120 pages. You can convert up to 50 pages at a time.
```

Automatically guide user toward:

```text
Selected pages
```

Do not allow All Pages when it exceeds the configured maximum.

---

# 61. Quality UI

Use a compact control.

Example:

```text
Image quality

(o) Standard
    Good quality with smaller files.

( ) High
    Sharper images with larger files.
```

Do not mention raw DPI unless useful in supporting copy.

---

# 62. Primary Action

Use:

```text
Convert to JPG
```

Enable only when:

- inspection succeeded
- valid page selection
- selected count within limit
- valid quality preset

---

# 63. Processing State

Display:

```text
Converting your PDF…
```

Optionally:

```text
Converting 12 pages…
```

Do not show fake percentages.

If real per-page progress is not available through current synchronous architecture, do not simulate it.

---

# 64. Result — Single Page

Example:

```text
Your JPG is ready

1 image
248 KB

[ Download JPG ]

Files are automatically deleted after 60 minutes.

[ Convert another PDF ]
```

---

# 65. Result — Multiple Pages

Example:

```text
Your JPG images are ready

12 images
8.4 MB ZIP

[ Download ZIP ]

Files are automatically deleted after 60 minutes.

[ Convert another PDF ]
```

---

# 66. Individual Downloads

For MVP, when multiple pages are converted:

```text
ZIP download is sufficient.
```

Do not build an image gallery with 50 separate download buttons unless it falls out naturally from existing infrastructure without complicating the ticket.

Keep this tool focused.

---

# 67. No Image Preview Requirement

Do not add:

```text
JPG thumbnail gallery
```

for this ticket.

That introduces additional browser loading/performance/privacy concerns.

The result can be download-focused.

---

# 68. Reset

Provide:

```text
Convert another PDF
```

Reset:

- source
- operation
- capability
- page mode
- selected pages
- quality
- processing state
- result
- errors

Quality may reset to:

```text
Standard
```

---

# 69. Errors

Examples:

```text
This file does not appear to be a valid PDF.
```

```text
This PDF is password protected. Unlock it before converting it to JPG.
```

```text
Enter at least one page to convert.
```

```text
Page 18 does not exist. This PDF has 12 pages.
```

```text
You can convert up to 50 pages at a time.
```

```text
We couldn't convert this PDF to JPG. Please try again.
```

Do not expose renderer stderr.

---

# 70. Renderer Failure Classification

Internally distinguish where useful:

```text
binary unavailable
timeout
invalid PDF
resource limit
renderer failure
missing output
invalid image
wrong output count
ZIP failure
```

User does not need raw technical detail.

---

# 71. Privacy

Reuse existing temporary-processing messaging.

Do not claim conversion happens entirely in browser.

Files remain server-side temporarily according to:

```text
TOOLS_TEMPORARY_FILE_TTL
```

Current expected:

```text
60 minutes
```

---

# 72. Advertising

Preserve:

```text
tool-top
tool-result
content-inline
```

Do not place ads:

- inside page selection
- inside quality controls
- beside Convert to JPG
- between result heading and download

---

# 73. Supporting Content

Suggested:

```text
How to convert a PDF to JPG

1. Upload your PDF.
2. Choose all pages or select specific pages.
3. Choose image quality.
4. Select Convert to JPG.
5. Download the JPG or ZIP file.
```

Keep concise.

---

# 74. Related Tools

Use ToolRegistry.

Relevant:

```text
JPG to PDF
Extract PDF Pages
Split PDF
Compress PDF
```

Do not claim placeholder tools are operational.

---

# 75. SEO

Suggested:

```text
PDF to JPG Converter Online | Benchly Labs
```

Description:

```text
Convert PDF pages into high-quality JPG images and download them instantly.
```

Use existing server-controlled SEO.

---

# 76. Analytics

Reuse existing analytics abstraction.

Events:

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Safe properties:

```text
tool = pdf-to-jpg
source_page_count
converted_page_count
quality_preset
duration
output_type
```

Allowed:

```text
output_type = jpg
output_type = zip
```

Do not log filenames or content.

---

# 77. Logging

Safe operational context:

```text
operation ID
tool = pdf-to-jpg
source page count
selected page count
quality preset
renderer
duration
failure category
```

Do not log:

- source filename unnecessarily
- document contents
- absolute paths unnecessarily
- raw renderer command if it exposes sensitive paths
- raw stderr to public responses

---

# 78. Rate Limiting

PDF rendering is more CPU-intensive than qpdf operations.

Review current processing rate limit.

Do not automatically assume the qpdf-oriented limit is appropriate.

If necessary introduce a centrally configured renderer-specific limiter.

Do not use Redis.

Use existing Laravel rate limiting.

---

# 79. Concurrency Consideration

Because rendering is CPU-intensive, document the implications of synchronous conversion.

Do not introduce queues in this ticket.

Use:

- page limit
- timeout
- rate limit
- process isolation

to keep MVP bounded.

---

# 80. Memory

The PHP process should not load full rendered images into memory unnecessarily.

Prefer:

```text
renderer writes directly to controlled files
```

Then inspect metadata/file signatures.

Do not read 50 high-resolution images into PHP memory simultaneously.

---

# 81. Disk Usage

Rendering can expand a small PDF into large images.

Enforce reasonable limits.

At minimum:

- selected page limit
- bounded dimensions
- bounded DPI
- output validation
- cleanup

If practical, add a configurable aggregate output-size ceiling.

Suggested concept:

```text
PDF_RENDER_MAX_OUTPUT_SIZE_MB
```

Do not let one operation fill disk unchecked.

---

# 82. Output Size Failure

If aggregate rendered output exceeds configured maximum:

- abort
- remove partial images
- no ZIP
- no download capability

User-safe error:

```text
This PDF creates images that are too large to process safely. Try converting fewer pages.
```

---

# 83. Cleanup

Existing:

```text
php artisan tools:cleanup
```

must clean PDF-to-JPG operation directories naturally.

Do not create another scheduled cleanup process.

---

# 84. Tests — Renderer Contract

Test renderer behavior independently where practical.

Mock/fake renderer may be used for application action tests.

But:

> Real renderer integration tests are also required.

Do not rely exclusively on mocks.

---

# 85. Tests — Inspection

Verify:

```text
valid unencrypted PDF accepted
encrypted PDF rejected
invalid PDF rejected
oversized PDF rejected
```

---

# 86. Tests — All Pages

Given:

```text
3-page PDF
```

Convert:

```text
all pages
```

Expected:

```text
3 JPG files
ZIP result
```

---

# 87. Tests — Selected Pages

Given:

```text
5-page PDF
```

Selection:

```text
1,3-4
```

Expected:

```text
page-001.jpg
page-003.jpg
page-004.jpg
```

ZIP contains exactly those files.

---

# 88. Tests — Single Page

Given selection:

```text
3
```

Expected:

```text
page-003.jpg
```

Direct:

```text
image/jpeg
```

download.

No ZIP required.

---

# 89. Tests — Duplicate Selection

Input:

```text
1,2,2,3
```

Expected:

```text
3 JPG files
```

No duplicate page image.

---

# 90. Tests — Overlap

Input:

```text
1-5,3-7
```

Expected:

```text
7 JPG files
```

---

# 91. Tests — Invalid Selection

Test:

```text
empty selected-pages mode
0
-1
reversed range
out of bounds
malformed syntax
renderer-like arguments
filesystem-like input
```

Raw selection must never reach renderer CLI.

---

# 92. Tests — Page Limit

Configured example:

```text
max = 50
```

Verify:

```text
50 pages → accepted
51 pages → rejected
```

Use config in tests rather than relying on production default.

---

# 93. Tests — Quality

Verify:

```text
standard
high
```

map to server-controlled renderer options.

Reject:

```text
ultra
9999
raw DPI
```

unless explicitly configured.

---

# 94. Tests — Image Validation

Reject outputs that are:

```text
missing
empty
not JPEG
zero dimensions
unexpected count
outside controlled output directory
```

---

# 95. Tests — ZIP

Verify multi-page ZIP:

```text
opens successfully
contains expected files
contains no extras
uses controlled filenames
```

---

# 96. Tests — Partial Failure

Simulate renderer producing:

```text
page 1
page 2
missing page 3
```

Expected:

```text
operation failure
no download capability
partial output cleaned
```

---

# 97. Tests — Timeout

Simulate renderer timeout.

Verify:

```text
safe failure
no partial downloadable result
cleanup
```

---

# 98. Tests — Output Size Limit

If aggregate output limit implemented, verify crossing it fails safely.

---

# 99. Tests — Download Headers

Single JPG:

```text
Content-Type: image/jpeg
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Multiple:

```text
Content-Type: application/zip
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 100. Real Renderer Verification

This is mandatory.

Use a distinguishable PDF fixture containing at least:

```text
PAGE 1
PAGE 2
PAGE 3
```

Render all pages.

Verify:

```text
3 valid JPEGs
non-zero dimensions
expected visual/page distinction
```

Do not consider process exit code alone sufficient.

---

# 101. Real Selected-Page Verification

Render:

```text
1,3
```

Verify:

```text
page-001.jpg
page-003.jpg
```

and no page 2 output.

---

# 102. Real Quality Verification

Render the same representative page using:

```text
Standard
High
```

Verify both outputs are valid.

Do not require High to always have a larger file byte-for-byte, because compression/content can vary.

Instead verify the intended renderer settings were applied and resulting dimensions/quality configuration are consistent.

---

# 103. Visual Verification

Inspect at least representative generated JPG output.

Confirm:

- page orientation correct
- content not clipped
- text legible
- background rendered correctly
- no obvious corruption

Automated metadata tests alone are not enough for introducing a renderer.

---

# 104. Renderer Version

Record exact renderer version.

Example:

```text
pdftoppm version ...
```

or:

```text
mutool version ...
```

Do not report only:

```text
Poppler installed
```

---

# 105. Regression

Canonical baseline before this ticket:

```text
88 tests
349 assertions
```

All existing tests must remain green.

New canonical baseline must be recorded after this ticket.

---

# 106. PHP

Use:

```text
Herd PHP 8.4.25
```

Do not accidentally run backend verification under:

```text
Herd Lite PHP 8.4.0
```

which does not satisfy Composer:

```text
>= 8.4.1
```

---

# 107. Required Verification

Run using the verified PHP runtime:

```text
php artisan test
```

with correct Herd PHP 8.4.25 executable.

Run:

```text
Pint --test
```

Run:

```bash
pnpm exec tsc --noEmit
```

Run:

```bash
pnpm build
```

Run:

```text
php artisan tools:cleanup
```

Run:

```text
php artisan route:list
```

Verify renderer version.

Perform real rendering.

---

# 108. Manual Browser QA

Verify:

```text
desktop
mobile
drag/drop
file picker
inspection
all pages
selected pages
range input
invalid range
page limit
standard quality
high quality
single JPG result
multi-page ZIP result
download
reset
encrypted PDF rejection
keyboard navigation
ad separation
console
```

If browser automation is unavailable, record manual QA as pending.

Do not claim it was performed automatically.

---

# 109. Implementation Documentation

Create:

```text
tickets/10-PDF-TO-JPG/PDF-TO-JPG-001.md
```

Implementation record:

```text
tickets/10-PDF-TO-JPG/PDF-TO-JPG-001-IMPLEMENTATION.md
```

---

# 110. Completion Report — Renderer Decision

Report:

```text
Candidates evaluated:
Chosen renderer:
Chosen binary:
Version:
License:
Reason selected:
Reason alternatives rejected:
```

---

# 111. Completion Report — Configuration

Report actual:

```text
PDF renderer:
binary configuration:
standard DPI:
standard JPEG quality:
high DPI:
high JPEG quality:
max pages:
timeout:
pixel/dimension protection:
aggregate output limit:
```

---

# 112. Completion Report — Backend

Report:

```text
renderer contract
renderer implementation
action
request
controllers
page parser reuse
operation lifecycle
image validation
ZIP reuse
download integration
cleanup
rate limiting
```

---

# 113. Completion Report — Frontend

Report:

```text
upload
inspection
all/selected pages
page count
quality selection
processing
single result
ZIP result
reset
mobile/accessibility
```

---

# 114. Completion Report — Real Rendering

Report:

```text
Renderer version:
3-page render:
Selected-page render:
Standard quality:
High quality:
JPEG validation:
Visual inspection:
ZIP validation:
```

---

# 115. Completion Report — Verification

Report exact:

```text
PHP:
Tests:
Assertions:
Pint:
TypeScript:
Build:
Cleanup:
Routes:
```

---

# 116. Completion Report — Packages/Dependencies

Report any installed system dependency.

Example:

```text
System dependency:
Poppler x.x

Composer packages:
None.

NPM packages:
None.
```

Do not hide a new system dependency.

---

# 117. Acceptance Criteria

PDF-TO-JPG-001 is complete when:

1. Renderer candidates are evaluated.
2. Licensing is considered.
3. Renderer decision is documented.
4. qpdf is not used as rasterizer.
5. Renderer contract exists.
6. Renderer implementation is isolated.
7. Binary path is configurable.
8. Local user-specific path is not committed.
9. Renderer version is verified.
10. `/pdf/to-jpg` is operational.
11. One PDF is accepted.
12. Existing PDF validation is reused.
13. Encrypted PDFs are rejected.
14. Source remains private.
15. Source uploads once.
16. Inspection is reused.
17. Stage 2 requires capability.
18. UUID alone is insufficient.
19. All-pages mode works.
20. Selected-pages mode works.
21. Existing page parser is reused.
22. Duplicate pages normalize.
23. Overlapping ranges normalize.
24. Out-of-range pages are rejected.
25. Raw selection never reaches renderer.
26. Synchronous page limit exists.
27. Large source can still use bounded selection where appropriate.
28. Quality presets are semantic.
29. Raw arbitrary DPI is not accepted from client.
30. Standard quality works.
31. High quality works.
32. Render DPI is bounded.
33. Resource protection exists.
34. Process timeout exists.
35. Process invocation is structured.
36. Shell interpolation is not used.
37. Renderer writes to controlled private directory.
38. Output filenames are controlled.
39. Original PDF page numbers map correctly to filenames.
40. Single selected page produces one JPG.
41. Multiple selected pages produce multiple JPGs.
42. Every JPG exists.
43. Every JPG is non-empty.
44. Every JPG validates as JPEG.
45. Every JPG has valid dimensions.
46. Output count matches selected page count.
47. Output mapping is verified.
48. Partial failures are atomic.
49. Partial outputs are cleaned.
50. Single JPG downloads directly.
51. Multiple JPGs download as ZIP.
52. Existing ZIP patterns are reused where appropriate.
53. ZIP contains exactly expected JPGs.
54. ZIP excludes internal files.
55. Existing ToolDownload is reused.
56. JPG uses `image/jpeg`.
57. ZIP uses `application/zip`.
58. Downloads remain private/no-store.
59. `nosniff` remains enabled.
60. UI focuses on conversion.
61. UI supports all pages.
62. UI supports selected pages.
63. UI shows normalized selection count.
64. UI exposes Standard/High quality.
65. UI does not expose unsafe arbitrary renderer parameters.
66. UI handles page limit.
67. UI handles single JPG result.
68. UI handles ZIP result.
69. No thumbnail gallery is required.
70. Privacy copy remains accurate.
71. Ads remain separated from controls.
72. Analytics contain no document content.
73. Rate limiting considers renderer cost.
74. No database persistence is added.
75. No auth is added.
76. No queues are added.
77. Redis is not added.
78. R2 is not added.
79. ImageMagick is not added unnecessarily.
80. Ghostscript is not added unnecessarily.
81. LibreOffice is not added.
82. PDF.js is not added.
83. OCR is not added.
84. Real 3-page rendering succeeds.
85. Real selected-page rendering succeeds.
86. Real Standard quality succeeds.
87. Real High quality succeeds.
88. Generated JPEGs are visually inspected.
89. Existing 88-test/349-assertion baseline remains green.
90. New tests pass.
91. Pint passes.
92. TypeScript passes.
93. Production build passes.
94. Cleanup passes.
95. Routes are verified.
96. New canonical regression baseline is recorded.
97. Implementation record is produced.

---

# 118. Implementation Rules

1. Inspect existing architecture first.
2. Evaluate renderer before installing one.
3. Check licensing.
4. Do not force qpdf to rasterize.
5. Isolate renderer behind a contract.
6. Keep CLI syntax inside renderer implementation.
7. Keep orchestration inside action.
8. Keep controllers thin.
9. Reuse PDF inspection.
10. Reuse ToolOperation.
11. Reuse processing capability.
12. Reuse page parser.
13. Reuse ZIP patterns.
14. Reuse ToolDownload.
15. Reuse cleanup.
16. Never trust client page input.
17. Never trust client DPI.
18. Never trust client quality numbers.
19. Bound page count.
20. Bound render dimensions/resources.
21. Bound processing time.
22. Bound output disk usage where practical.
23. Validate every JPG.
24. Validate output count.
25. Preserve original page-number mapping.
26. Treat multi-page conversion atomically.
27. Clean partial outputs.
28. Keep files private.
29. No auth.
30. No database persistence.
31. No queues.
32. No Redis.
33. No R2.
34. No OCR.
35. No PDF.js.
36. No thumbnail gallery.
37. Use Herd PHP 8.4.25.
38. Run full regression suite.
39. Run real renderer verification.
40. Perform representative visual inspection.
41. Record exact renderer dependency/version.

---

# 119. Architecture

```text
GET /pdf/to-jpg
        │
        ▼
PDF to JPG UI
        │
        │ source.pdf
        ▼
POST /pdf/to-jpg/inspect
        │
        ▼
Shared PDF Inspection
        │
        ├── valid PDF
        ├── encrypted = false
        ├── page count
        └── file size
        │
        ▼
Processing Capability
        │
        ▼
Conversion Options
        │
        ├── all / selected pages
        └── standard / high
        │
        ▼
POST /pdf/to-jpg/process
        │
        ▼
Capability Authorization
        │
        ▼
Shared Page Parser
        │
        ▼
Resource Policy
        │
        ├── max pages
        ├── bounded DPI
        ├── dimensions/pixels
        ├── timeout
        └── output size
        │
        ▼
ConvertPdfToJpg
        │
        ▼
PdfRenderer
        │
        ▼
Chosen Renderer
        │
        ▼
Private JPG Outputs
        │
        ▼
Image Validation
        │
        ├──── 1 image ────► JPG result
        │
        └──── >1 image ───► ZIP packaging
                                │
                                ▼
                         Final Validation
                                │
                                ▼
                           ToolDownload
```

---

# 120. Next Ticket

After PDF-TO-JPG-001:

```text
STOP
```

Do not automatically implement the next tool.

Recommended next:

```text
JPG-TO-PDF-001 — JPG to PDF
```

However, do not assume the PDF renderer selected here is automatically the correct image-to-PDF engine.

JPG-to-PDF should evaluate the simplest safe architecture independently.

Do not implement it as part of this ticket.

---

# 121. Compress PDF

Still deferred:

```text
PDF-COMPRESS-001
```

Do not treat:

```text
qpdf stream optimization
```

as equivalent to meaningful PDF compression.

Compression requires its own explicit processing-engine strategy.

---

# 122. Stop Condition

Once PDF-TO-JPG-001:

- selects and documents an appropriate renderer
- documents licensing considerations
- isolates rendering behind a contract
- operationalizes `/pdf/to-jpg`
- supports all/selected pages
- supports bounded Standard/High quality
- protects CPU/memory/disk usage
- validates every JPG
- produces direct JPG for one page
- produces ZIP for multiple pages
- performs real renderer verification
- performs representative visual inspection
- preserves all existing PDF functionality
- passes full Pest regression
- passes Pint
- passes TypeScript
- passes production build
- passes cleanup
- records the new canonical baseline
- produces its implementation record

STOP.

Wait for the next instruction.