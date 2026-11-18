# PDF-EXTRACT-PAGES-001 — Extract PDF Pages

## Objective

Make the existing Benchly Labs route operational:

```text
/pdf/extract-pages
```

The tool allows an anonymous user to upload one PDF, select pages or page ranges, and download **one new PDF containing only those selected pages**.

Example:

```text
Source:
10 pages

Extract:
1,3-5,9

Result:
5-page PDF containing original pages:
1,3,4,5,9
```

Public result filename:

```text
extracted-pages.pdf
```

This ticket is intentionally smaller than previous PDF tickets.

The extraction capability already exists through:

```text
PDF-SPLIT-001
```

and has subsequently been reused by:

```text
PDF-DELETE-PAGES-001
```

Therefore:

> Do not build another extraction engine.

This ticket should primarily expose the existing extraction capability through a focused `/pdf/extract-pages` product surface.

---

# 1. Current Baseline

Project root:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local URL:

```text
http://benchlylabs.test
```

Current environment:

```text
Laravel 13
React 19
Inertia React
TypeScript
Tailwind CSS 4
shadcn/ui
PostgreSQL
Pest
Laravel Herd
qpdf 12.4.2
```

Current verified test baseline:

```text
78 tests
325 assertions
```

Existing operational PDF tools:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
```

Existing infrastructure includes:

- private PDF uploads
- structural PDF validation
- MIME validation
- encrypted-PDF detection
- source inspection
- page-count inspection
- secure two-stage processing
- hashed processing capabilities
- capability expiration
- shared server-side page parser
- normalized page selections
- qpdf page extraction
- controlled operation storage
- output validation
- page-count integrity checks
- capability-protected downloads
- cleanup
- rate limiting
- safe analytics/logging
- reusable PDF frontend primitives

Inspect the existing implementation before changing anything.

---

# 2. Core Requirement

Implement:

```text
Extract PDF Pages
```

One source PDF:

```text
source.pdf
```

plus selected pages:

```text
1,3-5,9
```

produces:

```text
extracted-pages.pdf
```

containing:

```text
1
3
4
5
9
```

from the original document.

---

# 3. Product Separation

Benchly Labs now has:

```text
Split PDF
```

and:

```text
Extract PDF Pages
```

They are related but have different user intent.

### Split PDF

Used when a user wants to divide one PDF into multiple documents.

Examples:

```text
1-3
4-8
9-12
```

or:

```text
every page
```

### Extract PDF Pages

Used when a user wants to create **one PDF from selected pages**.

Example:

```text
1,3,7-10
```

Result:

```text
one PDF
```

Do not make `/pdf/extract-pages` look like another Split PDF interface.

The UI should focus only on:

```text
Select pages → Extract → Download
```

---

# 4. Architecture Principle

This ticket MUST reuse the existing extraction implementation.

Desired architecture:

```text
ExtractPdfPages
        ↓
existing normalized page parser
        ↓
existing QpdfProcessor page extraction
        ↓
result.pdf
```

Do NOT implement:

```text
another qpdf extraction method
another page parser
another upload architecture
another operation architecture
another processing capability
another download architecture
```

---

# 5. Explicit Non-Scope

Do NOT implement:

- multiple output PDFs
- ZIP output
- split-by-ranges mode
- every-page mode
- page deletion
- page rotation
- page reordering
- thumbnails
- graphical page selection
- PDF.js
- compression
- OCR
- annotations
- password entry
- authentication
- database persistence
- queues
- Redis
- Cloudflare R2
- Ghostscript
- ImageMagick
- LibreOffice

This tool produces:

```text
exactly one PDF
```

---

# 6. Source Rules

Accept:

```text
exactly one PDF
```

Maximum size:

```text
TOOLS_MAX_UPLOAD_SIZE_MB
```

Current default:

```text
50 MB
```

Use server configuration.

Do not hard-code limits independently in React.

---

# 7. Encrypted PDFs

Encrypted/password-protected PDFs are not supported by this tool.

Reject during inspection.

User-safe message:

```text
This PDF is password protected. Unlock it before extracting pages.
```

Do not request a password.

The future:

```text
/pdf/unlock
```

tool will handle unlocking.

---

# 8. Workflow

Use the existing two-stage PDF workflow:

```text
GET /pdf/extract-pages
        ↓
