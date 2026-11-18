# PDF-ROTATE-001 — Rotate PDF

## Objective

Implement the next operational PDF tool for Benchly Labs:

```text
Rotate PDF
```

Public URL:

```text
/pdf/rotate
```

The tool allows an anonymous user to upload one PDF and rotate:

- all pages, or
- selected pages/ranges

using:

- 90° clockwise
- 90° counterclockwise
- 180°

The implementation MUST build directly on:

```text
FOUNDATION-001
PDF-CORE-001
PDF-MERGE-001
PDF-SPLIT-001
```

Reuse the existing:

- PDF validation
- PDF inspection
- page-selection parser
- two-stage operation workflow
- processing capabilities
- qpdf integration
- operation lifecycle
- private temporary storage
- capability downloads
- cleanup
- rate limiting
- analytics/logging
- frontend PDF upload primitives

Do NOT introduce another PDF-processing architecture.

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

Current relevant environment:

```text
qpdf 12.4.2
PHP ZIP available
upload_max_filesize=50M
post_max_size=128M
```

Existing test baseline:

```text
65 tests
262 assertions
```

Existing Split PDF implementation already provides:

- secure two-stage upload/processing
- source PDF inspection
- page-count discovery
- hashed processing capabilities
- operation expiry
- server-side page parsing
- injection protection
- private result downloads
- page-range validation
- responsive upload/processing/result UI patterns

Inspect the existing implementation before modifying anything.

---

# 2. Scope

Rotate PDF supports:

```text
One source PDF
```

with:

```text
Rotate all pages
```

or:

```text
Rotate selected pages
```

Rotation choices:

```text
90° clockwise
90° counterclockwise
180°
```

One operation produces:

```text
one PDF
```

Public result filename:

```text
rotated.pdf
```

---

# 3. Explicit Non-Scope

Do NOT implement:

- page thumbnails
- PDF.js
- graphical page selection
- drag-and-drop individual pages
- page reordering
- page deletion
- page extraction
- PDF merging
- compression
- OCR
- annotation
- arbitrary rotation angles
- password input
- authentication
- database persistence
- queues
- Redis
- Cloudflare R2
- Ghostscript
- ImageMagick
- LibreOffice

This ticket is only:

```text
Rotate PDF
```

---

# 4. Source File Rules

Accept:

```text
exactly one PDF
```

Maximum source size uses:

```text
TOOLS_MAX_UPLOAD_SIZE_MB
```

Current default:

```text
50 MB
```

Do not introduce a separate Rotate-specific upload limit without demonstrated need.

---

# 5. Encrypted PDFs

Rotate PDF MVP does NOT support encrypted/password-protected PDFs.

Reject encrypted PDFs during inspection.

User-safe error:

```text
This PDF is password protected. Unlock it before rotating.
```

Do not request a password.

---

# 6. Workflow

Use the proven Split PDF two-stage architecture.

```text
GET /pdf/rotate
        ↓
Select PDF
        ↓
POST inspection
        ↓
Laravel validates PDF
        ↓
Create private ToolOperation
        ↓
Inspect PDF
        ↓
Return page count + safe metadata + processing capability
        ↓
User chooses pages + rotation
        ↓
POST process
        ↓
Authorize operation capability
        ↓
Validate rotation request
        ↓
qpdf rotates requested pages
        ↓
Validate output
        ↓
Generate download capability
        ↓
Result UI
        ↓
Download rotated.pdf
```

Do NOT upload the source PDF twice.

---

# 7. Stage 1 — Inspection

Reuse as much of the Split inspection infrastructure as cleanly possible.

Stage 1 must:

1. validate upload
2. validate MIME
3. validate PDF structure
4. reject encrypted PDF
5. create isolated operation
6. store source privately
7. determine page count
8. determine source file size
9. generate/return processing capability
10. return expiration metadata

Do not duplicate inspection logic solely because the route belongs to Rotate.

---

# 8. Shared Inspection Infrastructure

If Split PDF introduced logic that is actually generic to:

```text
upload one PDF
→ inspect
→ authorize later processing
```

extract/reuse it appropriately.

Potential reusable concept:

```text
PdfSourceInspection
```

or equivalent.

Do not perform a large unrelated refactor.

The goal is to avoid separate implementations of identical security logic.

---

# 9. Operation Authorization

Stage 2 MUST require the existing secure processing capability model.

Operation UUID alone must remain insufficient.

Processing capability requirements remain:

- cryptographically random
- unguessable
- operation-specific
- expiration-bound
- hashed at rest where existing architecture does so
- excluded from logs
- excluded from analytics

