# PDF-SPLIT-001 — Split PDF

## Objective

Implement the second fully operational PDF tool for Benchly Labs:

```text
Split PDF
```

Public URL:

```text
/pdf/split
```

The tool allows an anonymous user to upload one PDF and extract selected pages or page ranges into one or more new PDF documents.

The implementation MUST build directly on the infrastructure established by:

```text
FOUNDATION-001
PDF-CORE-001
PDF-MERGE-001
```

Do NOT create another upload, processing, operation, download, validation, or temporary-storage architecture.

The intended flow is:

```text
Select PDF
    ↓
Client-side basic validation
    ↓
Upload to Laravel
    ↓
Authoritative server validation
    ↓
Inspect PDF
    ↓
Determine page count
    ↓
User defines split mode / page ranges
    ↓
Validate selections
    ↓
Create isolated ToolOperation
    ↓
Process with qpdf
    ↓
Validate generated output(s)
    ↓
Generate secure temporary download capability
    ↓
Download result
    ↓
Automatic TTL cleanup
```

---

# 1. Existing Project

Project root:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local URL:

```text
http://benchlylabs.test
```

Environment:

```text
Laravel Herd
```

Existing stack:

- Laravel 13.34
- React 19.3
- Inertia React 3.8
- TypeScript 7
- Tailwind CSS 4
- shadcn/ui
- PostgreSQL
- Pest 4.7
- PNPM
- Laravel Boost 2.10.1
- qpdf 12.4.2

Existing PDF infrastructure includes:

- `PdfProcessor`
- `QpdfProcessor`
- `PdfInspector`
- `ValidPdf`
- reusable upload validation
- `ToolOperationManager`
- `ToolDownload`
- `ToolOperationCleanup`
- private operation storage
- operation UUIDs
- hashed download capabilities
- safe qpdf execution
- configurable process timeout
- encrypted PDF detection
- page-count inspection
- controlled output validation
- scheduled cleanup
- rate limiting
- safe analytics/logging

Existing operational configuration includes:

```text
TOOLS_MAX_UPLOAD_SIZE_MB=50
TOOLS_MAX_OPERATION_SIZE_MB=100
TOOLS_MAX_FILES=20
TOOLS_TEMPORARY_FILE_TTL=60
PDF_PROCESS_TIMEOUT=30
```

Local PHP configuration has already been updated to:

```text
upload_max_filesize=50M
post_max_size=128M
```

qpdf 12.4.2 is installed and Laravel is configured to use its executable.

Inspect the existing implementation before modifying anything.

Reuse existing conventions.

---

# 2. Scope

This ticket implements:

```text
Split PDF
```

The MVP must support three split modes:

```text
Extract pages
Split by ranges
Every page
```

These provide useful functionality without turning the tool into a full PDF editor.

---

# 3. Mode — Extract Pages

The user selects specific pages that should become one new PDF.

Example:

```text
Original:
20 pages

Selection:
1, 3, 5-8, 12

Result:
split.pdf

Pages:
1, 3, 5, 6, 7, 8, 12
```

The selected pages MUST appear in the order specified by the normalized selection.

This mode produces:

```text
one PDF
```

---

# 4. Mode — Split by Ranges

The user defines multiple page ranges.

Example:

```text
Original:
20 pages

Ranges:

1-5
6-10
11-20
```

Result:

```text
pages-1-5.pdf
pages-6-10.pdf
pages-11-20.pdf
```

Each range becomes an independent PDF.

This mode may therefore produce:

```text
multiple PDFs
```

---

# 5. Mode — Every Page

The user can split every page into its own PDF.

Example:

```text
Original:
5 pages
```

Result:

```text
page-1.pdf
page-2.pdf
page-3.pdf
page-4.pdf
page-5.pdf
```

Do not make the user manually enter:

```text
1
2
3
4
5
```

Provide an explicit:

```text
Every page
```

mode.

---

# 6. Do Not Implement Yet

Do NOT implement:

- visual page thumbnails
- PDF.js
- graphical page selection
- drag-and-drop individual pages
- page deletion
- page rotation
- page reordering
- OCR
- compression
- PDF editing
- PDF annotation
- password entry
- cloud storage
- R2
- queues
- authentication
- processing history

Keep Split PDF focused.

---

# 7. Input Rules

Split PDF accepts:

```text
exactly one PDF
```

Maximum individual file size uses:

```text
TOOLS_MAX_UPLOAD_SIZE_MB
```

Current default:

```text
50 MB
```

The aggregate-operation limit remains applicable at platform level but is naturally equivalent to the single file size for this tool.

Do not create Split-specific duplicate size configuration unless needed.

---

# 8. Encrypted PDFs

Split PDF MVP does NOT support encrypted/password-protected PDFs.

If the PDF is encrypted, reject it before page selection/processing.

User-safe error:

```text
This PDF is password protected. Unlock it before splitting.
```

Do not request a password.

Do not implement Unlock PDF here.

---

# 9. Two-Stage Workflow

Unlike Merge PDF, Split PDF needs server knowledge of:

```text
page count
```

before page-range validation can be authoritative.

Use a clean two-stage workflow.

Recommended:

```text
Stage 1
Upload + inspect

Stage 2
Submit split instructions
```

Do NOT upload the same PDF again for Stage 2.

---