Upload PDF
        ↓
POST inspection
        ↓
Validate
        ↓
Private ToolOperation
        ↓
Inspect page count
        ↓
Return safe metadata
        +
processing capability
        ↓
User enters pages
        ↓
POST process
        ↓
Authorize capability
        ↓
Parse + normalize pages
        ↓
Existing qpdf extraction
        ↓
Validate output
        ↓
Generate download capability
        ↓
Download extracted-pages.pdf
```

Do not upload the source twice.

---

# 9. Stage 1 — Inspection

Reuse the generic single-PDF inspection flow already used by:

```text
Split
Rotate
Delete Pages
```

Stage 1 must provide safe metadata:

```text
filename
fileSize
pageCount
operationId
processingCapability
expiresAt
```

Do NOT return:

- physical paths
- qpdf executable
- operation metadata paths
- capability hash
- internal filenames

---

# 10. Processing Authorization

Stage 2 MUST use the established processing capability.

Operation UUID alone remains insufficient.

Preserve:

- cryptographically random capability
- hashed capability storage
- expiration
- operation binding
- timing-safe verification where implemented
- no capability logging
- no capability analytics

Invalid page input must NOT unnecessarily consume the capability if the existing architecture supports validating before transitioning the operation into processing.

Preserve the behavior established by Delete Pages:

```text
invalid user selection
→ validation error
→ capability remains usable
```

Do not force the user to re-upload because of a correctable page-range mistake.

---

# 11. Routes

Keep:

```text
GET /pdf/extract-pages
```

Add processing endpoints according to current conventions.

Expected equivalent:

```text
POST /pdf/extract-pages/inspect
POST /pdf/extract-pages/process
```

Apply existing tool rate limiting.

Do not create generic public qpdf endpoints.

---

# 12. Action

Create a focused application action such as:

```text
ExtractPdfPages
```

Suggested location:

```text
app/Actions/Tools/Pdf/ExtractPdfPages.php
```

Responsibilities:

1. authorize operation
2. verify expiration
3. resolve controlled source
4. obtain authoritative page count
5. parse page selection
6. normalize page selection
7. validate page bounds
8. ensure at least one page selected
9. determine expected output page count
10. transition operation into processing
11. call existing qpdf extraction capability
12. validate output
13. verify output page count
14. complete operation
15. issue download capability
16. return safe result metadata

Do not put qpdf syntax inside this action.

---

# 13. Reuse Split Extraction

Inspect:

```text
PDF-SPLIT-001
```

before implementation.

Split already supports:

```text
Extract Pages
```

mode.

The new action should reuse the underlying extraction capability rather than copying Split's implementation.

If Split currently contains extraction orchestration tightly coupled to Split-specific code, perform the **minimum narrowly scoped refactor** required to share it cleanly.

Do not rewrite Split PDF.

---

# 14. Shared Extraction Domain

If useful, establish a small reusable service/action boundary representing:

```text
Extract selected pages from one PDF into one PDF
```

For example:

```text
PdfPageExtractor
```

or equivalent.

However:

> Do not introduce abstraction solely for abstraction's sake.

If the existing QpdfProcessor extraction method is already the correct shared boundary, use it directly.

---

# 15. Controller

Keep controller thin.

Potential:

```text
ExtractPdfPagesInspectionController
ExtractPdfPagesController
```

or existing project conventions.

Controller must NOT:

- parse page syntax
- normalize page selection
- build qpdf arguments
- manipulate operation directories
- generate capability hashes
- inspect arbitrary filesystem paths

---

# 16. Page Parser

Reuse the existing server-side page parser.

Do NOT create:

```text
ExtractPageParser
```

Supported:

```text
1
1-5
1,3,5
1,3-5,8
```

Whitespace may be accepted according to existing parser behavior.

---

# 17. Page Validation

Every selected page must satisfy:

```text
page >= 1
page <= sourcePageCount
```

Reject:

```text
0
-1
abc
1-z
8-3
../
--help
@file
1;
```

Raw input must never reach qpdf.

---

# 18. Empty Selection

Reject:

```text
empty
```

or whitespace-only input.

User-safe error:

```text
Enter at least one page to extract.
```

---

# 19. Duplicate Pages

Normalize duplicates.

Input:

```text
1,2,2,3
```

Result pages:

```text
1,2,3
```

Do not duplicate page 2 in the output.

---

# 20. Overlapping Ranges

Normalize overlapping ranges.

Input:

```text
1-5,3-7
```

Result:

```text
1-7
```

Output:

```text
7 pages
```

Do not duplicate pages 3–5.

---

# 21. Page Ordering

The output should preserve normalized source order.

Example input:

```text
8,2,5
```

The established page parser/normalizer should determine canonical behavior.

For this product, preferred result is:

```text
2,5,8
```

because extraction is treated as selecting pages from the source, not page reordering.

Do NOT make Extract Pages an implicit reorder tool.

If the existing shared parser already normalizes into ascending source order, preserve that behavior.

---

# 22. Extract One Page

Valid:

```text
Source:
20 pages

