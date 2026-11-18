# PDF-ADD-PAGE-NUMBERS-001 — Add Page Numbers to PDF

## Objective

Implement:

```text
Add Page Numbers
```

Public URL:

```text
/pdf/page-numbers
```

Allow users to add page numbers to an existing PDF while preserving the original document's:

```text
text
images
vectors
links
page dimensions
rotation
searchability
```

Core flow:

```text
Upload PDF
→ inspect
→ configure numbering
→ validate configuration server-side
→ generate page-number overlay
→ apply overlay to selected pages
→ validate output
→ download numbered.pdf
```

The final PDF must NOT be rasterized.

---

# 1. Current Baseline

Start from the latest verified project baseline after `PDF-REORDER-PAGES-001`.

Before implementation, read its implementation record and record:

```text
Tests:
Assertions:
PHP:
qpdf:
Poppler:
```

Do not assume the previous `165 tests / 866 assertions` baseline is still current if Reorder Pages added tests.

The latest completed implementation record is the source of truth.

---

# 2. Existing Infrastructure

Reuse:

```text
ValidPdf
PdfInspector
ToolOperation
processing capabilities
ToolDownload
private storage
cleanup
rate limiting
qpdf
Poppler
page-selection parser
PDF page metadata/dimensions
```

Review:

```text
PDF-ROTATE-001
PDF-DELETE-PAGES-001
PDF-EXTRACT-PAGES-001
PDF-REORDER-PAGES-001
```

Do not create another PDF lifecycle.

---

# 3. Architecture Evaluation Gate

Before implementation, determine the safest existing/local approach for creating text overlays.

Evaluate installed capabilities first.

At minimum consider:

```text
qpdf
Poppler
MuPDF mutool
existing PHP capabilities
existing isolated Python environment
pikepdf 10.16.0
```

Determine whether any currently installed component can reliably:

```text
create page-number content streams
position text
handle arbitrary PDF page sizes
handle page rotation
merge overlays without rasterization
preserve existing page content
```

---

# 4. Dependency Rule

Prefer using an already installed dependency.

Do NOT install another PDF library unless required.

If a new dependency is necessary:

```text
document:
- package
- exact version
- license
- why existing stack is insufficient
- deployment implications

STOP for approval.
```

Do not silently add:

```text
ReportLab
FPDF
TCPDF
another Python PDF library
another PHP PDF library
```

---

# 5. Likely Architecture

A reasonable architecture may be:

```text
source PDF
→ inspect page dimensions/rotation
→ create vector/text overlay per affected page
→ merge overlay with source page
→ validate result
```

The exact implementation depends on architecture evaluation.

Do not implement page numbers as images unless there is a compelling technical reason.

Prefer real PDF text/vector content.

---

# 6. Input

Accept:

```text
exactly one PDF
```

Validate:

```text
real PDF
structurally valid
within limits
page count > 0
unencrypted
```

---

# 7. Encrypted PDF

Reject.

Use:

```text
This PDF is password protected. Unlock it before adding page numbers.
```

Surface:

```text
Unlock PDF
```

---

# 8. Numbering Options

Initial MVP must support:

```text
position
page selection
starting number
number format
```

Keep configuration useful but controlled.

---

# 9. Position

Support six positions:

```text
top-left
top-center
top-right
bottom-left
bottom-center
bottom-right
```

Do not allow arbitrary X/Y coordinates in MVP.

---

# 10. Default Position

Default:

```text
bottom-center
```

---

# 11. Margin

Use a controlled safe margin from the page edge.

Do not place text directly against:

```text
MediaBox
CropBox
```

edge.

If exposing margin configuration is unnecessary for MVP, keep it server controlled.

---

# 12. Page Selection

Support:

```text
all pages
selected pages
```

For selected pages, reuse the existing page/range parser.

Example:

```text
1,3-5,8
```

---

# 13. Selection Validation

Server must validate against authoritative source page count.