Do not weaken Split's capability model.

---

# 10. Routes

Keep:

```text
GET /pdf/rotate
```

Add processing routes following existing conventions.

For example:

```text
POST /pdf/rotate/inspect
POST /pdf/rotate/process
```

Use the project's actual route naming convention.

Apply:

```text
tools
```

rate limiting.

Do not create generic arbitrary qpdf endpoints.

---

# 11. Actions

Create dedicated Rotate application orchestration.

Suggested:

```text
app/Actions/Tools/Pdf/RotatePdf.php
```

If a generic inspection action already exists after Split, reuse it.

Otherwise create the minimum reusable inspection abstraction appropriate to the current codebase.

`RotatePdf` responsibilities:

1. resolve authorized operation
2. ensure operation is not expired
3. ensure source PDF exists
4. validate page scope
5. validate rotation
6. normalize selected pages
7. mark operation processing
8. invoke QpdfProcessor
9. validate output
10. verify page-count integrity
11. complete operation
12. generate download capability
13. return safe result metadata

---

# 12. Controllers

Keep controllers thin.

Potential structure:

```text
RotatePdfInspectionController
RotatePdfController
```

or equivalent.

Controllers must NOT:

- build qpdf arguments
- resolve arbitrary filesystem paths
- parse page-range syntax manually
- implement rotation rules
- generate capability hashes manually
- manipulate operation directories directly

---

# 13. Page Scope

Support two page scopes:

```text
All pages
Selected pages
```

Represent them explicitly.

Do not infer:

```text
empty selection = all pages
```

at the backend.

The request should clearly state its intended scope.

Example conceptual values:

```text
scope=all
scope=selected
```

Use typed/validated values appropriate to Laravel.

---

# 14. Selected Pages

For:

```text
Selected pages
```

reuse the page-selection parser introduced by PDF-SPLIT-001.

Supported syntax:

```text
1
1-5
1,3,5
1,3-5,8
```

Whitespace may be accepted.

Do not create another page parser.

---

# 15. Selected Page Validation

Selected pages must satisfy:

```text
page >= 1
page <= source page count
```

Continue rejecting:

```text
0
negative pages
reversed ranges
pages beyond document
arbitrary text
qpdf flags
shell syntax
filesystem syntax
```

Never pass raw user range syntax directly to qpdf.

---

# 16. Selected Page Deduplication

Reuse the normalized page-selection behavior from Split.

Example:

```text
1,2,2,3
```

becomes:

```text
1,2,3
```

Example:

```text
1-5,3-7
```

must not rotate pages 3–5 twice.

Normalized result:

```text
1-7
```

or equivalent controlled page set.

Each selected page is rotated once.

---

# 17. Rotation Values

The backend must accept only a closed set of rotation operations.

Suggested domain values:

```text
clockwise
counterclockwise
half-turn
```

or typed enum equivalents.

Do NOT accept arbitrary numbers from the client and pass them to qpdf.

Map application values internally to qpdf behavior.

---

# 18. Allowed Rotation Angles

Only allow:

```text
90° clockwise
90° counterclockwise
180°
```

Reject:

```text
0°
45°
60°
270° as arbitrary client input
360°
999°
-45°
```

Internally qpdf may represent counterclockwise rotation using its supported syntax.

That mapping belongs inside:

```text
QpdfProcessor
```

not the controller or React client.

---

# 19. Rotation Semantics

Rotation should be relative to the page's existing orientation.

Example:

A page already rotated 90° clockwise that receives another:

```text
90° clockwise
```

should effectively become:

```text
180°
```

relative to its original orientation.

Do not reset all pages to a fixed absolute orientation unless qpdf's semantics explicitly require it.

Use qpdf's appropriate relative rotation functionality.

Verify behavior with real fixtures.

---

# 20. All Pages

For:

```text
All pages
```

apply the selected rotation to every page.

Example:

```text
10-page PDF
90° clockwise
```

Result:

```text
10-page PDF
all 10 pages rotated 90° clockwise
```

Do not generate multiple output PDFs.

---

# 21. Selected Pages

Example:

```text
Source:
10 pages

Selection:
1,3-5,9

Rotation:
90° clockwise
```

Rotate:

```text
1
3
4
5
9
```

Leave unchanged:

```text
2
6
7
8
10
```

Result remains:

```text
10 pages
```

---

# 22. Page Order

Rotate PDF must NEVER alter page ordering.

Input:

```text
1
2
3
4
5
```