Extract:
7
```

Result:

```text
1-page PDF
```

Do not require multiple pages.

---

# 23. Extract All Pages

Valid:

```text
Source:
5 pages

Extract:
1-5
```

Result:

```text
5-page PDF
```

Do not reject it.

This may not reduce the document, but it is still a valid extraction request.

---

# 24. One-Page Source

A one-page PDF is valid.

Selection:

```text
1
```

produces:

```text
1-page PDF
```

Unlike Delete Pages, a one-page source does not require a special blocked state.

---

# 25. Expected Output Count

Compute:

```text
expectedOutputPages =
count(uniqueNormalizedSelectedPages)
```

Example:

```text
Selection:
1,3-5,9
```

Expected:

```text
5 pages
```

Output must match.

---

# 26. qpdf

Reuse the existing controlled qpdf page extraction capability.

Conceptually:

```text
extractPages(
    input,
    output,
    normalizedPages
)
```

Do not add another qpdf method if one already exists.

---

# 27. qpdf Safety

Never construct a shell command by concatenating raw page input.

Bad:

```text
qpdf source.pdf --pages . {rawUserInput} -- result.pdf
```

The flow must remain:

```text
raw input
    ↓
server parser
    ↓
validated page numbers
    ↓
normalized controlled representation
    ↓
QpdfProcessor
```

Use structured process arguments.

---

# 28. Controlled Source

Continue private storage:

```text
storage/app/private/tools/{uuid}/input/
```

Physical filenames remain server-controlled.

Original filename is metadata only.

---

# 29. Controlled Output

Physical result:

```text
storage/app/private/tools/{uuid}/output/result.pdf
```

Public download filename:

```text
extracted-pages.pdf
```

Client cannot choose output paths or physical filenames.

---

# 30. Output Validation

After qpdf verify:

1. output exists
2. output non-empty
3. valid PDF structure
4. not unexpectedly encrypted
5. page count equals expected count
6. result belongs to controlled operation output

Only then complete the operation.

---

# 31. Content Integrity

Page count alone does not prove correct extraction.

Use distinguishable page fixtures for real qpdf verification.

Example:

```text
PAGE 1
PAGE 2
PAGE 3
PAGE 4
PAGE 5
```

Extract:

```text
1,3-4
```

Expected output:

```text
PAGE 1
PAGE 3
PAGE 4
```

in that order.

---

# 32. Processing Timeout

Continue using:

```text
PDF_PROCESS_TIMEOUT=30
```

No Extract-specific timeout.

---

# 33. Failure Handling

Handle:

- qpdf unavailable
- timeout
- non-zero exit
- missing result
- empty result
- invalid result
- incorrect page count

On failure:

- do not expose partial output
- do not issue download capability
- mark operation failed appropriately
- clean partial output where appropriate
- safe logs only
- TTL cleanup remains backstop

User-safe fallback:

```text
We couldn't extract these pages. Please try again.
```

---

# 34. Successful Response

Return safe metadata equivalent to:

```text
downloadUrl
filename
fileSize
pageCount
extractedPageCount
expiresAt
```

Do not return:

- physical paths
- qpdf arguments
- qpdf executable
- capability hash
- operation metadata location

---

# 35. Download

Reuse existing capability download infrastructure.

Do not create a new download route.

Filename:

```text
extracted-pages.pdf
```

Content-Type:

```text
application/pdf
```

Preserve:

```text
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 36. Frontend

