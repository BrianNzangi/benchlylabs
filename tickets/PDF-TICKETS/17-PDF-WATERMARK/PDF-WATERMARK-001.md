# PDF-WATERMARK-001 — Add Watermark to PDF

## Objective

Implement:

```text
Watermark PDF
```

Public URL:

```text
/pdf/watermark
```

Allow users to add a controlled text watermark to PDF pages while preserving the original PDF's:

```text
searchable text
images
vectors
links
annotations
page dimensions
rotation
forms
outlines
metadata
```

Initial MVP is:

```text
TEXT WATERMARKS ONLY
```

Do NOT implement image/logo watermarks in this ticket.

Core flow:

```text
Upload PDF
→ inspect
→ configure watermark
→ validate configuration server-side
→ generate native PDF text overlay
→ apply to selected pages
→ validate output
→ download watermarked.pdf
```

The output must not be rasterized.

---

# 1. Current Canonical Baseline

```text
Tests:       180 passed
Assertions:  968

PDF page-number focused:
24 tests
181 assertions

Pint:              passed
TypeScript:        passed
Python compilation: passed
Production build:  passed
Routes:            passed
qpdf validation:   passed
Text extraction:   passed
Visual rendering:  passed
```

Before implementation, confirm these values against the latest implementation record.

---

# 2. Existing Architecture to Reuse

The page-number implementation already established:

```text
pikepdf overlay generation
native PDF text
page geometry
rotation handling
mixed page sizes
font handling
private ToolOperation lifecycle
processing capabilities
ToolDownload
page selection
qpdf validation
Poppler visual verification
```

Reuse it.

Do not create a second PDF overlay engine.

Refactor shared functionality where necessary so:

```text
Page Numbers
Watermark
```

use common PDF overlay primitives.

---

# 3. No Dependency Gate Expected

The required PDF overlay capability now exists through:

```text
pikepdf
```

Do not install another dependency unless a concrete blocker is discovered.

If another dependency becomes necessary:

```text
document exact dependency
version
license
reason
deployment impact
STOP for approval
```

---

# 4. MVP Scope

Support:

```text
text watermark
all pages
selected pages
watermark text
position
rotation
font size
opacity
```

Do NOT add:

```text
image watermark
logo upload
custom fonts
arbitrary colors
tiling/repeating watermark
rich text
HTML
multiple watermarks
```

Those can be separate enhancements.

---

# 5. Input

Accept:

```text
exactly one PDF
```

Reuse:

```text
ValidPdf
PdfInspector
```

Validate:

```text
real PDF
structurally valid
within upload limits
page count > 0
unencrypted
```

---

# 6. Encrypted PDFs

Reject.

Use:

```text
This PDF is password protected. Unlock it before adding a watermark.
```

Surface:

```text
Unlock PDF
```

---

# 7. Watermark Text

Allow user-supplied plain text.

Examples:

```text
CONFIDENTIAL
DRAFT
SAMPLE
INTERNAL USE ONLY
COPY
```

This is user content, but it must never become raw PDF syntax.

---

# 8. Text Length

Bound watermark text.

Recommended:

```text
1–100 characters
```

Determine the exact bound and centralize it.

Reject:

```text
empty
whitespace-only
over limit
```

---

# 9. Unicode

Evaluate the existing page-number font implementation.

If the existing controlled font only safely supports a limited character set, document the supported watermark character policy.

Do NOT claim arbitrary Unicode support unless verified.

At minimum verify:

```text
ASCII
punctuation
numbers
```

If broader Unicode is already safely supported, test it explicitly.

---

# 10. PDF Injection Protection

Watermark text must be treated strictly as text.

Input such as:

```text
)
(
\
BT
ET
q
Q
/T1
stream
endstream
```

must never become executable PDF operators.

Use the existing safe pikepdf text encoding/content-stream architecture.

Test hostile strings.

---

# 11. Page Selection

Support:

```text
all pages
selected pages
```

Reuse the existing page/range parser.

Example:

```text
1,3-5,8
```

Server remains authoritative.

---

# 12. Position

Support controlled positions:

```text
center
top-left
top-center
top-right
bottom-left
bottom-center
bottom-right
```

Default:

```text
center
```

---

# 13. Why Center Exists

Unlike page numbers, watermarking commonly requires a prominent center placement.

Keep the six edge positions plus:

```text
center
```

---

# 14. Watermark Rotation