# 10. Stage 1 — Upload and Inspect

User selects one PDF.

Laravel:

1. validates upload
2. validates MIME/content
3. validates PDF structure
4. rejects encryption
5. creates isolated ToolOperation
6. stores PDF privately
7. inspects page count
8. marks operation appropriately
9. returns safe operation capability/state required for Stage 2

The browser then displays:

```text
report.pdf

24 pages
8.7 MB
```

along with split controls.

Do not expose physical paths.

---

# 11. Stage 1 Operation Security

The operation created during inspection must not become modifiable simply because its UUID is known.

Stage 2 requires an opaque capability associated with the operation.

Do not use the operation UUID alone as authorization.

Reuse or extend the existing capability model where appropriate.

If processing and download capabilities should remain separate, keep them separate.

Do not weaken the existing download token model.

---

# 12. Operation Capability

Introduce the minimum secure capability needed to authorize Stage 2.

For example:

```text
operation UUID
+
processing capability
```

The processing capability must be:

- cryptographically random
- unguessable
- stored hashed where practical
- excluded from logs
- excluded from analytics
- expiration-bound
- operation-specific

Do not expose filesystem paths.

---

# 13. Operation State

The operation lifecycle now needs to support an inspected-but-not-yet-processed state.

Use the existing lifecycle architecture.

Possible states:

```text
created
inspected
processing
completed
failed
```

Do not build a large workflow engine.

Only introduce the minimum lifecycle required.

---

# 14. Active Marker Behavior

Ensure the existing:

```text
.processing
```

or equivalent active-operation mechanism correctly reflects the two-stage workflow.

An operation waiting for user page selection must not remain permanently marked as actively processing.

It should still remain protected from premature cleanup until its TTL expires.

Cleanup should continue to use operation metadata safely.

---

# 15. Split Action

Create a dedicated application action.

Suggested:

```text
app/
└── Actions/
    └── Tools/
        └── Pdf/
            └── SplitPdf.php
```

Responsibilities:

1. resolve authorized inspected operation
2. verify operation is valid/not expired
3. verify source PDF still exists
4. validate requested split mode
5. normalize page selections/ranges
6. verify selections against actual page count
7. mark operation processing
8. invoke QpdfProcessor
9. validate all generated outputs
10. mark operation completed
11. generate secure result download capability/capabilities
12. return safe result metadata

Do not put orchestration into the controller.

---

# 16. Inspection Action

If appropriate, create:

```text
InspectPdfForSplit
```

or equivalent.

Do not force Stage 1 logic into a large controller.

The action should reuse:

```text
ValidPdf
PdfInspector
ToolOperationManager
```

Do not duplicate existing PDF inspection.

---

# 17. Controllers

Use thin controllers.

Potential structure:

```text
SplitPdfInspectionController
SplitPdfController
```

or a clean equivalent.

Controllers should only coordinate:

```text
validated request
    ↓
application action
    ↓
safe response
```

Controllers must not:

- construct qpdf commands
- parse arbitrary filesystem paths
- manipulate operation directories directly
- contain range algorithms
- validate PDF structure manually

---

# 18. Routes

Keep:

```text
GET /pdf/split
```

for the page.

Introduce clear processing endpoints.

For example:

```text
POST /pdf/split/inspect
POST /pdf/split/process
```

Exact naming may follow existing project conventions.

Apply the existing:

```text
tools
```

rate limiter.

Do not create generic arbitrary PDF endpoints.

---

# 19. Stage 1 Response

After successful inspection, return safe metadata equivalent to:

```text
operation
capability
filename
fileSize
pageCount
expiresAt
```

Do NOT return:

- filesystem paths
- physical stored filename
- qpdf output
- absolute paths
- capability hash
- operation metadata path

Original filename is display metadata only.

---

# 20. Page Selection Parser

Create a reusable server-side parser/value object for PDF page selections.

Suggested:

```text
PdfPageSelection
```

or:

```text
PageRangeParser
```

It should understand syntax such as:

```text
1
1-5
1,3,5
1,3-7,10
```

Do not pass raw range strings directly to qpdf.

Parse and validate them first.

---

# 21. Normalization

Normalize valid user input into controlled server-side page definitions.

Example:

```text
"1, 3-5, 8"
```

becomes something equivalent to:

```text
1
3-5
8
```

or:

```text
[1, 3, 4, 5, 8]
```

depending on processor requirements.

Whitespace must not affect behavior.

Do not permit arbitrary qpdf syntax.

---

# 22. Range Security

The user MUST NOT be able to inject qpdf arguments through page-selection syntax.

Reject unexpected characters.

Valid concepts are limited to:

```text
positive page number
comma separator
hyphen range
whitespace
```

where appropriate.

Reject strings such as:

```text
1; command
../
--password
@file
1-z
0
-1
```

Never forward unvalidated raw input to qpdf.

---

# 23. Page Number Rules

PDF page numbers are:

```text
1-based
```

Valid page:

```text
>= 1
<= actual page count
```

Reject:

```text
0
negative values
values above document page count
```

---

# 24. Range Rules

A range:

```text
A-B
```

requires:

```text
A <= B
```

Example valid:

```text
3-8
```

Example invalid:

```text
8-3
```

Do not silently reverse ranges.

Return a useful validation error.

---

# 25. Duplicate Pages — Extract Mode