Replace the placeholder workspace on:

```text
/pdf/extract-pages
```

with a focused interface.

Do not reproduce the entire Split PDF UI.

This tool has one purpose:

```text
select pages → extract
```

---

# 37. Initial State

Suggested:

```text
Extract PDF Pages

Create a new PDF from selected pages.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to 50 MB
```

Use actual server configuration.

---

# 38. Upload

Reuse established single-PDF upload primitives.

Support:

- drag/drop
- file picker
- keyboard interaction
- basic client file validation
- real upload progress where already supported

Server remains authoritative.

---

# 39. Inspection State

After inspection:

```text
report.pdf

24 pages
8.7 MB
```

Then reveal:

```text
Pages to extract
```

---

# 40. Page Input

Field:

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

Also show:

```text
Pages 1–24
```

---

# 41. Live Selection Count

When valid:

```text
5 pages selected
```

Use normalized count.

Do not count duplicates twice.

Example:

```text
1,2,2,3
```

must show:

```text
3 pages selected
```

---

# 42. Selection Summary

Where useful show:

```text
5 of 24 pages will be extracted
```

Keep the interface compact.

Do not add unnecessary cards.

---

# 43. Client Validation

Reuse the shared frontend page parser if one exists.

Validate:

- empty input
- invalid characters
- zero
- reversed range
- out-of-range pages
- duplicate normalization

Backend remains authoritative.

---

# 44. Primary Action

Use:

```text
Extract pages
```

Enable only after:

- inspection succeeds
- page selection is valid
- at least one page selected

Do not use generic:

```text
Submit
Continue
Process
```

---

# 45. Processing State

Display:

```text
Extracting pages…
```

Disable:

- page input
- source replacement
- duplicate submission

Do not show fake percentages.

---

# 46. Result State

Suggested:

```text
Your PDF is ready

5 pages
2.8 MB

5 pages extracted

[ Download PDF ]

Files are automatically deleted after 60 minutes.

[ Extract pages from another PDF ]
```

Use actual metadata.

---

# 47. Reset

Provide:

```text
Extract pages from another PDF
```

Reset:

- source
- capability
- page count
- selection
- progress
- errors
- result

Completed previous operation remains until TTL expiry.

---

# 48. Replace PDF

Before processing allow:

```text
Choose another PDF
```

If existing architecture supports safe abandoned-operation cleanup, use it.

TTL remains the cleanup backstop.

---

# 49. Errors

Examples:

```text
This file does not appear to be a valid PDF.
```

```text
This PDF is password protected. Unlock it before extracting pages.
```

```text
Enter at least one page to extract.
```

```text
Page 28 does not exist. This PDF has 24 pages.
```

```text
The range 8-3 is invalid.
```

```text
This PDF has expired. Upload it again to continue.
```

```text
We couldn't extract these pages. Please try again.
```

Never expose raw internal exceptions.

---

# 50. Privacy

Reuse accurate temporary-processing messaging.

Example:

```text
Your PDF is stored temporarily for processing and automatically deleted after the temporary processing window.
```

When showing duration, use configured TTL.

Do not claim processing happens only in the browser.

---

# 51. Advertising

Preserve:

```text
tool-top
tool-result
content-inline
```

Ads must not appear:

- inside upload controls
- between page field and its validation
- between result heading and Download PDF
- as something resembling the primary action

---

# 52. Supporting Content

Add concise content:

```text
How to extract pages from a PDF

1. Upload your PDF.
2. Enter the pages you want to keep.
3. Select Extract pages.
4. Download the new PDF.
```

Explain syntax:

```text
Use commas for individual pages and hyphens for ranges.

Example: 1, 3-5, 8
```

Keep concise and useful.

---

# 53. Related Tools

Use ToolRegistry.

Relevant:

```text
Split PDF
Delete PDF Pages
Rotate PDF
Merge PDF
Compress PDF
```

Do not hard-code tool metadata.

Do not imply placeholder tools are operational.

---

# 54. Operational Status