Support controlled rotation values:

```text
-45°
0°
45°
```

Default:

```text
-45°
```

Do not allow arbitrary rotation values.

---

# 15. Page Rotation vs Watermark Rotation

These are different concepts.

A PDF page may have:

```text
/Rotate 90
```

while watermark configuration is:

```text
-45°
```

The resulting watermark must appear visually at `-45°` relative to the page as viewed.

Correctly compose:

```text
page rotation
+
watermark transform
```

Do not treat raw page coordinates as visual coordinates.

---

# 16. Font Size

Support controlled sizes.

Suggested:

```text
24
36
48
60
72
```

Use the actual proven values from the existing overlay implementation if more appropriate.

Default:

```text
48
```

---

# 17. Adaptive Fit

Long watermark text may not fit at the requested size.

Implement a safe fitting policy.

Preferred:

```text
requested size
→ measure text
→ reduce size if necessary
→ stop at configured minimum
```

Do not allow text to silently extend outside the visible page.

---

# 18. Minimum Font Size

Define a safe minimum such as:

```text
12pt
```

If the watermark cannot fit even at minimum size:

```text
return controlled validation error
```

Do not clip it.

---

# 19. Opacity

Support controlled opacity values.

Suggested UI:

```text
15%
25%
40%
60%
80%
```

Default:

```text
25%
```

Server should use normalized internal values:

```text
0.15
0.25
0.40
0.60
0.80
```

Do not accept arbitrary opacity outside the allowlist unless there is a compelling reason.

---

# 20. PDF Transparency

Implement opacity through proper PDF graphics state/transparency.

Do not fake opacity by:

```text
using gray text only
rasterizing the page
```

Use an ExtGState or equivalent safe PDF mechanism.

---

# 21. Color

MVP:

```text
gray / neutral watermark
```

or:

```text
black with opacity
```

Choose one controlled implementation.

Do not expose arbitrary colors in this ticket.

---

# 22. Layering

Watermark should be placed:

```text
above existing page content
```

for predictable visibility.

Do not flatten/rasterize existing page content.

Document this behavior.

---

# 23. Page Geometry

Reuse page-number geometry primitives.

Handle independently per page:

```text
MediaBox
CropBox
page width
page height
rotation
```

Do not assume all pages share dimensions.

---

# 24. CropBox Policy

Use the same verified visible-page geometry policy established by Page Numbers.

Do not create inconsistent positioning semantics between the tools.

---

# 25. Mixed Page Sizes

Verify:

```text
A4 portrait
A4 landscape
Letter
custom size
```

within one PDF.

Watermark should remain visually positioned correctly.

---

# 26. Rotated Pages

Verify:

```text
0°
90°
180°
270°
```

---

# 27. Center Placement

For:

```text
position = center
rotation = 0
```

watermark text must be visually centered.

For:

```text
rotation = -45
```

center the rotated watermark's effective bounding area reasonably within the visible page.

---

# 28. Edge Placement

For edge positions, apply a safe controlled margin.

Do not allow watermark text to touch the page edge.

---

# 29. Text Metrics

Use actual font/text metrics available from the overlay engine.

Do not position center/right text by naive character-count multiplication.

---

# 30. Preview

Reuse the private preview infrastructure if available from:

```text
PDF-REORDER-PAGES-001
PDF-ADD-PAGE-NUMBERS-001
```

A preview is highly valuable for:

```text
position
rotation
size
opacity
```

---

# 31. Preview Scope

A preview of:

```text
first selected page
```

is sufficient for MVP.

Do not generate full live previews for every page on every configuration change.

---

# 32. Preview Performance

Do not invoke expensive full PDF conversion repeatedly while sliders/options change.

Prefer:

```text
existing page thumbnail
+
client-side approximate watermark overlay
```

if that accurately communicates configuration.

The backend remains authoritative for final placement.

---

# 33. Preview Privacy

Any underlying PDF thumbnail remains:

```text
private
capability protected
temporary
```

Never expose document previews publicly.

---

# 34. Two-Stage Flow

Use:

```text
GET /pdf/watermark
        ↓
POST /pdf/watermark/inspect
        ↓
PDF validation
        ↓
private operation
        ↓
processing capability
        ↓
configuration
        ↓
POST /pdf/watermark/process
        ↓
server validation
        ↓
watermark generation
        ↓
overlay
        ↓
PDF validation
        ↓
download
```

---