For Extract Pages mode, normalize duplicate page references.

Example:

```text
1,2,2,3
```

should normally become:

```text
1,2,3
```

unless the product explicitly intends duplication.

For this MVP:

```text
deduplicate page numbers
```

Preserve first-occurrence order where relevant.

Do not accidentally duplicate pages due to overlapping ranges.

Example:

```text
1-5,3-7
```

should result in:

```text
1-7
```

rather than pages 3–5 appearing twice.

---

# 26. Range Overlap — Split by Ranges

For Split by Ranges mode, independent ranges MAY overlap.

Example:

```text
1-5
4-8
```

is valid.

The user explicitly requested two independent outputs.

Result:

```text
pages-1-5.pdf
pages-4-8.pdf
```

Do not deduplicate across independent outputs.

---

# 27. Maximum Output Count

Protect the service from pathological output generation.

Introduce a Split-specific configurable maximum output count.

Suggested environment setting:

```text
PDF_SPLIT_MAX_OUTPUTS=50
```

Default:

```text
50
```

This applies to:

```text
Split by ranges
Every page
```

If Every Page would generate more than 50 PDFs, reject the operation with a useful message.

Example:

```text
This PDF has 84 pages. Splitting every page is limited to 50 output files.
```

Do not silently generate only the first 50.

---

# 28. Extract Mode Output

Extract Pages produces:

```text
one PDF
```

Physical output:

```text
output/result.pdf
```

Public filename:

```text
split.pdf
```

or:

```text
extracted-pages.pdf
```

Prefer:

```text
extracted-pages.pdf
```

because it describes the operation clearly.

---

# 29. Range Mode Outputs

Split by Ranges produces multiple PDFs.

Physical output names may be controlled names such as:

```text
output/result-001.pdf
output/result-002.pdf
output/result-003.pdf
```

Public filenames:

```text
pages-1-5.pdf
pages-6-10.pdf
pages-11-20.pdf
```

Never let the user control physical paths.

---

# 30. Every Page Outputs

Physical:

```text
result-001.pdf
result-002.pdf
...
```

Public:

```text
page-1.pdf
page-2.pdf
...
```

Use safe server-generated names.

---

# 31. Multiple Result Download UX

When multiple PDFs are produced, users should not have to click 20–50 individual download buttons unless they want to.

Provide:

```text
Download all
```

as the primary action.

For multiple results, package them into:

```text
ZIP
```

for download.

Individual files may also be listed with separate download actions if straightforward.

---

# 32. ZIP Packaging

Use PHP/Laravel-supported ZIP functionality.

Do not introduce an unnecessary third-party archive service.

Generate:

```text
split-pdf.zip
```

inside the operation output area.

The ZIP should contain only the generated PDFs.

Example:

```text
split-pdf.zip
├── pages-1-5.pdf
├── pages-6-10.pdf
└── pages-11-20.pdf
```

For Every Page:

```text
split-pdf.zip
├── page-1.pdf
├── page-2.pdf
├── ...
└── page-20.pdf
```

---

# 33. ZIP Security

ZIP entry names must be server-controlled.

Never use unsanitized arbitrary user strings as ZIP paths.

Do not create nested arbitrary directories.

Prevent Zip Slip-style path names.

All entries should be simple controlled filenames.

---

# 34. Single Output Download

When only one PDF is generated:

```text
Download PDF
```

should download that PDF directly.

Do not unnecessarily ZIP a single result.

---

# 35. Multiple Output Download

When more than one PDF is generated:

Primary:

```text
Download all
```

downloads:

```text
split-pdf.zip
```

Individual downloads may be provided below.

Keep the primary action obvious.

---

# 36. Download Infrastructure

Reuse existing secure capability download infrastructure.

Extend it carefully if it currently assumes only:

```text
output/result.pdf
```

The download system must support controlled output references without accepting arbitrary filesystem paths.

A safe approach may introduce server-known output IDs.

Example:

```text
all
result-001
result-002
```

Do not accept arbitrary filenames directly from URL parameters.

---

# 37. Multiple Download Authorization

All output files must remain protected by opaque capability authorization.

Do not make individual result files publicly accessible.

Do not weaken token validation because multiple files exist.

The capability may authorize the completed operation's controlled result set.

Keep the design simple and secure.

---

# 38. Download Content Types

For PDF:

```text
application/pdf
```

For ZIP:

```text
application/zip
```

All temporary result downloads should preserve:

```text
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Do not allow Cloudflare/shared proxies to cache private result files.

---

# 39. qpdf Split Capabilities

Extend `QpdfProcessor` with only the low-level capabilities required.

Possible methods:

```text
extractPages(...)
```

or equivalent.

Do not put Split-specific HTTP/application state inside QpdfProcessor.

QpdfProcessor owns qpdf syntax.

SplitPdf action owns the user operation.

---

# 40. Extract Pages qpdf Behavior

For Extract Pages:

```text
source.pdf
+
validated selected pages
→
result.pdf
```

Use qpdf's page selection capabilities.

Do not reconstruct/rasterize pages.

Preserve original PDF page content as structurally as possible.

---

# 41. Range Processing

For each independent range:

```text
source.pdf
+
validated range
→
result-NNN.pdf
```

Keep processing order deterministic.

If any required output fails:

```text
the entire requested split operation fails
```

Do not present a partially successful ZIP as complete.

---

# 42. Every Page Processing

Generate one output per source page.

Respect:

```text
PDF_SPLIT_MAX_OUTPUTS
```

Do not invoke uncontrolled numbers of processes.

Where qpdf supports an efficient approach, use it.

Do not sacrifice security for optimization.

---

# 43. Processing Timeout

Existing:

```text
PDF_PROCESS_TIMEOUT=30
```

remains authoritative for qpdf process execution.

If multiple range outputs require multiple qpdf invocations, ensure the architecture does not accidentally allow effectively unlimited total processing time.

Keep processing bounded.

If necessary, add an operation-level timeout/budget in a clean configurable way.

Do not silently increase global timeouts.

---

# 44. Output Validation

Every generated PDF must be validated.

For each:

- exists
- non-empty
- structurally valid PDF
- expected page count

Do not include invalid output in the result set.

---

# 45. Extract Mode Integrity

If selected pages normalize to:

```text
1,3,4,5,8
```

expected output page count:

```text
5
```

The resulting PDF must contain exactly:

```text
5 pages
```

If not:

```text
operation fails
```

---

# 46. Range Integrity

For:

```text
4-8
```

expected pages:

```text
5
```

The output must contain:

```text
5 pages
```

Validate every output.

---

# 47. Every Page Integrity

Each generated page PDF must contain:

```text
1 page
```

Validate accordingly.

---

# 48. ZIP Validation

After creating ZIP:

- verify it exists
- verify it is non-empty
- verify expected number of entries
- verify entries correspond to generated controlled output files

Do not trust ZIP creation success alone.

---

# 49. Failed Processing

If any required output fails:

- do not return successful result metadata
- do not expose partial files
- clean generated output safely
- mark operation failed
- log safe diagnostic context
- leave TTL cleanup as backstop

User-safe message:

```text
We couldn't split this PDF. Please try again.
```

Use more specific safe errors where appropriate.

---

# 50. Frontend Initial State

Replace the current Split PDF placeholder workspace.

Suggested:

```text
Split PDF

Extract pages or split a PDF into separate files.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to 50 MB
```

Use configured values from Laravel.

Do not hard-code limits into React.

---

# 51. Upload UI

Reuse the Merge PDF dropzone component where cleanly possible.

However Split accepts:

```text
one file
```

not multiple.

Do not create an awkward multi-file UI just for component reuse.

Shared primitives should support configuration.

---

# 52. Upload Progress

If the existing Merge implementation has real upload progress infrastructure, reuse it.

Show:

```text
Uploading…
```

with real progress where available.

After upload:

```text
Preparing your PDF…
```

while Laravel inspects the file.

Do not display fake processing percentages.

---

# 53. Inspection State

After inspection succeeds, show:

```text
report.pdf

24 pages
8.7 MB
```

Then display mode selection.

Do not ask the user for page numbers before page count is known.

---

# 54. Mode Selector

Provide clear choices:

```text
Extract pages
Split by ranges
Every page
```

Use accessible controls.

A segmented control, tabs, radio group, or equivalent is acceptable.

Do not use ambiguous labels such as:

```text
Custom
Advanced
Automatic
```

---

# 55. Extract Pages UI

Provide an input:

```text
Pages to extract
```

Placeholder:

```text
1, 3-5, 8
```

Helper:

```text
Enter page numbers or ranges separated by commas.
```

Show document page range:

```text
Pages 1–24
```

Validate client-side for immediate UX.

Laravel remains authoritative.

---

# 56. Extract Selection Summary

Where useful, after valid client parsing show:

```text
7 pages selected
```

Do not pretend the client result is authoritative.

If input is invalid, show an inline error.

---

# 57. Split by Ranges UI

Allow users to add range rows.

Example:

```text
From    To

1       5
6       10
11      24

[ Add range ]
```

This is preferable to requiring users to learn a complex range string for multiple outputs.

Each row represents one output PDF.

---

# 58. Range Row Controls

Each range should support:

- start page
- end page
- remove range

Validate:

```text
>= 1
<= document page count
start <= end
```

Do not automatically reorder invalid ranges.

---

# 59. Initial Range

When Split by Ranges is selected, start with one range row.

Do not generate dozens automatically.

User explicitly adds ranges.

---

# 60. Every Page UI

Show concise confirmation:

```text
This will create 24 PDF files — one for each page.
```

If page count exceeds configured maximum:

```text
This PDF has 84 pages. Splitting every page is limited to 50 output files.
```

Disable processing for that mode.

Do not silently truncate.

---

# 61. Primary Action

Use mode-aware action copy.

For Extract Pages:

```text
Extract pages
```

For Split by Ranges:

```text
Split PDF
```

For Every Page:

```text
Split every page
```

Do not use generic:

```text
Submit
```

---

# 62. Processing State

After Stage 2 submission:

```text
Splitting your PDF…
```

Disable:

- mode changes
- page input changes
- range edits
- repeated submission

Keep the interface visually stable.

---

# 63. Result — Single PDF

Example:

```text
Your PDF is ready

7 pages
2.1 MB

[ Download PDF ]

Files are automatically deleted after 60 minutes.

[ Split another PDF ]
```

Use actual backend metadata.

---

# 64. Result — Multiple PDFs

Example:

```text
Your files are ready