Output:

```text
1
2
3
4
5
```

Only page rotation metadata/content orientation changes.

Add integrity coverage for this where practical.

---

# 23. Page Count Integrity

Rotation must not change page count.

Before processing:

```text
source page count = N
```

After processing:

```text
result page count must = N
```

If not:

```text
operation fails
```

Do not offer the output for download.

---

# 24. qpdf Processor

Extend:

```text
QpdfProcessor
```

with the minimum low-level rotation capability.

Possible shape:

```text
rotatePages(
    input,
    output,
    rotation,
    pages
)
```

or another clean API.

QpdfProcessor owns:

- qpdf rotation syntax
- mapping application rotation to qpdf arguments
- safe structured process invocation

The Rotate action owns:

- operation authorization
- application validation
- page selection
- lifecycle
- result handling

---

# 25. qpdf Argument Safety

Do not pass raw user values directly into qpdf rotation arguments.

Application input:

```text
clockwise
```

should map internally to a known controlled qpdf argument.

Application page selection must already be parsed and normalized.

Use structured process arguments.

Never construct a shell command such as:

```text
qpdf input.pdf --rotate=+90:{userInput} output.pdf
```

through string concatenation.

---

# 26. Controlled Input

Source remains inside:

```text
storage/app/private/tools/{uuid}/input/
```

using controlled physical filenames.

Do not rename source based on the original filename.

---

# 27. Controlled Output

Use:

```text
storage/app/private/tools/{uuid}/output/result.pdf
```

Public download filename:

```text
rotated.pdf
```

Do not allow client control over physical or public output names.

---

# 28. Output Validation

After qpdf:

1. verify output exists
2. verify output non-empty
3. verify valid PDF structure
4. verify output is not unexpectedly encrypted
5. inspect result page count
6. compare page count with source
7. verify output belongs to operation output directory

Only then mark operation successful.

---

# 29. Rotation Verification

Page count alone cannot prove that rotation occurred.

Add a mechanism for integration tests to verify page rotation metadata/orientation where qpdf inspection can provide it.

Use real qpdf fixtures.

At minimum verify:

- 90° clockwise changes expected page rotation
- 90° counterclockwise changes expected page rotation
- 180° changes expected page rotation
- unselected pages retain their previous rotation

Do not claim rotation integration is verified based only on qpdf exit code.

---

# 30. Existing Page Rotation

Create at least one fixture or integration scenario where a page already has rotation metadata.

Verify relative rotation behavior.

Example:

```text
Initial:
90°

Operation:
90° clockwise

Expected:
180°
```

Also test normalization where qpdf reports equivalent rotations differently.

---

# 31. Processing Timeout

Continue using:

```text
PDF_PROCESS_TIMEOUT=30
```

Do not add a Rotate-specific process timeout unless evidence demonstrates need.

---

# 32. Failed Processing

On failure:

- do not return download capability
- do not expose partial output
- clean partial result
- mark operation failed appropriately
- safely log failure category
- preserve cleanup backstop

User-safe fallback:

```text
We couldn't rotate this PDF. Please try again.
```

---

# 33. Successful Response

Return safe metadata equivalent to:

```text
downloadUrl
filename
fileSize
pageCount
expiresAt
```

Optional safe result metadata:

```text
rotation
rotatedPageCount
```

Do NOT return:

- physical paths
- qpdf command
- qpdf executable path
- token hash
- operation metadata path

---

# 34. Download

Reuse existing capability download infrastructure.

Do not create a new download route.

Public filename:

```text
rotated.pdf
```

Content type:

```text
application/pdf
```

Preserve:

```text
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 35. Frontend

Replace the existing `/pdf/rotate` placeholder workspace with a complete interface.

Maintain the Benchly Labs design system.

Do not redesign the overall public site.

---

# 36. Initial State

Suggested:

```text
Rotate PDF

Rotate all or selected pages in a PDF.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to 50 MB
```

Use actual server configuration.

Do not hard-code:

```text
50 MB
```

in React.

---

# 37. Dropzone

Reuse the single-PDF upload behavior established by Split PDF where appropriate.

Support:

- drag/drop
- file picker
- keyboard operation
- upload progress
- client-side basic size/type feedback

Server remains authoritative.

---

# 38. Inspection State

After upload/inspection:

```text
report.pdf