# 35. Process Payload

Accept only:

```text
operation
processing capability
text
page mode
page selection
position
rotation
font size
opacity
```

Do NOT accept:

```text
PDF operators
raw content streams
font paths
file paths
X/Y coordinates
transformation matrices
ExtGState definitions
binary paths
shell fragments
```

---

# 36. Backend Action

Create:

```text
AddPdfWatermark
```

Responsibilities:

1. authorize operation
2. verify processing capability
3. resolve controlled source
4. revalidate PDF
5. verify unencrypted
6. get authoritative page count
7. validate page selection
8. validate text
9. validate position
10. validate rotation
11. validate font size
12. validate opacity
13. resolve page geometry
14. safely encode text
15. calculate fitting
16. create graphics state
17. create overlay
18. apply to selected pages
19. validate candidate
20. verify preservation
21. finalize output
22. issue ToolDownload capability

---

# 37. Shared Overlay Infrastructure

Refactor page-number implementation if needed into reusable pieces such as:

```text
PdfOverlayGeometry
PdfTextOverlay
PdfFontMetrics
PdfPageGeometry
```

Names are illustrative.

Do not over-engineer abstractions if existing services already provide clean reuse.

---

# 38. Source Immutability

Never modify source PDF in place.

Use:

```text
source
→ candidate
→ validation
→ final
```

---

# 39. Output

Stable filename:

```text
watermarked.pdf
```

---

# 40. Output Validation

Verify:

```text
exists
non-empty
valid PDF
unencrypted
same page count
controlled output path
within output limit
```

---

# 41. Watermark Verification

Do not merely verify that PDF exists.

For controlled fixtures, prove expected watermark text exists on:

```text
selected pages
```

and does not exist on:

```text
unselected pages
```

where text extraction permits.

---

# 42. Source Text Preservation

Existing text must remain searchable/selectable.

Verify known source strings before and after watermarking.

---

# 43. Images

Existing images must remain intact.

Do not intentionally recompress them.

---

# 44. Vectors

Existing vector graphics must remain vector content.

Do not rasterize pages.

---

# 45. Hyperlinks

Verify existing hyperlink annotations survive.

---

# 46. Forms

Verify existing form fields survive and remain usable where supported by the existing pikepdf overlay architecture.

Do not flatten forms merely to watermark.

---

# 47. Annotations

Verify representative annotations survive.

---

# 48. Outlines / Bookmarks

Verify outlines survive.

---

# 49. Metadata

Verify existing metadata behavior and document it.

Do not inject:

```text
local paths
server usernames
temporary filenames
```

into output metadata.

---

# 50. Repeated Watermarks

If a user watermarks an already-watermarked PDF:

```text
allow it
```

There is no reliable generic way to identify whether existing visible text is a watermark.

Do not attempt automatic removal/detection.

---

# 51. Empty Selection

Selected-pages mode with no valid pages must fail validation.

---

# 52. All Pages

Every physical page receives exactly one watermark.

---

# 53. Selected Pages

Only normalized selected pages receive a watermark.

---

# 54. Non-Contiguous Pages

Support:

```text
1,3,7-9
```

using the existing parser.

---

# 55. Processing State

Use:

```text
Adding watermark…
```

No fake percentage.

---

# 56. Result State

Use:

```text
Your watermarked PDF is ready

{N} pages

[ Download PDF ]

Files are automatically deleted after 60 minutes.

[ Watermark another PDF ]
```

Use actual configured TTL.

---

# 57. Initial UI

Use:

```text
Watermark PDF

Add a text watermark to your PDF.

[ Drop a PDF here ]
or
[ Select PDF ]
```

---

# 58. Configuration UI

After inspection:

```text
Watermark text
[ CONFIDENTIAL ]

Pages
○ All pages
○ Selected pages

Position
[ Center ]
[ Top left ]
[ Top center ]
[ Top right ]
[ Bottom left ]
[ Bottom center ]
[ Bottom right ]

Rotation
[ -45° ] [ 0° ] [ 45° ]

Size
[ 24 ] [ 36 ] [ 48 ] [ 60 ] [ 72 ]

Opacity
[ 15% ] [ 25% ] [ 40% ] [ 60% ] [ 80% ]
```

Use appropriate existing controls rather than making everything look like buttons if select/radio controls are clearer.

---

# 59. Defaults

Use sensible defaults:

```text
text:       ""
pages:      all
position:   center
rotation:   -45°
font size:  48
opacity:    25%
```

Do not prefill `CONFIDENTIAL` as actual submitted content unless product design deliberately wants that.

Placeholder may be:

```text
CONFIDENTIAL
```

---

# 60. Live Preview

If preview infrastructure supports it:

```text
show selected page thumbnail
overlay watermark client-side
```

Changes to:

```text
text
position
rotation
size
opacity
```

should update preview immediately without processing the final PDF.

---

# 61. Preview Disclaimer

No prominent disclaimer is needed.

If necessary, small supporting copy:

```text
Preview is approximate.
```

---

# 62. Primary Action

Use:

```text
Add Watermark
```

---

# 63. Error — Text

Use:

```text
Enter watermark text.
```

For excessive length:

```text
Watermark text is too long.
```

---

# 64. Error — Encrypted

Use:

```text
This PDF is password protected. Unlock it before adding a watermark.
```

---

# 65. Error — Fit

Use:

```text
The watermark text is too large to fit safely on one or more selected pages.
```

---

# 66. Error — Generic

Use:

```text
We couldn't add the watermark to this PDF. Please try again.
```

---

# 67. Reset

Reset clears:

```text
operation
capability
file
page selection
text
position
rotation
size
opacity
preview
processing
errors
result
```

---

# 68. Accessibility

Ensure:

```text
watermark input labelled
page mode labelled
position controls labelled
rotation controls labelled
size controls labelled
opacity controls labelled
errors announced
processing announced
keyboard operation
download labelled
```

---

# 69. Responsive

Verify:

```text
mobile
tablet
desktop
```

Preview/configuration should stack cleanly on small screens.

---

# 70. Ads

Preserve existing placements.

Ads must remain clearly separate from:

```text
upload
watermark configuration
Add Watermark
Download PDF
```

---

# 71. SEO

Title:

```text
Watermark PDF Online | Add Text Watermark | Benchly Labs
```

Description:

```text
Add a text watermark to PDF files online. Choose the pages, position, rotation, size and opacity, then download your watermarked PDF.
```

---

# 72. Supporting Content

Use:

```text
How to watermark a PDF

1. Upload your PDF.
2. Enter your watermark text.
3. Choose the pages and position.
4. Adjust the rotation, size and opacity.
5. Add the watermark and download your PDF.
```

---

# 73. Related Tools

Use ToolRegistry.

Relevant:

```text
Add Page Numbers
Protect PDF
Rotate PDF
Reorder PDF Pages
Compress PDF
```

---

# 74. Analytics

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
tool = pdf-watermark
page_count
watermarked_page_count
position
rotation
font_size
opacity
duration
```

Do NOT send:

```text
watermark text
filename
document text
physical paths
```

Watermark text may itself contain sensitive information.

---

# 75. Logging

Do NOT log watermark text.

Safe:

```text
operation ID
page count
watermarked page count
position
rotation
font size
opacity
duration
failure category
```

---

# 76. Rate Limiting

Reuse/create an appropriate processing limiter.

No Redis.

---

# 77. Resource Limits

Bound:

```text
upload bytes
page count
watermark text length
font size
opacity
render/processing timeout
output bytes
preview resources
```

---

# 78. Failure Atomicity

On failure:

```text
source unchanged
candidate removed
temporary overlay resources removed
no download capability
safe error
```

---

# 79. Download

Reuse:

```text
ToolDownload
```

Output:

```text
watermarked.pdf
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

# 80. Tests — Text Validation

Test:

```text
CONFIDENTIAL
DRAFT 2026
INTERNAL USE ONLY
```

Reject:

```text
empty
whitespace
over-limit
```

---

# 81. Tests — Injection

Test strings containing:

```text
(
)
\
BT
ET
q
Q
stream
endstream
/T1
```

Verify they remain literal text and cannot alter the content stream.

---

# 82. Tests — Page Modes

Test:

```text
all pages
selected pages
non-contiguous selected pages
```

---

# 83. Tests — Position

Test all:

```text
center
top-left
top-center
top-right
bottom-left
bottom-center
bottom-right
```

---

# 84. Tests — Rotation

Test:

```text
-45
0
45
```

Reject everything else.

---

# 85. Tests — Font Size

Test every allowlisted font size.

Reject arbitrary/out-of-range sizes.

---

# 86. Tests — Opacity

Test every allowlisted opacity.