3 PDFs
12.4 MB total

[ Download all ]

Individual files

pages-1-5.pdf      1.8 MB   [ Download ]
pages-6-10.pdf     2.3 MB   [ Download ]
pages-11-24.pdf    8.3 MB   [ Download ]

Files are automatically deleted after 60 minutes.

[ Split another PDF ]
```

Do not make individual download buttons more prominent than:

```text
Download all
```

---

# 65. Result — Every Page

Example:

```text
Your files are ready

24 PDFs

[ Download all ]

Individual files
...
```

Do not render an enormous unbounded interface for large result counts.

For up to 50 outputs, use a compact scrollable/list presentation if necessary.

Maintain accessibility.

---

# 66. Split Another PDF

Provide:

```text
Split another PDF
```

Reset frontend state:

- source file
- operation capability
- page count
- selected mode
- page input
- ranges
- result
- errors
- progress

Previous server operation remains available until TTL expiration.

---

# 67. Source Replacement

Before processing, allow the user to:

```text
Choose another PDF
```

If an inspected operation already exists and the user replaces the source, safely abandon/clean the old operation where practical.

Do not leave unnecessary temporary files solely because the user changed selection.

TTL cleanup remains the backstop.

---

# 68. Error Handling

User-safe errors include:

```text
This file does not appear to be a valid PDF.
```

```text
This PDF is password protected. Unlock it before splitting.
```

```text
Enter at least one page.
```

```text
Page 28 does not exist. This PDF has 24 pages.
```

```text
The range 8-3 is invalid.
```

```text
You can create up to 50 output files at once.
```

```text
We couldn't split this PDF. Please try again.
```

Do not expose internals.

---

# 69. Operation Expiration

Because this is two-stage, the user may leave the page open until the server operation expires.

If Stage 2 receives an expired operation:

Return a controlled error equivalent to:

```text
This PDF has expired. Upload it again to continue.
```

Frontend should allow immediate reset/re-upload.

Do not expose:

```text
404 operation missing
```

as raw technical copy in the tool UI.

---

# 70. Privacy Copy

Use accurate copy:

```text
Your PDF is stored temporarily for processing and automatically deleted after the temporary processing window.
```

Where displaying TTL:

```text
Files are automatically deleted after 60 minutes.
```

Use server configuration.

Do not claim client-only processing.

---

# 71. Advertising

Preserve existing ad architecture.

Use:

```text
tool-top
tool-result
content-inline
```

Do not place advertisements inside:

- file dropzone
- mode selector
- range controls
- processing controls
- result action group

For multiple results:

```text
Download all
```

must remain unmistakably the real primary download action.

---

# 72. Supporting Content

Below the tool, add concise useful content.

Suggested:

```text
How to split a PDF