24 pages
8.7 MB
```

Then reveal rotation controls.

Do not show controls requiring page count before inspection succeeds.

---

# 39. Rotation Control

Provide three clear options:

```text
90° left
90° right
180°
```

For user-facing copy, these labels may be easier than:

```text
counterclockwise
clockwise
half-turn
```

Use appropriate icons where useful.

Internally use typed semantic values.

Do not rely on icons without labels.

---

# 40. Rotation Icons

Lucide icons may be used if suitable.

Examples:

```text
RotateCcw
RotateCw
```

For 180°, use clear text even if an icon is present.

Do not install another icon package.

---

# 41. Page Scope Control

Provide:

```text
All pages
Selected pages
```

Default:

```text
All pages
```

This makes the common operation fast.

Do not automatically default to Selected Pages.

---

# 42. Selected Pages UI

When:

```text
Selected pages
```

is active, show:

```text
Pages to rotate
[ 1, 3-5, 8 ]

Enter page numbers or ranges separated by commas.

Pages 1–24
```

Reuse Split's client-side page parsing/validation where appropriate.

Do not duplicate parser behavior inconsistently between Split and Rotate.

---

# 43. Selected Count

When client input is valid, display:

```text
5 pages selected
```

Use normalized count.

This is UX feedback only.

Backend remains authoritative.

---

# 44. Primary Action

Primary action:

```text
Rotate PDF
```

Disable until:

- inspection succeeded
- rotation selected
- page scope valid
- selected-page input valid when applicable

Do not use:

```text
Submit
Process
Continue
```

---

# 45. Processing State

During Stage 2:

```text
Rotating your PDF…
```

Disable:

- rotation changes
- page scope changes
- page selection edits
- source replacement
- repeated submission

Do not display fake percentage processing.

---

# 46. Result State

Suggested:

```text
Your PDF is ready

24 pages
8.5 MB

Rotated:
All 24 pages · 90° right

[ Download rotated PDF ]

Files are automatically deleted after 60 minutes.

[ Rotate another PDF ]
```

For selected pages:

```text
Rotated:
5 pages · 180°
```

Use actual result metadata.

---

# 47. Rotate Another PDF

Provide:

```text
Rotate another PDF
```

Reset:

- source
- operation capability
- page count
- rotation
- scope
- page selection
- progress
- result
- errors

Previous completed operation remains available until TTL expiry.

---

# 48. Choose Another PDF

Before processing, allow:

```text
Choose another PDF
```

If the user abandons an inspected operation, clean it immediately where existing infrastructure makes this safe and straightforward.

TTL cleanup remains the backstop.

Do not create complex unload/browser-close cleanup logic.

---

# 49. Client Validation

Client-side validation should cover:

- obviously wrong file type
- oversized file
- invalid page syntax
- page 0
- reversed ranges
- page beyond known count
- empty selected-pages input

Server validation remains authoritative.

---

# 50. Error Messages

Examples:

```text
This file does not appear to be a valid PDF.
```

```text
This PDF is password protected. Unlock it before rotating.
```

```text
Enter at least one page to rotate.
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
We couldn't rotate this PDF. Please try again.
```

Do not expose internal exception messages.

---

# 51. Privacy

Reuse accurate temporary-processing messaging.

Example:

```text
Your PDF is stored temporarily for processing and automatically deleted after the temporary processing window.
```

Where TTL is shown:

```text
Files are automatically deleted after 60 minutes.
```

Use server-provided configuration.

---

# 52. Advertising

Preserve:

```text
tool-top
tool-result
content-inline
```

Do not place ads:

- inside the upload dropzone
- between rotation choices
- inside page-selection controls
- beside Rotate PDF in a confusing way
- between result heading and download button

The real tool action must remain visually unmistakable.

---

# 53. Supporting Content

Below the workspace, add concise useful content.

Suggested:

```text
How to rotate a PDF