Reject:

```text
0
negative
> 1
NaN
arbitrary strings
```

unless specifically allowlisted.

---

# 87. Tests — Transparency

Inspect generated PDF and verify an appropriate graphics state/transparency configuration exists.

Do not rely only on visual appearance.

---

# 88. Tests — Source Rotation

Test watermarking pages with:

```text
0
90
180
270
```

---

# 89. Tests — Mixed Geometry

Test:

```text
A4 portrait
A4 landscape
Letter
custom size
```

---

# 90. Tests — Fit

Test:

```text
short text
long text
small page
large requested size
```

Verify adaptive sizing or safe failure according to policy.

---

# 91. Tests — All Pages Verification

Four-page fixture:

```text
ALPHA
BRAVO
CHARLIE
DELTA
```

Watermark:

```text
CONFIDENTIAL
```

Verify every page receives it.

---

# 92. Tests — Selected Verification

Selection:

```text
2,4
```

Expected:

```text
page 1 → no watermark
page 2 → watermark
page 3 → no watermark
page 4 → watermark
```

---

# 93. Tests — Searchability

Verify:

```text
ALPHA
BRAVO
CHARLIE
DELTA
```

remain extractable.

---

# 94. Tests — Watermark Extractability

Verify:

```text
CONFIDENTIAL
```

is extractable from affected pages if using native text as required.

---

# 95. Tests — Page Count

Input/output page counts must match exactly.

---

# 96. Tests — Links

Verify existing hyperlink annotation survives.

---

# 97. Tests — Forms

Verify representative form survives.

---

# 98. Tests — Annotations

Verify representative annotation survives.

---

# 99. Tests — Outlines

Verify representative outline survives.

---

# 100. Tests — Metadata

Verify/document metadata preservation.

---

# 101. Tests — Candidate Validation

Reject:

```text
missing candidate
empty candidate
invalid PDF
encrypted candidate
wrong page count
oversized candidate
candidate outside controlled directory
```

---

# 102. Tests — Capability

Verify:

```text
valid
invalid
expired
cross-operation
UUID alone insufficient
```

---

# 103. Tests — Timeout

Verify:

```text
partial output removed
temporary resources removed
no download
safe error
```

---

# 104. Tests — Download

Verify:

```text
watermarked.pdf
application/pdf
private, no-store
nosniff
```

---

# 105. Tests — Cleanup

Verify source/candidate/preview/intermediate files follow normal operation cleanup.

---

# 106. Canonical Fixture

Reuse the mixed-geometry fixture created for Page Numbers where practical.

Add distinguishable source text if necessary.

Avoid duplicating fixtures without reason.

---

# 107. Real Visual Verification

Generate:

```text
CONFIDENTIAL
center
-45°
48pt
25%
all pages
```

Render through Poppler.

Inspect representative:

```text
portrait page
landscape page
90° rotated page
180° rotated page
270° rotated page
```

---

# 108. Edge Visual Verification

Also verify at least:

```text
top-left / 0°
bottom-right / 45°
```

to prove edge positioning and rotation composition.

---

# 109. Opacity Visual Verification

Render at least:

```text
15%
80%
```

and confirm visible difference.

Do not attempt pixel-perfect color assertions.

---

# 110. Security Review

Explicitly review:

```text
PDF validation
encrypted rejection
page parser
watermark text escaping
PDF content-stream injection
position allowlist
rotation allowlist
font-size allowlist
opacity allowlist
page geometry
candidate path control
capability authorization
preview authorization
temporary files
rate limiting
cleanup
analytics
logging
```

---

# 111. Browser QA

If a controllable browser exists, verify:

```text
desktop
mobile
upload
inspection
watermark text
all/selected pages
position
rotation
size
opacity
preview
processing
result
download
reset
validation errors
ads
console
```

If unavailable:

```text
Browser interaction QA: pending
```

Do not claim otherwise.

---

# 112. Ticket Files

Create:

```text
tickets/17-PDF-WATERMARK/PDF-WATERMARK-001.md
```

Implementation record:

```text
tickets/17-PDF-WATERMARK/PDF-WATERMARK-001-IMPLEMENTATION.md
```

Use the actual next available ticket number if the repository already uses a different sequence.

Do not rename completed historical ticket folders merely to make numbering sequential.

---

# 113. Completion Report — Architecture

Report:

```text
Overlay engine:
pikepdf version:
Shared Page Numbers infrastructure reused:
Shared components introduced:
Font strategy:
Transparency strategy:
Geometry strategy:
CropBox/MediaBox policy:
Rotation strategy:
Text fitting strategy:
```

---

# 114. Completion Report — Configuration

Report:

```text
Text max length:
Positions:
Rotations:
Font sizes:
Opacity values:
Default position:
Default rotation:
Default size:
Default opacity:
Page limit:
Timeout:
Output limit:
Rate limit:
```

---

# 115. Completion Report — Preservation

Report:

```text
Page count:
Page dimensions:
Page rotation:
Source text:
Searchability:
Images:
Vectors:
Hyperlinks:
Forms:
Annotations:
Outlines:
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

# 116. Completion Report — Verification

Report:

```text
Canonical starting baseline:
180 tests / 968 assertions

PHP:
qpdf:
Poppler:
pikepdf:

Tests:
Assertions:
Watermark-focused tests:
Watermark-focused assertions:

Pint:
TypeScript:
Python compilation:
Production build:
Cleanup:
Routes:
ToolRegistry:

All-pages verification:
Selected-pages verification:
Injection verification:
Transparency verification:
Mixed-size verification:
Rotation verification:
Text extraction:
Visual verification:
Browser QA:
```

---

# 117. Regression

Current canonical baseline:

```text
180 tests
968 assertions
```

All existing tests must remain green.

Record the new canonical baseline.

---

# 118. ToolRegistry

Enable only after operational verification.

Add:

```text
Watermark PDF
```

Verify:

```text
homepage
PDF category
related tools
sitemap
direct route
```

---

# 119. Acceptance Criteria

`PDF-WATERMARK-001` is complete only when:

1. Existing pikepdf overlay infrastructure is reused.
2. No unnecessary PDF dependency is introduced.
3. `/pdf/watermark` is operational.
4. Exactly one PDF is accepted.
5. Existing PDF validation is reused.
6. Encrypted PDFs are rejected.
7. Text watermarking works.
8. Image watermarking is not added.
9. Watermark text is bounded.
10. Empty text is rejected.
11. Watermark text is safely encoded.
12. PDF operator injection is impossible.
13. Watermark text is never logged.
14. Watermark text is never sent to analytics.
15. All-pages mode works.
16. Selected-pages mode works.
17. Existing page parser is reused.
18. Non-contiguous selections work.
19. Server page count is authoritative.
20. Center position works.
21. Six edge positions work.
22. Position values are allowlisted.
23. `-45°` works.
24. `0°` works.
25. `45°` works.
26. Rotation values are allowlisted.
27. Font sizes are controlled.
28. Opacity values are controlled.
29. PDF transparency is genuine.
30. Existing content is not rasterized.
31. Existing content is not shifted.
32. Source PDF is never modified in place.
33. Mixed page sizes work.
34. 0° source pages work.
35. 90° source pages work.
36. 180° source pages work.
37. 270° source pages work.
38. Page and watermark rotation compose correctly.
39. CropBox/MediaBox policy matches Page Numbers.
40. Text metrics are used.
41. Long text is fitted safely.
42. Unfittable text fails safely.
43. Watermark does not clip in representative tests.
44. Output page count equals source.
45. Output is valid PDF.
46. Output is unencrypted.
47. Output stays within resource limits.
48. Watermark appears on affected pages.
49. Watermark does not appear on unaffected pages.
50. Watermark text is searchable/selectable.
51. Source text remains searchable/selectable.
52. Images remain intact.
53. Vectors are not intentionally rasterized.
54. Hyperlinks survive.
55. Forms behavior is verified.
56. Annotations survive.
57. Outlines survive.
58. Metadata behavior is verified.
59. Private processing lifecycle is reused.
60. Processing capability is required.
61. UUID alone cannot process.
62. Temporary resources remain private.
63. Preview remains private if implemented.
64. Failure is atomic.
65. Partial output is removed.
66. No download exists after failure.
67. ToolDownload is reused.
68. Filename is `watermarked.pdf`.
69. MIME is `application/pdf`.
70. Download is private/no-store.
71. `nosniff` is enabled.
72. UI supports upload.
73. UI supports watermark text.
74. UI supports all/selected pages.
75. UI supports seven positions.
76. UI supports three rotations.
77. UI supports controlled sizes.
78. UI supports controlled opacity.
79. UI has preview if existing infrastructure permits.
80. UI has processing state.
81. UI has result state.
82. UI has download.
83. UI has reset.
84. UI is responsive.
85. UI is accessible.
86. Ads remain separate from controls.
87. Resource limits are enforced.
88. Rate limiting exists.
89. No Redis is added.
90. No queues are added.
91. Real watermark generation is verified.
92. Text extraction verifies watermark.
93. Poppler visual verification passes.
94. Transparency is verified.
95. Mixed geometry is verified.
96. Rotation composition is verified.
97. Existing 180-test/968-assertion baseline remains green.
98. New tests pass.
99. Pint passes.
100. TypeScript passes.
101. Python compilation passes.
102. Production build passes.
103. Cleanup passes.
104. Routes are verified.
105. ToolRegistry is enabled.
106. New canonical baseline is recorded.
107. Implementation record is complete.
108. Browser QA status is truthful.

---

# 120. Do Not Do

Do NOT:

```text
add image/logo watermarking
add arbitrary fonts
add arbitrary colors
add arbitrary rotations
add arbitrary opacity
add arbitrary X/Y coordinates
accept raw PDF syntax
log watermark text
send watermark text to analytics
rasterize pages
rerun OCR
shift existing content
resize pages
flatten forms without justification
add another PDF library without approval
add Redis
add queues
add workers
claim browser QA passed when unavailable
```

---

# 121. Expected Architecture

```text
GET /pdf/watermark
        │
        ▼