1. Upload your PDF.
2. Choose how you want to split it.
3. Select pages or ranges.
4. Split the document.
5. Download your files.
```

Also explain the three modes briefly.

Do not create SEO filler.

---

# 73. Related Tools

Use existing ToolRegistry infrastructure.

Relevant:

- Merge PDF
- Extract PDF Pages
- Delete PDF Pages
- Rotate PDF
- Compress PDF

Do not duplicate tool metadata in React.

Do not imply placeholder tools are operational.

---

# 74. SEO

Use existing server-side SEO.

Suggested existing metadata:

```text
Split PDF Online | Benchly Labs
```

Description:

```text
Split PDF files by page or range and download the pages you need.
```

Keep natural wording.

Do not keyword-stuff.

---

# 75. Analytics

Use the existing analytics abstraction.

Safe events:

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Potential safe properties:

```text
tool = split-pdf
mode = extract | ranges | every-page
source_page_count
output_count
duration
```

Do NOT include:

- filenames
- page contents
- capability tokens
- filesystem paths

---

# 76. No Database Persistence

Do not introduce database persistence.

Workflow remains:

```text
anonymous
+
temporary
+
filesystem-backed
+
synchronous
```

Operation metadata remains temporary infrastructure.

---

# 77. No Authentication

Do not introduce accounts.

Do not introduce:

- login
- registration
- saved files
- history

---

# 78. No Queue

Keep Split PDF synchronous.

Do not introduce Redis.

If actual qpdf testing shows a significant issue with processing up to the configured output maximum, report measured evidence before changing architecture.

---

# 79. PHP ZIP Requirement

Check whether PHP's ZIP extension is available:

```bash
php -m
```

Verify:

```text
zip
```

or `ZipArchive` availability.

If unavailable:

- do not silently install arbitrary system components
- report the requirement
- keep implementation appropriately testable
- do not replace ZIP with an unsafe shell command

If available, use it.

---

# 80. Memory Safety

Do not load complete PDFs or ZIPs into PHP memory unnecessarily.

Use filesystem operations and streaming downloads.

Do not:

```php
file_get_contents()
```

large generated outputs unless required.

Existing:

```text
memory_limit=128M
```

should remain viable.

---

# 81. Output Count Safety

The configured output maximum exists partly to protect:

- CPU
- filesystem
- qpdf invocation count
- ZIP generation
- response metadata
- UI size

Do not provide a frontend-only maximum.

Laravel must enforce it.

---

# 82. Logging

Safe failure context may include:

```text
operation ID
tool = split-pdf
mode
source page count
requested output count
processing duration
failure category
```

Do not log:

- operation capability
- download capabilities
- document content
- raw unsafe page input
- sensitive command data

Normalized page/range information may only be logged if genuinely needed.

Prefer not to log user selections unnecessarily.

---

# 83. Tests — Inspection

Test:

- valid PDF accepted
- invalid PDF rejected
- renamed fake PDF rejected
- encrypted PDF rejected
- oversized PDF rejected
- page count returned
- safe source metadata returned
- operation capability generated
- physical paths not returned
- operation enters correct inspected state

---

# 84. Tests — Operation Authorization

Test:

- correct capability authorizes Stage 2
- invalid capability rejected
- another operation's capability rejected
- expired operation rejected
- malformed UUID rejected
- capability hash not exposed
- filesystem path cannot be supplied

---

# 85. Tests — Page Parser

Test:

```text
1
1-5
1,3,5
1, 3-5, 8
```

Test invalid:

```text
0
-1
8-3
abc
1-z
1;
../
--option
```

Test pages above actual page count.

---

# 86. Tests — Deduplication

Extract mode:

```text
1,2,2,3
```

normalizes appropriately.

Test:

```text
1-5,3-7
```

does not accidentally duplicate overlapping pages.

---

# 87. Tests — Range Mode

Test:

```text
1-5
6-10
11-20
```

creates three requested outputs.

Test overlapping ranges are permitted:

```text
1-5
4-8
```

Test invalid range rejected.

Test range above page count rejected.

---

# 88. Tests — Every Page

Test:

```text
5-page source
```

creates:

```text
5 one-page outputs
```

Test page count exceeding:

```text
PDF_SPLIT_MAX_OUTPUTS
```

is rejected.

Use configuration overrides rather than coupling every test to 50.

---

# 89. Tests — Output Integrity

For Extract:

```text
selected page count == result page count
```

For Ranges:

```text
range size == individual result page count
```

For Every Page:

```text
each result == 1 page
```

Any mismatch must fail the operation.

---

# 90. Tests — ZIP

Test:

- multiple results create ZIP
- ZIP exists
- ZIP non-empty
- expected number of entries
- controlled filenames
- no path traversal entries
- ZIP contains only expected generated PDFs
- ZIP downloadable through capability system

---

# 91. Tests — Single Result

Test:

- one result does not require ZIP
- public filename correct
- PDF content type correct
- no-store headers present

---

# 92. Tests — Multiple Downloads

Test:

- Download All returns ZIP
- individual result download works if implemented
- invalid output ID rejected
- arbitrary filename rejected
- arbitrary filesystem path rejected
- expired result inaccessible
- incorrect capability inaccessible

---

# 93. Tests — Failure

Test qpdf:

- unavailable
- timeout
- non-zero exit
- missing output
- invalid output
- wrong page count

Verify:

- no successful result returned
- partial result not exposed
- operation handled safely

---

# 94. Tests — Cleanup

Existing cleanup tests remain green.

Add two-stage coverage where necessary:

- fresh inspected operation survives cleanup
- expired inspected operation is removed
- actively processing split survives cleanup
- completed expired split removed
- generated ZIP removed with operation

---

# 95. Tests — Routes

Test:

```text
GET /pdf/split
```

Test inspection endpoint.

Test processing endpoint.

Test relevant rate limiting where practical.

Existing Merge PDF routes and functionality must remain unaffected.

---

# 96. Regression

Existing:

```text
42 tests
193 assertions
```

must continue to pass before new tests are counted.

Do not remove Merge PDF tests.

Do not weaken PDF-CORE security tests.

---

# 97. Frontend Type Safety

Define appropriate types for:

```text
Split inspection result
Split mode
Page range
Split result
Individual output
Validation errors
```

Avoid `any`.

Reuse existing tool configuration types.

---

# 98. Frontend Reuse

Reuse Merge PDF primitives where appropriate:

- dropzone
- file-size formatter
- progress handling
- result shell
- error components
- analytics abstraction

Do not force reuse when Split requires different behavior.

Extract genuinely reusable primitives if Merge implementation revealed duplication.

Do not perform a large unrelated refactor.

---

# 99. Accessibility

Ensure:

- upload accessible by keyboard
- mode selector keyboard accessible
- range fields have labels
- remove-range controls have accessible names
- errors associated with fields
- processing state announced
- success state announced
- result download controls accessible
- focus behavior sensible after inspection and completion

---

# 100. Mobile

The entire flow must work on mobile.

Range rows must not require horizontal scrolling.

Use a mobile-friendly arrangement such as:

```text
From [ 1 ]
To   [ 5 ]