After this ticket, operational tools are:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
```

This status should remain server-controlled if the project has introduced availability metadata.

Do not maintain a second frontend-only availability list.

---

# 55. SEO

Use server-controlled SEO.

Suggested title:

```text
Extract PDF Pages Online | Benchly Labs
```

Description:

```text
Extract selected pages from a PDF and download them as a new PDF.
```

---

# 56. Analytics

Reuse existing analytics abstraction.

Safe events:

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Safe properties:

```text
tool = extract-pdf-pages
source_page_count
extracted_page_count
duration
```

Never include:

- filenames
- raw page-selection input
- page contents
- capability
- token
- filesystem path

---

# 57. Logging

Safe operational context:

```text
operation ID
tool = extract-pdf-pages
source page count
extracted page count
processing duration
failure category
```

Do not log:

- raw document contents
- capabilities
- download tokens
- absolute paths unnecessarily

---

# 58. No Database

Do not add:

```text
extractions
pdf_jobs
file_history
```

Continue anonymous temporary processing.

---

# 59. No Queue

Do not introduce:

```text
Redis
Laravel queues
workers
```

Extraction remains synchronous.

---

# 60. No ZIP

This tool produces:

```text
one PDF
```

Never ZIP the result.

---

# 61. Accessibility

Ensure:

- keyboard-accessible upload
- properly labeled page field
- associated helper/error text
- visible focus
- processing status announced
- success status announced
- download action accessible

Use semantic HTML controls.

---

# 62. Mobile

Verify:

- dropzone
- page input
- helper text
- validation
- Extract pages button
- result
- Download button

at narrow viewport widths.

No horizontal scrolling should be required.

---

# 63. Backend Tests — Inspection

Ensure Extract route integration covers:

- valid PDF
- invalid PDF
- encrypted PDF
- oversized PDF
- safe page count
- processing capability

Do not unnecessarily duplicate generic inspection tests.

---

# 64. Backend Tests — Capability

Verify:

- valid capability succeeds
- invalid capability rejected
- cross-operation capability rejected
- expired operation rejected
- malformed operation rejected
- UUID alone insufficient

Reuse helpers and generic coverage where possible.

---

# 65. Backend Tests — Extraction

Test:

```text
Source:
5 pages

Extract:
1,3-4
```

Expected:

```text
3 pages
```

---

# 66. Single Page Test

Extract:

```text
3
```

Expected:

```text
1-page result
```

---

# 67. All Pages Test

Source:

```text
5 pages
```

Extract:

```text
1-5
```

Expected:

```text
5-page result
```

---

# 68. Duplicate Test

Input:

```text
1,2,2,3
```

Expected output count:

```text
3
```

Do not duplicate page 2.

---

# 69. Overlap Test

Input:

```text
1-5,3-7
```

Expected:

```text
7 pages
```

---

# 70. Invalid Selection Tests

Test:

```text
empty
0
-1
8-3
out-of-range
malformed syntax
qpdf-like input
filesystem-like input
```

Correctable validation errors should not consume processing capability.

---

# 71. Output Integrity Tests

Test failure when:

- result missing
- result empty
- result invalid
- result page count differs from expected

No download capability on failure.

---

# 72. Download Tests

Verify filename:

```text
extracted-pages.pdf
```

Verify:

```text
Content-Type: application/pdf
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 73. Real qpdf Verification

qpdf 12.4.2 is installed.

Use real fixtures.

Required:

### Fixture

```text
5-page source
```

with distinguishable pages.

### Extraction

```text
1,3-4
```

Expected:

```text
3-page result
```

corresponding to:

```text
PAGE 1
PAGE 3
PAGE 4
```

Do not consider only qpdf exit status sufficient.

---

# 74. Real qpdf — Single Page

Verify:

```text
extract page 3
```

produces valid:

```text
1-page PDF
```

---

# 75. Real qpdf — All Pages

Verify:

```text
1-5
```

produces:

```text
5-page PDF
```

with correct order.

---

# 76. Regression

Current baseline:

```text
78 tests
325 assertions
```

All existing tests must remain green.

Specifically preserve:

```text
PDF Core
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
```

Do not weaken existing security tests.

---

# 77. Cleanup

Verify Extract operations use the existing cleanup lifecycle.

Do not create Extract-specific cleanup logic.

Existing TTL:

```text
TOOLS_TEMPORARY_FILE_TTL
```

remains authoritative.

---