Never trust browser page count.

Reject:

```text
0
negative pages
out-of-range pages
reversed ranges
injection
malformed input
```

Reuse existing parser rather than creating another.

---

# 14. Numbering Semantics

Critical distinction:

```text
physical PDF page
```

versus:

```text
displayed page number
```

Example source:

```text
10 physical pages
```

Selection:

```text
3-10
```

Starting number:

```text
1
```

Expected:

```text
physical page 3 → "1"
physical page 4 → "2"
...
physical page 10 → "8"
```

The numbering sequence follows selected pages.

---

# 15. Non-Contiguous Selection

For:

```text
selection = 1,3,5
starting number = 10
```

Expected:

```text
physical page 1 → 10
physical page 3 → 11
physical page 5 → 12
```

Do not derive displayed number from physical page index.

---

# 16. Starting Number

Support integer:

```text
1–999999
```

or another explicitly documented safe bound.

Default:

```text
1
```

Do not support:

```text
negative numbers
decimal numbers
arbitrary strings
```

---

# 17. Number Formats

Support controlled formats:

```text
1
Page 1
1 of N
Page 1 of N
```

Use internal identifiers such as:

```text
number
page-number
number-of-total
page-number-of-total
```

Browser cannot submit arbitrary templates.

---

# 18. Meaning of N

For:

```text
1 of N
Page 1 of N
```

`N` should mean:

```text
number of pages being numbered
```

not necessarily total physical PDF pages.

Example:

```text
10-page PDF
selection = 3-7
```

Expected:

```text
1 of 5
2 of 5
...
5 of 5
```

Document this clearly.

---

# 19. Typography

Use controlled typography.

MVP should use a safe built-in/base PDF font where possible.

Suggested:

```text
Helvetica
```

or technically appropriate equivalent.

Do not allow arbitrary font uploads.

---

# 20. Font Size

Use a controlled default such as:

```text
10pt or 11pt
```

If exposing font size:

```text
8
10
12
14
16
```

only.

Do not allow arbitrary unbounded values.

Architecture evaluation may choose a simpler fixed size if that gives safer cross-PDF behavior.

---

# 21. Color

For initial MVP:

```text
black
```

is sufficient.

Do not build a full color picker unless existing architecture makes it trivial and well tested.

Keep the ticket focused.

---

# 22. Rotation

PDF rotation is critical.

Page-number placement must correspond to the page as the user sees it.

A page with:

```text
/Rotate 90
```

must receive its number at the visually correct:

```text
top/bottom
left/center/right
```

position.

Do not position solely using raw unrotated coordinates.

---

# 23. Mixed Rotation

Test a document containing:

```text
page 1 → 0°
page 2 → 90°
page 3 → 180°
page 4 → 270°
```

Numbers must appear in the requested visual position on all pages.

---

# 24. Mixed Page Sizes

Support PDFs containing:

```text
A4
Letter
landscape
custom page size
```

within one document.

Calculate placement per page.

Never assume a global page size.

---

# 25. MediaBox / CropBox

Determine which visible box should govern placement.

Prefer the visible page boundary, typically:

```text
CropBox
```

when present and valid.

Document exact policy.

---

# 26. Existing Content

Page numbering overlays existing content.

Do not:

```text
resize pages
reflow content
add margins
shift existing content
```

in MVP.

---

# 27. Content Collision

The tool cannot reliably know whether a footer/header already occupies the chosen position.

Supporting copy may state:

```text
Choose a position that doesn't overlap important document content.
```

Do not attempt AI/layout collision detection.

---

# 28. Preview

A lightweight preview would materially improve this tool.

Evaluate reuse of existing page-preview infrastructure from:

```text
PDF-REORDER-PAGES-001
```

Prefer showing:

```text
representative first selected page
```

with approximate number placement.

Do not build another preview delivery system.

---

# 29. Preview Requirement

If existing private preview infrastructure can be reused cleanly:

```text
implement preview
```

Otherwise document why it was deferred.

Do not introduce a major new renderer solely for this preview.

---

# 30. Preview Accuracy

If preview is shown, make clear it represents:

```text
position
format
```

It does not need to reproduce final vector typography pixel-perfectly.

---

# 31. Two-Stage Flow

Use:

```text
GET /pdf/page-numbers
        ↓
POST /pdf/page-numbers/inspect
        ↓
validation
        ↓
private operation
        ↓
processing capability
        ↓
configuration
        ↓
POST /pdf/page-numbers/process
        ↓
server validation
        ↓
overlay generation
        ↓
overlay application
        ↓
output validation
        ↓
download
```

---

# 32. Inspection Response

Safe metadata:

```text
filename
fileSize
pageCount
operationId
processingCapability
expiresAt
preview capability if reused
```

No physical paths.

---

# 33. Process Request

Accept only controlled values:

```text
operation
processing capability
position
page mode
page selection
starting number
format
font size if exposed
```

Do not accept:

```text
PDF operators
content streams
font paths
binary paths
overlay paths
X/Y coordinates
shell fragments
```

---

# 34. Backend Action

Create:

```text
AddPdfPageNumbers
```

or equivalent.

Responsibilities:

1. authorize operation
2. verify capability
3. resolve source
4. revalidate source
5. verify unencrypted
6. get authoritative page count
7. resolve selected pages
8. validate starting number
9. validate format
10. validate position
11. resolve page geometry
12. generate overlays
13. apply overlays
14. validate candidate
15. verify page count
16. verify page numbers
17. finalize output
18. issue ToolDownload capability

---

# 35. Overlay Service

Introduce a focused abstraction such as:

```text
PdfPageNumberer
```

Do not bury PDF manipulation inside the controller.

Potential responsibilities:

```text
geometry
formatting
overlay creation
overlay application
```

---

# 36. Safe Formatting

Generate display strings internally.

Example:

```text
format = page-number-of-total
current = 3
total = 10
```

Server generates:

```text
Page 3 of 10
```

Browser never sends:

```text
"Page {{x}} of {{y}}"
```

---

# 37. No Shell Interpolation

Any external process must use:

```text
Symfony Process
structured argument arrays
```

No shell strings.

---

# 38. Source Immutability

Never modify the uploaded source in place.

Use:

```text
source
→ candidate
→ validation
→ final
```

---

# 39. Output

Controlled output:

```text
numbered.pdf
```

---

# 40. Output Validation

Verify:

```text
exists
non-empty
valid PDF
unencrypted
same page count as source
controlled path
within output limit
```

---

# 41. Page Count

Adding page numbers must never alter page count.

If:

```text
source = N
```

then:

```text
output = N
```

exactly.

---

# 42. Searchability

Existing searchable text must remain searchable.

Do not rasterize pages.

---

# 43. Existing Images/Vectors

Do not intentionally recompress/rasterize:

```text
images
vector graphics
```

merely to add numbers.

---

# 44. Links

Existing link annotations should remain functional.

Test representative hyperlink fixture.

---

# 45. Forms

Test/document form behavior.

Adding page numbers should not intentionally flatten forms unless the selected implementation makes that unavoidable.

If it does, stop and reconsider architecture.

---

# 46. Bookmarks

Existing bookmarks/outlines should remain where possible.

Test/document actual behavior.

---

# 47. Metadata

Document whether source metadata is preserved.

Do not expose server metadata.

---

# 48. Verify Added Numbers

Do not stop at:

```text
output PDF exists
```

Verify the page-number content was actually added.

For a controlled fixture, extract text from final PDF and prove expected numbering strings exist.

---

# 49. Distinguishable Verification Fixture

Create a PDF containing:

```text
SOURCE PAGE ALPHA
SOURCE PAGE BRAVO
SOURCE PAGE CHARLIE
SOURCE PAGE DELTA
```

Add:

```text
format = Page 1 of N
selection = all
start = 1
```

Expected extracted output includes:

```text
SOURCE PAGE ALPHA
Page 1 of 4

SOURCE PAGE BRAVO
Page 2 of 4

SOURCE PAGE CHARLIE
Page 3 of 4

SOURCE PAGE DELTA
Page 4 of 4
```

---

# 50. Selection Verification

For:

```text
selection = 2-4
start = 10
format = Page 1
```

Expected:

```text
physical page 1 → no added number
physical page 2 → Page 10
physical page 3 → Page 11
physical page 4 → Page 12
```

---

# 51. Non-Contiguous Verification

For:

```text
selection = 1,3
start = 7
```

Expected:

```text
page 1 → 7
page 2 → none
page 3 → 8
page 4 → none
```

---

# 52. Visual Verification

Render final PDF using Poppler.

Verify:

```text
correct position
readable number
not clipped
correct orientation
reasonable margin
correct page
```

---

# 53. Position Matrix

Test all:

```text
top-left
top-center
top-right
bottom-left
bottom-center
bottom-right
```

At least through focused unit/integration geometry tests.

Use representative real visual verification for top/bottom and left/center/right combinations.

---

# 54. Geometry Unit Tests

Geometry should be testable independently from actual PDF generation.

Given:

```text
page width
page height
rotation
position
text width
font size
margin
```

verify calculated placement.

---

# 55. Text Width

Center/right alignment requires actual or reliably estimated text width.

Do not center text by guessing based only on character count if the chosen PDF text engine exposes proper metrics.

Use font metrics where available.

---

# 56. Clipping

Verify long format:

```text
Page 999999 of 999999
```

does not clip under supported page sizes.

If necessary constrain:

```text
starting number
font size
supported minimum page dimensions
```

---

# 57. Tiny Pages

Some PDFs have unusually small pages.

Define behavior if safe page-number placement is impossible.

Prefer:

```text
controlled validation failure
```

rather than placing text outside the page.

---

# 58. Large Pages

Avoid geometry overflow or pathological memory behavior for very large page dimensions.

Reuse existing PDF resource limits where possible.

---

# 59. Processing State

Use:

```text
Adding page numbers…
```

No fake percentage.

---

# 60. Result

Use:

```text
Your numbered PDF is ready

{N} pages

[ Download PDF ]

Files are automatically deleted after 60 minutes.

[ Number another PDF ]
```

Use actual TTL configuration.

---

# 61. Reset

Reset clears:

```text
operation
capability
file metadata
selection
position
format
starting number
font size
preview
processing
errors
result
```

---

# 62. Initial UI

Use:

```text
Add Page Numbers to PDF

Add page numbers to your PDF and choose where they appear.

[ Drop a PDF here ]
or
[ Select PDF ]
```

---

# 63. Configuration UI

After inspection:

```text
Pages
○ All pages
○ Selected pages

Position
[ six-position visual selector ]

Number format
[ 1 ]
[ Page 1 ]
[ 1 of N ]
[ Page 1 of N ]

Start numbering at
[ 1 ]

Font size
[ controlled options, if implemented ]
```

---

# 64. Position Selector

Prefer a simple visual 3×2 placement control corresponding to:

```text
TL   TC   TR
BL   BC   BR
```

Each control needs accessible labels.

Do not rely only on icons/dots.

---

# 65. Selected Pages Input

Reuse the same interaction/copy pattern already used by:

```text
Extract Pages
Delete Pages
Rotate selected pages
```

Example placeholder:

```text
1,3-5,8
```

---

# 66. Live Summary

Provide a concise summary where useful.

Example:

```text
8 pages will be numbered, starting at 1.
```

This is frontend convenience only.

Backend remains authoritative.

---

# 67. Primary Action

Use:

```text
Add Page Numbers
```

---

# 68. Error — Invalid Selection

Use existing page-selection error patterns.

---

# 69. Error — Invalid Start