Remove
```

when necessary.

Multiple output results must remain readable.

---

# 101. Visual Hierarchy

Initial primary action:

```text
Select PDF
```

After inspection:

```text
Extract pages
```

or:

```text
Split PDF
```

After completion:

```text
Download PDF
```

or:

```text
Download all
```

Do not allow ads or secondary controls to compete with the current primary action.

---

# 102. Real qpdf Verification

qpdf 12.4.2 is now installed.

Therefore real end-to-end verification IS expected.

Create/use small safe PDF fixtures.

Verify:

### Extract

Source:

```text
5 pages
```

Selection:

```text
1,3-4
```

Result:

```text
3 pages
```

### Ranges

Source:

```text
5 pages
```

Ranges:

```text
1-2
3-5
```

Results:

```text
2 pages
3 pages
```

### Every Page

Source:

```text
5 pages
```

Result:

```text
5 PDFs
1 page each
```

Verify ZIP contains all five.

---

# 103. Real Ordering Verification

For Extract mode, use distinguishable page content where practical.

Source pages:

```text
PAGE 1
PAGE 2
PAGE 3
PAGE 4
PAGE 5
```

Selection:

```text
1,3-4
```

Verify output order is:

```text
PAGE 1
PAGE 3
PAGE 4
```

Do not rely only on output page count if a safe fixture can verify ordering.

---

# 104. PHP Environment Verification

Recheck:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Expected local changes currently include:

```text
upload_max_filesize=50M
post_max_size=128M
```

Report actual values.

Do not modify them unnecessarily.

---

# 105. Required Verification

Before completion run:

```bash
qpdf --version
```

Run:

```bash
php artisan test
```

Run Pint:

```bash
./vendor/bin/pint --test
```

or project-established equivalent.

Run:

```bash
pnpm exec tsc --noEmit
```

Run:

```bash
pnpm build
```

Run:

```bash
php artisan tools:cleanup
```

Inspect:

- routes
- scheduled tasks
- ZIP extension
- PHP limits

Perform real qpdf integration verification.

---

# 106. Browser Verification

If browser tooling is available, verify:

```text
http://benchlylabs.test/pdf/split
```

Desktop and mobile.

Verify:

- initial upload
- upload progress
- inspection state
- source metadata
- Extract Pages
- invalid page input
- Split by Ranges
- add/remove ranges
- Every Page
- processing state
- single result
- multiple results
- Download All
- individual downloads if implemented
- Split another PDF
- expired-operation behavior where practical
- ad separation
- keyboard behavior
- browser console

If browser tooling remains unavailable, report that limitation accurately.

---

# 107. Completion Report

When complete, report:

## Split Flow

Describe the implemented flow.

---

## Modes

Report status of:

```text
Extract Pages
Split by Ranges
Every Page
```

---

## Backend

Report:

- inspection action
- split action
- requests
- controllers
- page parser
- QpdfProcessor additions
- operation lifecycle changes
- ZIP handling

---

## Frontend

Report:

- upload
- inspection state
- mode selection
- page selection
- range controls
- processing state
- result UI
- download behavior
- mobile/accessibility

---

## Security

Confirm:

- private storage
- structural validation
- encrypted PDF rejection
- capability-protected Stage 2
- safe page parsing
- no raw qpdf page syntax
- controlled output names
- output validation
- private/no-store downloads
- no filesystem paths exposed

---

## Limits

Report actual values:

```text
maximum source file size
maximum output count
temporary TTL
qpdf timeout
```

---

## qpdf

Report:

```text
Version
Real Extract test
Real Ranges test
Real Every Page test
```

---

## ZIP

Report:

```text
ZipArchive available: yes/no
Download All verified: yes/no
```

---

## PHP

Report:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

---

## Routes

List added/modified routes.

---

## Important Files Created

List them.

---

## Important Files Modified

List them.

---

## Packages Installed

If none:

```text
No new packages.
```

---

## Tests

Report exact:

```text
Tests: XX passed
Assertions: XX
```

---

## Pint

Report actual result.

---

## TypeScript

Report actual result.

---

## Build

Report actual result.

---

## Browser Verification

Report only what was actually verified.

---

## Deviations

If none:

```text
No deviations.
```

---

# 108. Acceptance Criteria

PDF-SPLIT-001 is complete when:

1. `/pdf/split` is operational.

2. Exactly one source PDF can be uploaded.

3. Existing server PDF validation is reused.

4. Invalid PDFs are rejected.

5. Encrypted PDFs are rejected.

6. Source PDF is stored privately.

7. Source page count is inspected server-side.

8. Source file size is returned safely.

9. Two-stage processing avoids re-uploading the source.

10. Stage 2 requires an opaque capability.

11. Operation UUID alone is insufficient authorization.

12. Capability is cryptographically random.

13. Capability is not logged.

14. Capability hash is not exposed.

15. Expired operations cannot be processed.

16. Extract Pages mode works.

17. Split by Ranges mode works.

18. Every Page mode works.

19. Page selection is parsed server-side.

20. Raw page input is never passed directly to qpdf.

21. Page 0 is rejected.

22. Negative pages are rejected.

23. Pages beyond document page count are rejected.

24. Reversed ranges are rejected.

25. Extract mode deduplicates overlapping page selection appropriately.

26. Independent split ranges may overlap.

27. Maximum output count is centrally configurable.

28. Default maximum output count is 50.

29. Every Page respects maximum output count.

30. QpdfProcessor owns qpdf syntax.

31. Split action owns operation orchestration.

32. Controllers remain thin.

33. Every generated PDF is validated.

34. Every generated PDF has expected page count.

35. Partial invalid result sets are not exposed.

36. Single output downloads directly as PDF.

37. Multiple outputs provide Download All ZIP.

38. ZIP contains expected outputs.

39. ZIP entries use controlled filenames.

40. ZIP cannot contain path traversal entries.

41. Temporary downloads remain capability protected.

42. Multiple outputs do not expose arbitrary filesystem access.

43. Downloads use private/no-store cache behavior.

44. `nosniff` remains present.

45. Frontend provides accessible upload.

46. Frontend displays actual page count.

47. Extract Pages has understandable page syntax.

48. Split by Ranges provides range rows.

49. Range rows can be added.

50. Range rows can be removed.

51. Every Page clearly states expected output count.

52. Client provides immediate validation feedback.

53. Server remains authoritative.

54. Processing state prevents duplicate submission.

55. Single result UI works.

56. Multiple result UI works.

57. Split another PDF resets client state.

58. Privacy copy uses configured TTL.

59. Existing advertising separation is preserved.

60. No database persistence is introduced.

61. No authentication is introduced.

62. No queue is introduced.

63. Redis is not introduced.

64. R2 is not introduced.

65. Ghostscript is not introduced.

66. ImageMagick is not introduced.

67. LibreOffice is not introduced.

68. PDF.js is not introduced.

69. OCR is not introduced.

70. Merge PDF remains operational.

71. PDF-CORE security behavior remains intact.

72. Cleanup supports inspected operations.

73. Cleanup supports completed split operations.

74. qpdf 12.4.2 is verified locally.

75. Real Extract processing is verified.

76. Real Range processing is verified.

77. Real Every Page processing is verified.

78. ZIP generation is verified.

79. Tests pass.

80. Pint passes.

81. TypeScript passes.

82. Production build passes.

---

# 109. Important Implementation Rules

1. Inspect before modifying.

2. Reuse PDF-CORE infrastructure.

3. Reuse Merge PDF primitives where appropriate.

4. Do not create another upload architecture.

5. Do not create another operation architecture.

6. Do not create another download architecture.

7. Do not duplicate PDF validation.

8. Laravel remains authoritative.

9. Never pass raw page syntax to qpdf.

10. Never trust client page validation.

11. Never expose filesystem paths.

12. Never expose operation metadata paths.

13. Never use UUID alone as Stage 2 authorization.

14. Never log capabilities.

15. Never log download tokens.

16. Never expose raw qpdf errors.

17. Never return invalid outputs.

18. Validate page-count integrity.

19. Keep physical filenames controlled.

20. Keep ZIP entry names controlled.

21. Do not allow arbitrary download filenames to resolve paths.

22. Keep temporary results non-cacheable.

23. Enforce maximum output count server-side.

24. Keep controllers thin.

25. Keep qpdf syntax in QpdfProcessor.

26. Keep application orchestration in actions.

27. Do not introduce authentication.

28. Do not introduce database persistence.

29. Do not introduce queues.

30. Do not introduce Redis.

31. Do not introduce R2.

32. Do not introduce third-party PDF APIs.

33. Do not introduce Ghostscript.

34. Do not introduce ImageMagick.

35. Do not introduce LibreOffice.

36. Do not introduce PDF.js.

37. Do not introduce OCR.

38. Do not implement page thumbnails.

39. Do not implement graphical page editing.

40. Do not implement unrelated PDF tools.

41. Preserve Merge PDF behavior.

42. Run real qpdf verification.

43. Run the full regression suite.

44. Verify ZIP support.

45. Verify production build.

---

# 110. Scope Boundary

This ticket implements:

```text
SPLIT PDF
```

only.

Architecture:

```text
GET /pdf/split
        │
        ▼