1. Upload your PDF.
2. Choose the rotation direction.
3. Rotate all pages or enter specific pages.
4. Select Rotate PDF.
5. Download the rotated document.
```

Also briefly explain:

```text
Rotate selected pages
```

Do not create keyword-stuffed content.

---

# 54. Related Tools

Use ToolRegistry.

Relevant:

- Merge PDF
- Split PDF
- Extract PDF Pages
- Delete PDF Pages
- Compress PDF

Do not duplicate tool metadata.

Merge and Split may now be shown as operational if the registry/UI supports distinguishing implementation state.

Do not falsely claim placeholder tools work.

---

# 55. Tool Operational State

At this point, the registry contains multiple public tool landing pages but only some are operational.

If this distinction is not currently represented, evaluate adding a simple server-side field such as:

```text
status
```

or:

```text
operational
```

to Tool metadata.

Possible conceptual states:

```text
available
coming-soon
```

Do NOT introduce unnecessary complexity.

The goal is to prevent the UI from implying that placeholder tools are operational.

If the existing UI already handles this correctly, do not change it.

---

# 56. SEO

Use existing server-controlled SEO.

Suggested:

```text
Rotate PDF Online | Benchly Labs
```

Description:

```text
Rotate all or selected pages in a PDF and download the updated document.
```

Do not duplicate metadata in React.

---

# 57. Analytics

Reuse existing analytics abstraction.

Events:

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Safe properties may include:

```text
tool = rotate-pdf
scope = all | selected
rotation = clockwise | counterclockwise | half-turn
source_page_count
rotated_page_count
duration
```

Do not include:

- filenames
- page content
- capabilities
- tokens
- filesystem paths

---

# 58. Logging

Safe operational context may include:

```text
operation ID
tool = rotate-pdf
scope
rotation
source page count
rotated page count
processing duration
failure category
```

Do not log:

- processing capability
- download token
- document contents
- raw unsafe page input
- absolute paths unnecessarily

---

# 59. No Database

Do NOT create:

```text
pdf_rotations
rotate_jobs
tool_history
uploaded_files
```

or equivalent.

Continue:

```text
anonymous
+
temporary
+
filesystem-backed
+
synchronous
```

---

# 60. No Queue

Do not introduce queues or Redis.

qpdf rotation remains synchronous.

If actual processing demonstrates a problem, report measurements rather than changing architecture silently.

---

# 61. No ZIP

Rotate produces exactly:

```text
one output PDF
```

Do not package it into ZIP.

Reuse direct PDF download.

---

# 62. No Aggregate Upload Change

Rotate accepts one PDF.

Do not change:

```text
TOOLS_MAX_OPERATION_SIZE_MB
```

solely for Rotate.

The existing platform setting remains intact.

---

# 63. Accessibility

Ensure:

- dropzone keyboard accessible
- rotation controls keyboard accessible
- selected state programmatically exposed
- page scope accessible
- page input labeled
- helper/error text associated
- processing state announced
- result announced
- download button accessible
- focus states visible

Do not use clickable `<div>` elements where semantic controls are appropriate.

---

# 64. Mobile

Verify narrow layouts.

Rotation options must remain easy to select on mobile.

A three-option control may stack or adapt responsively.

Selected-page input must fit without horizontal scrolling.

Result action should remain prominent.

---

# 65. Frontend Reuse

Reuse Split/Merge components where genuinely reusable:

- single PDF dropzone
- file-size formatter
- upload progress
- page-selection parser
- errors
- processing state
- result shell
- privacy copy

Do not duplicate equivalent client page parsing.

If the Split parser currently lives inside a page component, extract it into an appropriate reusable utility.

Keep refactor narrowly scoped.

---

# 66. Backend Reuse

Likewise, reuse:

- page selection value object/parser
- inspection infrastructure
- processing capability
- operation lifecycle
- download infrastructure
- PDF inspector

Do not fork security-critical logic.

---

# 67. Tests — Upload/Inspection

Test:

- valid PDF accepted
- invalid PDF rejected
- fake renamed PDF rejected
- encrypted PDF rejected
- oversized PDF rejected
- page count returned
- file size returned
- processing capability returned
- physical paths not returned

Do not duplicate identical tests unnecessarily if shared infrastructure already has coverage.

Add Rotate-specific integration coverage.

---

# 68. Tests — Authorization

Test:

- valid processing capability works
- invalid capability rejected
- another operation's capability rejected
- expired operation rejected
- malformed operation ID rejected
- UUID alone insufficient

Existing Split capability tests should remain green.

---

# 69. Tests — Rotation Values

Test accepted:

```text
clockwise
counterclockwise
half-turn
```

or the final domain values used.

Test rejected:

```text
45
0
360
999
--help
arbitrary
```

Do not allow client-controlled qpdf rotation strings.

---

# 70. Tests — All Pages

Given:

```text
5-page PDF
```

Rotate:

```text
all
90° clockwise
```

Verify:

```text
5-page output
all pages rotated
```

---

# 71. Tests — Selected Pages

Given:

```text
5-page PDF
```

Rotate:

```text
1,3-4
90° clockwise
```

Verify:

```text
pages 1,3,4 rotated
pages 2,5 unchanged
page order unchanged
page count = 5
```

---

# 72. Tests — Counterclockwise

Real qpdf integration:

```text
90° counterclockwise
```

must be verified.

Do not test only the application's argument mapping.

Inspect actual resulting page rotation.

---

# 73. Tests — 180°

Verify:

```text
180°
```

for:

- all pages
- selected pages where practical

Inspect real output orientation metadata.

---

# 74. Tests — Existing Rotation

Test relative rotation.

Example:

```text
source page rotation = 90°
operation = 90° clockwise
expected = 180°
```

Also test counterclockwise relative behavior where useful.

---

# 75. Tests — Page Parser Reuse

Do not recreate the full parser test suite under Rotate if the same parser is reused.

Add integration tests proving Rotate consumes normalized page selections correctly.

Existing parser tests from Split remain authoritative.

---

# 76. Tests — Duplicate Selection

Input:

```text
1,2,2,3
```

must rotate:

```text
1,2,3
```

once each.

Input:

```text
1-5,3-7
```

must not rotate overlapping pages twice.

This is particularly important because applying rotation twice would produce an incorrect result.

---

# 77. Tests — Page Count Integrity

If source:

```text
5 pages
```

and output inspector reports:

```text
4 pages
```

operation fails.

No download capability should be returned.

---

# 78. Tests — Invalid Output

Test:

- qpdf failure
- qpdf timeout
- missing output
- empty output
- structurally invalid output
- incorrect page count

Ensure safe failure.

---

# 79. Tests — Download

Verify:

```text
rotated.pdf
```

is downloaded.

Verify:

```text
Content-Type: application/pdf
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Existing capability security remains intact.