# 78. Browser QA

Previous tickets reported automated browser control unavailable.

If still unavailable, do not claim automated verification.

Update manual QA tracking to include:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
```

For Extract manually verify:

- desktop
- mobile
- drag/drop
- file picker
- upload progress
- inspection
- page input
- duplicate selection
- ranges
- invalid ranges
- out-of-range pages
- processing
- result
- download
- reset
- keyboard interaction
- ad separation
- browser console

---

# 79. Required Verification

Run:

```bash
qpdf --version
```

Run:

```bash
php artisan test
```

Run:

```bash
./vendor/bin/pint --test
```

or established equivalent.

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
- scheduler
- qpdf configuration
- PHP upload limits

Perform real qpdf extraction verification.

---

# 80. Completion Report

Provide:

## Extract Pages Flow

Summarize the implemented workflow.

## Reuse

Explicitly report what was reused from:

```text
Split PDF
Delete PDF Pages
Rotate PDF
PDF Core
```

## Backend

Report:

- action
- request
- controller
- inspection reuse
- parser reuse
- qpdf extraction reuse
- output validation
- lifecycle behavior

## Frontend

Report:

- upload
- inspection
- page selection
- live count
- validation
- processing
- result
- accessibility/mobile behavior

## Security

Confirm:

- private source
- encrypted rejection
- processing capability
- raw input never reaches qpdf
- controlled output
- page-count integrity
- capability download
- no-store response

## qpdf

Report:

```text
Version:
Selected extraction verified:
Single-page extraction verified:
All-pages extraction verified:
Page order verified:
```

## Routes

List added/modified routes.

## Important Files Created

List them.

## Important Files Modified

List them.

## Packages

If none:

```text
No new packages.
```

## Tests

Report exact:

```text
Tests: XX passed
Assertions: XX
```

## Pint

Report result.

## TypeScript

Report result.

## Build

Report result.

## Browser Verification

Report only actual verification.

## Manual QA

Report current status for all operational PDF tools.

## Deviations

If none:

```text
No deviations.
```

---

# 81. Acceptance Criteria

PDF-EXTRACT-PAGES-001 is complete when:

1. `/pdf/extract-pages` is operational.
2. Exactly one PDF is accepted.
3. Existing upload validation is reused.
4. Existing structural validation is reused.
5. Encrypted PDFs are rejected.
6. Source remains private.
7. Source is uploaded once.
8. Existing single-PDF inspection is reused.
9. Page count is authoritative.
10. Stage 2 requires processing capability.
11. UUID alone is insufficient.
12. Existing server page parser is reused.
13. Empty selection is rejected.
14. Page 0 is rejected.
15. Negative pages are rejected.
16. Reversed ranges are rejected.
17. Out-of-range pages are rejected.
18. Malformed syntax is rejected.
19. Duplicate pages normalize.
20. Overlapping ranges normalize.
21. Extracting one page works.
22. Extracting all pages works.
23. Selected pages remain in source order.
24. Extract Pages does not become a page-reordering tool.
25. Existing qpdf extraction capability is reused.
26. Raw page input never reaches qpdf.
27. Controllers remain thin.
28. Output path is controlled.
29. Output exists before success.
30. Output is non-empty.
31. Output is structurally valid.
32. Output page count equals normalized selected count.
33. Real qpdf extraction is verified.
34. Correct source pages are verified.
35. Result downloads as `extracted-pages.pdf`.
36. Existing download infrastructure is reused.
37. Download is private/no-store.
38. `nosniff` remains enabled.
39. UI is focused specifically on extraction.
40. UI shows source page count.
41. UI provides page/range input.
42. UI shows normalized selected count.
43. UI validates obvious mistakes immediately.
44. Correctable validation errors do not unnecessarily consume capability.
45. Processing prevents duplicate submission.
46. Result displays actual page count.
47. Result displays actual size.
48. Reset works.
49. Privacy copy uses configured TTL.
50. Ads remain separate from tool actions.
51. Existing analytics abstraction is reused.
52. No database persistence is added.
53. No authentication is added.
54. No queue is added.
55. Redis is not added.
56. R2 is not added.
57. Ghostscript is not added.
58. ImageMagick is not added.
59. LibreOffice is not added.
60. PDF.js is not added.
61. OCR is not added.
62. ZIP is not added.
63. Merge remains operational.
64. Split remains operational.
65. Rotate remains operational.
66. Delete Pages remains operational.
67. PDF Core security remains intact.
68. Existing cleanup handles Extract operations.
69. qpdf 12.4.2 is verified.
70. Selected extraction is verified using real qpdf.
71. Single-page extraction is verified.
72. All-page extraction is verified.
73. Source ordering is verified.
74. Existing tests remain green.
75. New tests pass.
76. Pint passes.
77. TypeScript passes.
78. Production build passes.
79. Manual QA status remains accurate.

---

# 82. Implementation Rules

1. Inspect existing code first.
2. Treat this as reuse, not new infrastructure.
3. Reuse single-PDF inspection.
4. Reuse processing capability.
5. Reuse page parser.
6. Reuse qpdf extraction.
7. Reuse output validation.
8. Reuse download infrastructure.
9. Reuse cleanup.
10. Reuse frontend primitives.
11. Do not duplicate Split extraction internals.
12. Do not create another page parser.
13. Do not create another qpdf extraction method unnecessarily.
14. Never pass raw page input to qpdf.
15. Never trust client validation.
16. Never expose paths.
17. Never log capabilities.
18. Never expose raw qpdf errors.
19. Never return invalid output.
20. Validate expected page count.
21. Preserve source ordering.
22. Do not turn extraction into reordering.
23. Keep files private.
24. Keep downloads non-cacheable.
25. Keep controllers thin.
26. Keep qpdf syntax in QpdfProcessor.
27. Keep orchestration in actions.
28. No auth.
29. No database persistence.
30. No queues.
31. No Redis.
32. No R2.
33. No Ghostscript.
34. No ImageMagick.
35. No LibreOffice.
36. No PDF.js.
37. No OCR.
38. No thumbnails.
39. No ZIP.
40. No unrelated tools.
41. Preserve Merge.
42. Preserve Split.
43. Preserve Rotate.
44. Preserve Delete Pages.
45. Run real qpdf verification.
46. Run full regression suite.

---

# 83. Architecture

```text
GET /pdf/extract-pages
        │
        ▼