Split PDF UI
        │
        │ source PDF
        ▼
POST /pdf/split/inspect
        │
        ▼
Upload Validation
        │
        ▼
ToolOperation
        │
        ▼
PdfInspector
        │
        ├── valid
        ├── unencrypted
        ├── page count
        └── file size
        │
        ▼
Operation Capability
        │
        ▼
Split Mode UI
        │
        ├── Extract Pages
        ├── Split by Ranges
        └── Every Page
        │
        ▼
POST /pdf/split/process
        │
        ▼
Capability Validation
        │
        ▼
Page Selection Parser
        │
        ▼
SplitPdf Action
        │
        ▼
QpdfProcessor
        │
        ▼
Generated PDF(s)
        │
        ▼
Output Validation
        │
        ├── structural validity
        └── page-count integrity
        │
        ├───────────────┐
        │               │
   Single PDF      Multiple PDFs
        │               │
        │               ▼
        │          ZIP Packaging
        │               │
        └───────┬───────┘
                ▼
          ToolDownload
                │
                ▼
       Capability Download
```

---

# 111. Next Ticket

After PDF-SPLIT-001 is complete:

```text
STOP
```

Do not automatically begin another tool.

The likely next tool will be:

```text
PDF-ROTATE-001 — Rotate PDF
```

or:

```text
PDF-COMPRESS-001 — Compress PDF
```

The next choice should be made after reviewing the Split implementation and deciding whether to continue qpdf-native tools before introducing the separate rendering/compression engine required for more complex transformations.

---

# 112. Stop Condition

Once PDF-SPLIT-001:

- is implemented
- supports all three split modes
- securely handles the two-stage operation
- validates page selections server-side
- processes through qpdf
- validates every output
- packages multiple outputs safely
- supports secure downloads
- works with cleanup
- passes real qpdf verification
- passes all tests
- passes Pint
- passes TypeScript
- passes production build
- has browser verification where tooling is available
- has a complete implementation report

STOP.

Wait for the next instruction.