Use:

```text
Enter a valid starting page number.
```

---

# 70. Error — Encrypted

Use:

```text
This PDF is password protected. Unlock it before adding page numbers.
```

---

# 71. Error — Geometry

Use a safe message:

```text
Page numbers can't be placed safely on one or more pages in this PDF.
```

---

# 72. Error — Generic

Use:

```text
We couldn't add page numbers to this PDF. Please try again.
```

---

# 73. Accessibility

Ensure:

```text
position selector labelled
radio groups labelled
page selection labelled
format controls labelled
errors announced
processing announced
keyboard navigation
download labelled
```

---

# 74. Responsive UI

Verify:

```text
mobile
tablet
desktop
```

Position controls must remain usable on mobile.

---

# 75. Ads

Preserve:

```text
tool-top
tool-result
content-inline
```

Ads must not resemble:

```text
Add Page Numbers
Download PDF
position controls
```

---

# 76. SEO

Title:

```text
Add Page Numbers to PDF Online | Benchly Labs
```

Description:

```text
Add page numbers to PDF files online. Choose the pages, numbering format and position, then download your numbered PDF.
```

---

# 77. Supporting Content

Use:

```text
How to add page numbers to a PDF

1. Upload your PDF.
2. Choose which pages to number.
3. Select the number format and position.
4. Choose the starting number.
5. Add the page numbers and download your PDF.
```

---

# 78. Related Tools

Use ToolRegistry.

Relevant:

```text
Reorder PDF Pages
Delete PDF Pages
Extract PDF Pages
Rotate PDF
Protect PDF
```

---

# 79. Analytics

Safe:

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Properties:

```text
tool = pdf-page-numbers
page_count
numbered_page_count
position
format
duration
```

Do not send:

```text
filename
PDF text
physical paths
```

---

# 80. Logging

Safe:

```text
operation ID
page count
numbered page count
position
format
duration
failure category
```

Do not log document content.

---

# 81. Rate Limiting

Reuse/create appropriate limiter.

No Redis.

---

# 82. No Queue

Keep synchronous and bounded.

No:

```text
queues
workers
Redis
```

---

# 83. Temporary Files

Any:

```text
overlay PDFs
temporary fonts/resources
candidate files
preview files
```

must remain inside private operation storage and follow cleanup lifecycle.

---

# 84. Failure Atomicity

On failure:

```text
source unchanged
partial candidate removed
temporary overlays removed
no download capability
safe error
```

---

# 85. Download

Reuse:

```text
ToolDownload
```

Output:

```text
numbered.pdf
```

MIME:

```text
application/pdf
```

Headers:

```text
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 86. Tests — Inspection

Test:

```text
valid PDF
encrypted PDF
invalid PDF
one-page PDF
multi-page PDF
mixed page-size PDF
rotated PDF
```

One-page PDF is valid for this tool.

---

# 87. Tests — Position Validation

Accept only:

```text
top-left
top-center
top-right
bottom-left
bottom-center
bottom-right
```

Reject arbitrary strings.

---

# 88. Tests — Format Validation

Accept only configured format identifiers.

Reject:

```text
arbitrary templates
HTML
PDF syntax
format strings
```

---

# 89. Tests — Start Number

Test:

```text
1
5
999999
```

and reject:

```text
0 if policy starts at 1
-1
1.5
"one"
huge integer overflow
```

---

# 90. Tests — All Pages

Verify every physical page receives one number.

---

# 91. Tests — Selected Pages

Verify only selected pages receive numbers.

---

# 92. Tests — Non-Contiguous Pages

Verify numbering sequence increments over selected pages only.

---

# 93. Tests — Range Parser

Reuse existing parser tests and add tool integration tests.

---

# 94. Tests — Formats

Verify exact generated strings for:

```text
1
Page 1
1 of N
Page 1 of N
```

---

# 95. Tests — Page Count

Output page count must equal input page count.

---

# 96. Tests — Existing Text

Verify source text remains extractable.

---

# 97. Tests — Added Text

Verify page-number text is extractable from output where chosen overlay implementation generates text.

This is strongly preferred.

If architecture makes numbers non-extractable, justify why before implementation.

---

# 98. Tests — Mixed Page Sizes

Verify correct placement on:

```text
A4 portrait
A4 landscape
Letter
custom size
```

---

# 99. Tests — Rotation

Verify:

```text
0
90
180
270
```

---

# 100. Tests — Searchability

Verify source PDF remains searchable.

---

# 101. Tests — Links

Verify representative existing link annotation remains.

---

# 102. Tests — Forms

Verify/document representative form behavior.

---

# 103. Tests — Bookmarks

Verify/document representative outline behavior.

---

# 104. Tests — Candidate Failure

Reject:

```text
missing output
empty output
invalid PDF
encrypted output
wrong page count
oversized output
output outside controlled directory
```

---

# 105. Tests — Capability

Verify:

```text
valid
invalid
expired
cross-operation
UUID alone insufficient
```

---

# 106. Tests — Timeout

Verify:

```text
process terminated
partial candidate removed
temporary overlays removed
no download
```

---

# 107. Tests — Download

Verify:

```text
numbered.pdf
application/pdf
private, no-store
nosniff
```

---

# 108. Tests — Cleanup

Verify all page-numbering intermediates follow existing cleanup lifecycle.

---

# 109. Real Fixture — Standard

Create/reuse a four-page distinguishable PDF.

Add:

```text
bottom-center
Page 1 of N
start 1
all pages
```

Verify text and visual output.

---

# 110. Real Fixture — Selected

Use:

```text
pages 2-4
start 10
top-right
Page 1
```

Verify:

```text
page 1 → none
page 2 → Page 10
page 3 → Page 11
page 4 → Page 12
```

---

# 111. Real Fixture — Mixed Geometry

Create/reuse:

```text
A4 portrait
A4 landscape
Letter portrait
rotated page
```

Verify position visually.

---

# 112. Real Visual QA

Render output with Poppler.

Inspect:

```text
placement
orientation
clipping
readability
margin
correct pages
```

---

# 113. Security Review

Explicitly review:

```text
PDF validation
encrypted rejection
page parser
format allowlist
position allowlist
starting-number bounds
geometry bounds
process arguments
overlay paths
candidate paths
capability authorization
temporary storage
download
cleanup
analytics
logging
```

---

# 114. Browser QA

If controllable browser exists, verify:

```text
desktop
mobile
upload
inspection
all-pages mode
selected-pages mode
position selector
format selector
starting number
preview if implemented
processing
result
download
reset
errors
ads
console
```

If unavailable:

```text
Browser interaction QA: pending
```

---

# 115. Ticket Files

Create:

```text
tickets/17-PDF-ADD-PAGE-NUMBERS/PDF-ADD-PAGE-NUMBERS-001.md
```

Implementation record:

```text
tickets/17-PDF-ADD-PAGE-NUMBERS/PDF-ADD-PAGE-NUMBERS-001-IMPLEMENTATION.md
```

---

# 116. Completion Report — Architecture

Report:

```text
Approaches evaluated:
Chosen page-number engine:
Existing dependency reused:
New dependency added:
Overlay strategy:
Font strategy:
Geometry strategy:
CropBox/MediaBox policy:
Rotation handling:
```

---

# 117. Completion Report — Configuration

Report:

```text
Positions:
Formats:
Starting-number bounds:
Font:
Font sizes:
Margin:
Page-selection behavior:
Maximum pages:
Timeout:
Output limit:
Rate limit:
```

---

# 118. Completion Report — Preservation

Report:

```text
Page count:
Page dimensions:
Rotation:
Source text:
Searchability:
Images:
Vectors:
Links:
Forms:
Bookmarks:
Metadata:
```

Use:

```text
verified
partially supported
known limitation
not verified
```

---

# 119. Completion Report — Verification

Report exact:

```text
Canonical starting baseline:

PHP:
qpdf:
Poppler:
Page-number engine:

Tests:
Assertions:
Page-number-focused tests:
Page-number-focused assertions:

Pint:
TypeScript:
Production build:
Cleanup:
Routes:
ToolRegistry:

All-pages verification:
Selected-pages verification:
Non-contiguous verification:
Mixed-size verification:
Rotation verification:
Text extraction:
Visual verification:
Browser QA:
```

---

# 120. Regression

Determine the canonical starting baseline from the completed `PDF-REORDER-PAGES-001` implementation record.

All existing tests must remain green.

Record the new canonical baseline after this ticket.

---

# 121. ToolRegistry

Only enable after operational verification.

Add:

```text
Add Page Numbers
```

Verify discovery through:

```text
homepage
PDF category
related tools
sitemap
direct URL
```

---

# 122. Acceptance Criteria

`PDF-ADD-PAGE-NUMBERS-001` is complete only when:

1. Latest canonical baseline is identified.
2. Existing overlay-capable dependencies are evaluated.
3. No unnecessary dependency is installed.
4. Chosen architecture is documented.
5. `/pdf/page-numbers` is operational.
6. Exactly one PDF is accepted.
7. Existing PDF validation is reused.
8. Encrypted PDFs are rejected.
9. Source remains private.
10. Source is never modified.
11. Page count is server authoritative.
12. All-pages mode works.
13. Selected-pages mode works.
14. Existing page parser is reused.
15. Invalid page selections are rejected.
16. Non-contiguous selection works.
17. Starting number is server validated.
18. Starting number is bounded.
19. Numbering follows selected-page sequence.
20. Position is allowlisted.
21. Six positions are supported.
22. Format is allowlisted.
23. `1` format works.
24. `Page 1` format works.
25. `1 of N` format works.
26. `Page 1 of N` format works.
27. `N` follows documented selected-page semantics.
28. Browser cannot submit arbitrary templates.
29. Browser cannot submit PDF operators.
30. Browser cannot submit arbitrary coordinates.
31. Browser cannot submit font paths.
32. Font strategy is controlled.
33. Geometry is calculated per page.
34. Mixed page sizes work.
35. Page rotation is handled.
36. CropBox/MediaBox policy is documented.
37. Text is not clipped on representative pages.
38. Existing page content is not shifted.
39. Final PDF is not rasterized.
40. Existing searchable text remains searchable.
41. Existing images remain intact.
42. Existing vectors are not intentionally rasterized.
43. Existing links are tested.
44. Forms behavior is tested/documented.
45. Bookmarks behavior is tested/documented.
46. Output page count equals source.
47. Output is valid PDF.
48. Output is unencrypted.
49. Output remains within limits.
50. Added page-number content is verified.
51. All-pages numbering is verified.
52. Selected-pages numbering is verified.
53. Non-contiguous numbering is verified.
54. Starting-number behavior is verified.
55. All six positions have geometry tests.
56. Mixed-size visual verification passes.
57. Rotation visual verification passes.
58. Overlay generation is private.
59. Temporary files are controlled.
60. Failure is atomic.
61. Partial output is removed.
62. No download exists after failure.
63. ToolDownload is reused.
64. Filename is `numbered.pdf`.
65. MIME is `application/pdf`.
66. Download is private/no-store.
67. `nosniff` is enabled.
68. UI supports upload.
69. UI supports all/selected pages.
70. UI supports position selection.
71. UI supports format selection.
72. UI supports starting number.
73. UI has processing state.
74. UI has result state.
75. UI has download.
76. UI has reset.
77. UI is responsive.
78. UI is accessible.
79. Ads remain separate from controls.
80. Analytics contain no document content.
81. Logs contain no document content.
82. Resource limits exist.
83. Rate limiting exists.
84. No Redis is added.
85. No queues are added.
86. Real PDF numbering is performed.
87. Extracted number text is verified where supported.
88. Poppler visual verification is performed.
89. Existing regression suite remains green.
90. New tests pass.
91. Pint passes.
92. TypeScript passes.
93. Production build passes.
94. Cleanup passes.
95. Routes are verified.
96. ToolRegistry is enabled.
97. New canonical baseline is recorded.
98. Implementation record is complete.
99. Browser QA status is truthful.

---

# 123. Do Not Do

Do NOT:

```text
rasterize the PDF
rerun OCR
shift existing page content
resize every page to A4
assume every page has the same dimensions
ignore /Rotate
trust frontend page count
trust raw page selection
allow arbitrary numbering templates
allow arbitrary X/Y coordinates
allow arbitrary fonts
allow arbitrary PDF operators
add a new PDF library without dependency approval
add Redis
add queues
add workers
claim perfect collision avoidance
claim browser QA passed when unavailable
```

---

# 124. Expected Architecture

```text
GET /pdf/page-numbers
        │
        ▼