Watermark PDF UI
        │
        ▼
POST /pdf/watermark/inspect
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
        ├── text
        ├── all / selected pages
        ├── position
        ├── rotation
        ├── font size
        └── opacity
        │
        ▼
POST /pdf/watermark/process
        │
        ▼
Server Validation
        │
        ▼
AddPdfWatermark
        │
        ▼
Shared pikepdf Overlay Engine
        │
        ├── safe text encoding
        ├── text metrics
        ├── page geometry
        ├── source rotation
        ├── watermark rotation
        ├── fitting
        └── transparency
        │
        ▼
watermarked-candidate.pdf
        │
        ▼
PdfInspector + qpdf
        │
        ├── valid
        ├── unencrypted
        ├── same page count
        └── controlled output
        │
        ▼
Preservation + Text Verification
        │
        ▼
ToolDownload
        │
        ▼
watermarked.pdf
```

---

# 122. Final Verification Sequence

Before claiming completion:

```text
1. Confirm 180 / 968 starting baseline
2. Review Page Numbers overlay implementation
3. Refactor shared overlay primitives only where justified
4. Verify pikepdf version
5. Verify qpdf
6. Verify Poppler
7. Verify valid PDF inspection
8. Verify encrypted rejection
9. Verify watermark text validation
10. Verify hostile text escaping
11. Verify all-pages mode
12. Verify selected-pages mode
13. Verify non-contiguous pages
14. Verify all seven positions
15. Verify all three watermark rotations
16. Verify all controlled font sizes
17. Verify all controlled opacity values
18. Verify actual PDF transparency
19. Verify adaptive text fitting
20. Verify safe failure for unfittable text
21. Verify A4 portrait
22. Verify A4 landscape
23. Verify Letter
24. Verify mixed/custom page size
25. Verify source /Rotate 0
26. Verify source /Rotate 90
27. Verify source /Rotate 180
28. Verify source /Rotate 270
29. Generate canonical real watermark output
30. Verify identical page count
31. Extract source text
32. Extract watermark text
33. Verify unselected pages have no watermark
34. Verify links
35. Verify forms
36. Verify annotations
37. Verify outlines
38. Verify metadata
39. Render with Poppler
40. Visually verify center -45°
41. Visually verify edge positions
42. Visually verify rotation composition
43. Visually verify opacity difference
44. Verify no clipping
45. Verify failure cleanup
46. Verify secure download
47. Run full Pest suite
48. Run Pint
49. Run TypeScript
50. Run Python compilation
51. Run production build
52. Run cleanup
53. Verify routes
54. Verify ToolRegistry
55. Record new canonical baseline
56. Complete implementation record
```

---

# 123. Stop Condition

After every acceptance gate passes:

```text
STOP
```

Report:

```text
new canonical baseline
watermark-focused baseline
pikepdf version
supported positions
supported rotations
supported sizes
supported opacity levels
preservation verification
visual QA
browser QA status
```

Do not automatically begin another tool.