---

# 80. Tests — Cleanup

Ensure:

- inspected Rotate operation survives until TTL
- expired inspected operation removed
- active rotation operation skipped
- expired completed operation removed
- partial failed output handled safely

Do not duplicate core cleanup tests unnecessarily.

---

# 81. Tests — Regression

Existing baseline:

```text
65 tests
262 assertions
```

must remain green.

Specifically ensure:

```text
Merge PDF
Split PDF
PDF-CORE
```

tests remain intact.

Do not weaken previous security tests.

---

# 82. Real qpdf Verification

qpdf 12.4.2 is installed.

Real integration verification is required.

Create/use safe generated fixtures.

Verify all three rotations.

---

# 83. Real Verification — Clockwise

Use a PDF with distinguishable orientation.

Perform:

```text
90° clockwise
```

Verify resulting page rotation/orientation.

---

# 84. Real Verification — Counterclockwise

Perform:

```text
90° counterclockwise
```

Verify resulting page rotation/orientation.

---

# 85. Real Verification — 180°

Perform:

```text
180°
```

Verify resulting page rotation/orientation.

---

# 86. Real Verification — Selected Pages

Use a multi-page fixture.

Example:

```text
Page 1
Page 2
Page 3
Page 4
```

Rotate:

```text
2-3
```

Verify:

```text
Page 1 unchanged
Page 2 rotated
Page 3 rotated
Page 4 unchanged
```

Verify:

```text
page count = 4
page order unchanged
```

---

# 87. Real Verification — Relative Rotation

Use or generate a source with an existing page rotation.

Verify qpdf's relative rotation semantics match the product requirements.

If actual qpdf behavior differs from the assumptions in this ticket, adapt the processor implementation while preserving the user-facing meaning:

```text
90° left
90° right
180°
```

Document the technical mapping.

---

# 88. Browser Verification

The previous ticket reported automated browser control unavailable.

If still unavailable, do not claim automated browser verification.

The outstanding manual visual checklist should now include:

```text
/pdf/merge
/pdf/split
/pdf/rotate
```

For Rotate manually verify:

- desktop layout
- mobile layout
- drag/drop
- file picker
- upload progress
- inspection result
- all-pages mode
- selected-pages mode
- 90° left
- 90° right
- 180°
- invalid page ranges
- processing state
- successful result
- download
- Rotate another PDF
- ad separation
- keyboard interaction
- console errors

Report actual verification only.

---

# 89. Manual Visual QA Tracking

Because browser automation has been unavailable for previous tickets, add or update a lightweight repository QA document/checklist if one does not already exist.

Example:

```text
docs/manual-qa.md
```

Track outstanding manual checks rather than repeatedly losing them between tickets.

At minimum record:

```text
Merge PDF — desktop/mobile visual QA pending
Split PDF — desktop/mobile visual QA pending
Rotate PDF — desktop/mobile visual QA pending
```

Do not create a complex QA management system.

---

# 90. PHP Environment

Recheck:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Expected:

```text
upload_max_filesize=50M
post_max_size=128M
```

Report actual values.