Extract Pages UI
        │
        │ source PDF
        ▼
POST /pdf/extract-pages/inspect
        │
        ▼
Shared PDF Inspection
        │
        ├── validation
        ├── encryption check
        ├── page count
        └── file size
        │
        ▼
Processing Capability
        │
        ▼
Pages to Extract
        │
        ▼
Shared Page Parser
        │
        ▼
Normalized Selected Pages
        │
        ▼
POST /pdf/extract-pages/process
        │
        ▼
Capability Authorization
        │
        ▼
ExtractPdfPages
        │
        ▼
Existing Qpdf Page Extraction
        │
        ▼
result.pdf
        │
        ▼
Output Validation
        │
        ├── valid PDF
        ├── expected page count
        └── controlled output
        │
        ▼
ToolDownload
        │
        ▼
extracted-pages.pdf
```

---

# 84. Next Ticket

After PDF-EXTRACT-PAGES-001:

```text
STOP
```

Do not automatically begin another implementation.

Recommended next ticket:

```text
PDF-PROTECT-001 — Protect PDF
```

That ticket is an architectural step beyond the current page-manipulation family because it introduces password/encryption handling.

It should define:

- password validation rules
- confirmation field
- qpdf encryption configuration
- supported encryption strength
- safe password handling
- process argument secret exposure considerations
- password exclusion from logs/analytics/metadata
- temporary operation behavior
- encrypted-output verification
- download behavior
- interaction with `/pdf/unlock`

Do not implement Protect PDF as part of this ticket.

---

# 85. Stop Condition

Once PDF-EXTRACT-PAGES-001:

- is operational
- reuses existing inspection
- reuses capability authorization
- reuses the shared page parser
- reuses existing qpdf extraction
- produces one controlled PDF
- validates expected page count
- verifies actual extracted pages
- downloads securely as `extracted-pages.pdf`
- passes real qpdf verification
- passes regression tests
- passes Pint
- passes TypeScript
- passes production build
- updates manual QA tracking
- produces its implementation record

STOP.

Wait for the next instruction.