Page Number UI
        │
        ▼
POST /pdf/page-numbers/inspect
        │
        ▼
Shared PDF Validation
        │
        ├── valid
        ├── unencrypted
        ├── page count
        └── page geometry
        │
        ▼
Private ToolOperation
        │
        ▼
Processing Capability
        │
        ▼
Configuration
        │
        ├── all / selected pages
        ├── page selection
        ├── position
        ├── format
        └── starting number
        │
        ▼
POST /pdf/page-numbers/process
        │
        ▼
Server Validation
        │
        ▼
AddPdfPageNumbers
        │
        ▼
Per-Page Geometry
        │
        ├── visible page box
        ├── rotation
        ├── text metrics
        └── margin
        │
        ▼
Vector/Text Overlay Generation
        │
        ▼
Overlay Applied to Source Pages
        │
        ▼
numbered-candidate.pdf
        │
        ▼
PdfInspector
        │
        ├── valid
        ├── unencrypted
        ├── same page count
        └── controlled output
        │
        ▼
Text + Visual Verification
        │
        ▼
ToolDownload
        │
        ▼
numbered.pdf
```

---

# 125. Final Verification Sequence

Before claiming completion:

```text
1. Read latest Reorder Pages implementation record
2. Record canonical starting test baseline
3. Verify qpdf
4. Verify Poppler
5. Evaluate existing overlay capabilities
6. Document chosen page-number engine
7. Verify valid PDF inspection
8. Verify encrypted rejection
9. Verify all-pages mode
10. Verify selected-pages mode
11. Verify non-contiguous selection
12. Verify starting-number bounds
13. Verify format allowlist
14. Verify position allowlist
15. Verify geometry for all six positions
16. Verify 0° geometry
17. Verify 90° geometry
18. Verify 180° geometry
19. Verify 270° geometry
20. Verify A4 portrait
21. Verify A4 landscape
22. Verify Letter
23. Verify custom/mixed dimensions
24. Generate real numbered PDF
25. Verify identical page count
26. Extract original source text
27. Extract added page-number text
28. Verify source remains searchable
29. Verify representative link behavior
30. Verify forms/bookmarks behavior
31. Render result with Poppler
32. Visually inspect top placement
33. Visually inspect bottom placement
34. Visually inspect left/center/right alignment
35. Visually inspect rotated pages
36. Verify no clipping
37. Verify timeout/failure cleanup
38. Verify secure download headers
39. Run full Pest suite
40. Run Pint
41. Run TypeScript
42. Run production build
43. Run tools cleanup
44. Verify routes
45. Verify ToolRegistry
46. Record new canonical baseline
47. Complete implementation record
```

---

# 126. Stop Condition

When all acceptance gates pass:

```text
STOP
```

Report the new canonical baseline and the exact page-number engine used.

Do not automatically begin `PDF-WATERMARK-001`.