Do not modify working configuration unnecessarily.

---

# 91. Required Verification

Before completion run:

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
- PHP limits
- qpdf configuration

Perform real qpdf rotation verification.

---

# 92. Completion Report

When finished, provide:

## Rotate Flow

Summarize the implemented user and backend flow.

---

## Rotation Modes

Report:

```text
90° left
90° right
180°
```

and whether each passed real qpdf verification.

---

## Page Scope

Report:

```text
All pages
Selected pages
```

---

## Backend

Report:

- actions
- requests
- controllers
- shared inspection reuse
- page parser reuse
- QpdfProcessor changes
- operation lifecycle behavior
- output validation

---

## Frontend

Report:

- upload/dropzone
- inspection state
- rotation controls
- page scope
- selected-page input
- processing state
- result state
- responsive/accessibility behavior

---

## Security

Confirm:

- private source storage
- structural validation
- encrypted PDF rejection
- capability-protected Stage 2
- closed rotation values
- safe page parser
- no raw qpdf page syntax
- controlled output
- page-count integrity
- private/no-store download
- no filesystem path exposure

---

## qpdf

Report:

```text
Version:
90° left verified:
90° right verified:
180° verified:
Selected-page rotation verified:
Relative rotation verified:
```

---

## Limits

Report:

```text
maximum file size
temporary TTL
qpdf timeout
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

Report what was actually verified.

If unavailable:

```text
Automated browser verification unavailable.
Manual visual QA remains pending.
```

---

## Manual QA

Report the current status for:

```text
Merge PDF
Split PDF
Rotate PDF
```

---

## Deviations

If none:

```text
No deviations.
```

---

# 93. Acceptance Criteria

PDF-ROTATE-001 is complete when:

1. `/pdf/rotate` is operational.

2. Exactly one PDF can be uploaded.

3. Existing PDF validation is reused.

4. Invalid PDFs are rejected.

5. Encrypted PDFs are rejected.

6. Source is stored privately.

7. Source is not uploaded twice.

8. Source page count is inspected.

9. Source file size is returned safely.

10. Stage 2 requires secure processing capability.

11. UUID alone cannot authorize rotation.

12. Expired operation cannot be processed.

13. All Pages is supported.

14. Selected Pages is supported.

15. Existing page parser is reused.

16. Page 0 is rejected.

17. Negative pages are rejected.

18. Reversed ranges are rejected.

19. Out-of-range pages are rejected.

20. Overlapping selected ranges do not rotate pages twice.

21. 90° clockwise works.

22. 90° counterclockwise works.

23. 180° works.

24. Arbitrary rotation values are rejected.

25. Raw rotation values are not passed directly to qpdf.

26. Raw page input is not passed directly to qpdf.

27. QpdfProcessor owns qpdf rotation syntax.

28. Rotate action owns use-case orchestration.

29. Controllers remain thin.

30. Page ordering remains unchanged.

31. Output page count equals input page count.

32. Output exists before success.

33. Output is non-empty.

34. Output is structurally valid.

35. Actual rotation is verified with qpdf integration tests.

36. Unselected pages remain unchanged.

37. Existing page rotation is handled relatively according to user intent.

38. Successful result receives secure download capability.

39. Existing download architecture is reused.

40. Result downloads as `rotated.pdf`.

41. Download uses PDF MIME type.

42. Download remains private/no-store.

43. `nosniff` remains enabled.

44. Frontend supports drag/drop.

45. Frontend supports file picker.

46. Upload progress works where existing infrastructure supports it.

47. Rotation controls are accessible.

48. All/Selected page scope is accessible.

49. Selected page input provides immediate feedback.

50. Backend remains authoritative.

51. Processing prevents duplicate submission.

52. Result displays actual page count.

53. Result displays actual file size.

54. Rotate another PDF resets state.

55. Privacy copy uses configured TTL.

56. Ads remain separated from tool actions.

57. Existing analytics abstraction is reused.

58. No database persistence is introduced.

59. No authentication is introduced.

60. No queues are introduced.

61. Redis is not introduced.

62. R2 is not introduced.

63. Ghostscript is not introduced.

64. ImageMagick is not introduced.

65. LibreOffice is not introduced.

66. PDF.js is not introduced.

67. OCR is not introduced.

68. No ZIP is introduced for Rotate.

69. Merge PDF remains operational.

70. Split PDF remains operational.

71. PDF-CORE security behavior remains intact.

72. Cleanup handles Rotate operations.

73. qpdf 12.4.2 is verified.

74. Real clockwise rotation is verified.

75. Real counterclockwise rotation is verified.

76. Real 180° rotation is verified.

77. Real selected-page rotation is verified.

78. Relative rotation is verified.

79. Existing tests remain green.

80. New Rotate tests pass.

81. Pint passes.

82. TypeScript passes.

83. Production build passes.

84. Outstanding manual browser QA is tracked accurately.

---

# 94. Important Implementation Rules

1. Inspect existing implementation first.

2. Reuse PDF-CORE infrastructure.

3. Reuse Split's two-stage operation model.

4. Reuse Split's processing capability.

5. Reuse Split's page parser.

6. Reuse shared frontend primitives.

7. Do not create another upload architecture.

8. Do not create another operation architecture.

9. Do not create another capability architecture.

10. Do not create another download architecture.

11. Laravel remains authoritative.

12. Never trust client page validation.

13. Never pass raw page syntax to qpdf.

14. Never pass arbitrary rotation values to qpdf.

15. Never concatenate user values into shell commands.

16. Never expose filesystem paths.

17. Never expose capability hashes.

18. Never log capabilities.

19. Never expose raw qpdf errors.

20. Never return invalid output.

21. Verify output page count.

22. Verify actual rotation in integration tests.

23. Ensure overlapping selections do not rotate twice.

24. Preserve page order.

25. Preserve unselected pages.

26. Keep source/output private.

27. Keep result downloads non-cacheable.

28. Keep controllers thin.

29. Keep qpdf syntax inside QpdfProcessor.

30. Keep orchestration inside application actions.

31. Do not introduce authentication.

32. Do not introduce database persistence.

33. Do not introduce queues.

34. Do not introduce Redis.

35. Do not introduce R2.

36. Do not introduce Ghostscript.

37. Do not introduce ImageMagick.

38. Do not introduce LibreOffice.

39. Do not introduce PDF.js.

40. Do not introduce OCR.

41. Do not implement thumbnails.

42. Do not implement arbitrary rotation.

43. Do not implement unrelated PDF tools.

44. Preserve Merge PDF.

45. Preserve Split PDF.

46. Run real qpdf verification.

47. Run full regression tests.

48. Track outstanding visual QA accurately.

---

# 95. Scope Boundary

This ticket implements:

```text
ROTATE PDF
```

only.

Architecture:

```text
GET /pdf/rotate
        │
        ▼
Rotate PDF UI
        │
        │ source PDF
        ▼
POST /pdf/rotate/inspect
        │
        ▼
Shared PDF Inspection
        │
        ├── valid
        ├── unencrypted
        ├── page count
        └── file size
        │
        ▼
Processing Capability
        │
        ▼
Rotation UI
        │
        ├── 90° left
        ├── 90° right
        └── 180°
        │
        ▼
Page Scope
        │
        ├── All pages
        └── Selected pages
                │
                ▼
         Shared Page Parser
                │
                ▼
POST /pdf/rotate/process
        │
        ▼
Capability Authorization
        │
        ▼
RotatePdf Action
        │
        ▼
QpdfProcessor
        │
        ▼
result.pdf
        │
        ▼
Output Validation
        │
        ├── valid PDF
        ├── page count preserved
        └── controlled output
        │
        ▼
ToolDownload
        │
        ▼
Download rotated.pdf
```

---

# 96. Next Ticket

After PDF-ROTATE-001 is complete:

```text
STOP
```

Do not automatically begin another tool.

The next qpdf-native tools should be evaluated from:

```text
PDF-EXTRACT-PAGES-001
PDF-DELETE-PAGES-001
PDF-PROTECT-001
PDF-UNLOCK-001
```

However, note that Split PDF already provides Extract Pages functionality internally. Before building `/pdf/extract-pages`, evaluate whether it should reuse the exact Split extraction action rather than create duplicate processing logic.

Compress PDF remains a separate architectural milestone because it requires evaluating an appropriate compression engine rather than assuming qpdf provides the desired user-facing compression behavior.

---

# 97. Stop Condition

Once PDF-ROTATE-001:

- is implemented
- supports all-pages rotation
- supports selected-page rotation
- supports 90° left
- supports 90° right
- supports 180°
- reuses secure two-stage operations
- reuses page parsing
- processes through qpdf
- preserves page count/order
- validates output
- provides secure download
- passes real qpdf rotation verification
- passes all regression tests
- passes Pint
- passes TypeScript
- passes production build
- tracks manual browser QA accurately
- produces a complete implementation report

STOP.

Wait for the next instruction.