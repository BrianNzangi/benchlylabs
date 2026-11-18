# WORD-TO-PDF-001 — Convert DOCX to PDF

## Objective

Implement the next Benchly Labs document tool:

```text
Word to PDF
```

Public URL:

```text
/pdf/from-word
```

Convert Microsoft Word `.docx` documents into valid PDF files while preserving document layout as accurately as practical.

Core flow:

```text
Upload DOCX
→ validate package/security
→ inspect document
→ private operation
→ convert using controlled LibreOffice headless process
→ validate generated PDF
→ render/verify representative output
→ secure private download
```

Successful output:

```text
converted.pdf
```

This ticket supports:

```text
.docx
```

only.

Do NOT support legacy:

```text
.doc
```

in this ticket.

---

# 1. Current Verified Baseline

Project:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local application:

```text
http://benchlylabs.test
```

Current stack:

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
```

Document-processing dependencies:

```text
qpdf 12.4.2
Poppler 26.07.0
MuPDF mutool 1.28.5
OCRmyPDF 17.13.0
Tesseract 5.5.3
LibreOffice 26.8.0.3
```

PDF-to-Word isolated environment:

```text
Python 3.14.8
pdfplumber 0.11.10
pdfminer.six 20260107
python-docx 1.2.0
pikepdf 10.16.0
```

Current canonical regression baseline:

```text
149 tests passed
798 assertions

PDF-to-Word focused:
27 tests
177 assertions

Pint passed
TypeScript passed
Production build passed
Routes passed
Cleanup passed
LibreOffice compatibility QA passed
```

---

# 2. Current Operational PDF/Document Tools

```text
Merge PDF
Split PDF
Compress PDF
PDF to JPG
JPG to PDF
Rotate PDF
Extract PDF Pages
Delete PDF Pages
Protect PDF
Unlock PDF
OCR PDF
PDF to Word
```

This ticket adds:

```text
Word to PDF
```

---

# 3. Product Definition

Word to PDF means:

> Convert an uploaded Microsoft Word `.docx` document into a PDF that preserves the Word document's layout, text, images, tables, sections, headers, footers and other supported document formatting as accurately as practical.

The result is:

```text
PDF
```

not:

```text
images
screenshots
DOCX
HTML
```

---

# 4. Architecture Direction

LibreOffice `26.8.0.3` is already installed and was successfully used for canonical PDF-to-Word compatibility QA.

It is therefore the primary conversion candidate.

Expected architecture:

```text
DOCX
→ LibreOffice headless
→ PDF
→ qpdf/PdfInspector validation
→ Poppler rendering verification
→ download
```

However, verify the exact LibreOffice conversion command/filter and behavior before implementation.

Do not blindly assume the QA installation is sufficient for production conversion.

---

# 5. Architecture Verification

Before application implementation, verify:

```text
LibreOffice executable
LibreOffice version
headless operation
DOCX input
PDF output
exit behavior
timeout behavior
output location behavior
profile behavior
concurrent invocation behavior
PDF export filter
font behavior
temporary file behavior
Windows local behavior
Linux production implications
licensing
```

Document findings.

---

# 6. Do Not Use Python to Render DOCX

Do NOT attempt:

```text
python-docx
→ manually render PDF
```

`python-docx` manipulates Word document structure; it is not a Word layout/rendering engine.

Reuse LibreOffice for rendering unless architecture verification reveals a concrete blocker.

---

# 7. No Cloud Conversion API

Do not send uploaded documents to:

```text
Microsoft Graph
Google
Adobe
CloudConvert
ConvertAPI
Aspose Cloud
other third-party conversion APIs
```

Processing remains controlled by Benchly Labs.

---

# 8. LibreOffice Licensing

Document the actual LibreOffice licensing relevant to:

```text
local development
server deployment
commercial SaaS use
```

Do not make unsupported legal guarantees.

Record source/reference used in implementation documentation.

---

# 9. Input Scope

Accept:

```text
exactly one .docx
```

Do not accept:

```text
.doc
.docm
.dotx
.dotm
.rtf
.odt
```

in this ticket.

---

# 10. Why `.doc` Is Excluded

Legacy `.doc` uses an older binary document format and requires a materially different validation/security model.

Do not broaden this ticket.

A future tool may support:

```text
DOC to PDF
```

separately if desired.

---

# 11. `.docm`

Explicitly reject:

```text
.docm
```

even if LibreOffice can open it.

Macro-enabled documents are outside this tool's accepted format.

---

# 12. Extension Is Not Validation

Do not trust:

```text
filename.docx
```

alone.

A `.docx` file is an Open XML ZIP package.

Validate actual structure.

---

# 13. DOCX Inspector

Reuse the `DocxInspector` introduced during PDF-to-Word if suitable.

Generalize it if necessary.

Do not create duplicate DOCX package validation logic.

---

# 14. Required DOCX Validation

Before conversion verify:

```text
valid ZIP package
required Open XML structures
[Content_Types].xml
_rels/.rels
word/document.xml
valid XML
valid internal relationships
reasonable entry count
reasonable decompressed size
```

---

# 15. ZIP Bomb Protection

Uploaded DOCX is hostile input.

Protect against:

```text
extreme compression ratios
huge decompressed size
huge entry count
nested archive abuse
path traversal
duplicate suspicious entries
```

Introduce centrally configured limits where necessary.

---

# 16. ZIP Path Traversal

Reject archive entries containing unsafe paths such as:

```text
../
..\
absolute paths
drive-letter paths
UNC paths
```

Never extract arbitrary archive paths directly.

---

# 17. Macro / Active Content Detection

Even though `.docx` should not normally contain VBA macros, inspect the package.

Reject suspicious active content such as:

```text
vbaProject.bin
macro-enabled content types
embedded executable payloads
ActiveX
OLE packages where policy considers them unsafe
```

Define exact policy.

---

# 18. Embedded Objects

Evaluate DOCX embedded objects.

Examples:

```text
OLE object
embedded spreadsheet
embedded package
embedded binary
```

For MVP, prefer conservative rejection of dangerous/unsupported active embedded content.

Do not execute embedded content.

---

# 19. External Relationships

Inspect relationships.

Do not allow conversion to trigger retrieval of:

```text
remote images
external templates
UNC resources
local file references
network resources
```

The conversion must not cause server-side network/file access based on document-controlled relationships.

---

# 20. SSRF / Network Protection

This is mandatory.

A hostile DOCX must not cause LibreOffice to fetch:

```text
http://...
https://...
file://...
ftp://...
UNC/network paths
```

Define and verify how external relationships are handled before conversion.

Prefer rejecting documents with unsafe external relationships rather than relying solely on LibreOffice behavior.

---

# 21. XML Safety

When parsing Open XML:

```text
disable unsafe external entities
do not resolve external DTDs
do not fetch remote resources
```

Use safe XML parsing behavior.

---

# 22. Upload Limit

Reuse:

```text
TOOLS_MAX_UPLOAD_SIZE_MB
```

unless a smaller DOCX-specific limit is justified.

Do not silently increase global upload limits.

---

# 23. Expanded DOCX Limit

Because compressed DOCX can expand significantly, introduce a configurable expanded-size limit if not already present.

Conceptually:

```text
DOCX_MAX_EXPANDED_SIZE_MB
```

Determine actual safe value.

---

# 24. Archive Entry Limit

Introduce if required:

```text
DOCX_MAX_ARCHIVE_ENTRIES
```

Protect against pathological ZIP packages.

---

# 25. Embedded Media Limits

Bound:

```text
image count
individual image size
aggregate image size
image dimensions/pixels where practical
```

Do not allow a tiny DOCX archive to expand into uncontrolled media processing.

---

# 26. Inspection Flow

Use two-stage processing:

```text
GET /pdf/from-word
        ↓
POST /pdf/from-word/inspect
        ↓
DOCX validation/security inspection
        ↓
private ToolOperation
        ↓
processing capability
        ↓
POST /pdf/from-word/process
        ↓
capability authorization
        ↓
LibreOffice conversion
        ↓
PDF validation
        ↓
result
```

---

# 27. Inspection Metadata

Return safe metadata such as:

```text
filename
fileSize
estimatedPageCount if reliably available
documentProperties if safe/useful
operationId
processingCapability
expiresAt
```

Do not expose:

```text
physical path
archive internals
server path
author metadata unnecessarily
```

---

# 28. Page Count Before Conversion

DOCX does not reliably contain an authoritative page count because pagination depends on the rendering engine.

Do NOT pretend to know the exact output page count before rendering unless it is obtained through a reliable mechanism.

Prefer:

```text
page count shown after conversion
```

rather than fake inspection metadata.

---

# 29. Document Metadata Privacy

Do not expose DOCX metadata such as:

```text
author
company
last modified by
template path
revision history
```

in the public UI unless deliberately required.

---

# 30. Source Storage

Use private controlled storage.

Conceptually:

```text
storage/app/private/tools/{uuid}/
├── .processing
├── operation.json
├── input/
│   └── input-001.docx
├── work/
│   └── libreoffice-profile/
└── output/
    └── converted.pdf
```

Original filename must not determine physical path.

---

# 31. Original Filename

Original filename may be displayed safely in the UI after sanitization.

Do not use it as:

```text
filesystem path
command argument path
output path
```

except as controlled display metadata.

---

# 32. Dedicated LibreOffice Profile

Do NOT run concurrent conversions against a shared user profile.

Each conversion should use an isolated temporary LibreOffice profile.

Conceptually:

```text
-user-installation=file:///controlled/operation/profile
```

or the exact supported equivalent for LibreOffice 26.8.

Verify actual syntax.

---

# 33. Why Isolated Profiles Matter

A shared LibreOffice profile can cause:

```text
profile locking
cross-operation interference
startup failures
state leakage
unexpected reuse of settings
```

Each operation must be isolated.

---

# 34. Headless Execution

Use LibreOffice in:

```text
headless
non-interactive
non-GUI
```

mode.

No conversion should wait for:

```text
dialogs
recovery prompts
update prompts
macro prompts
password prompts
```

---

# 35. Process Invocation

Use:

```text
Symfony Process
structured argument array
```

No shell interpolation.

Never build:

```text
soffice --convert-to pdf "$userFilename"
```

through a shell string.

---

# 36. Executable Configuration

Use central configuration.

Conceptually:

```env
LIBREOFFICE_BINARY=
WORD_TO_PDF_TIMEOUT=
```

Do not rely on global PATH in production.

Do not commit developer-specific absolute paths.

---

# 37. Version Diagnostics

Provide a controlled way to verify:

```text
LibreOffice available
LibreOffice version
```

Do not expose physical binary path publicly.

---

# 38. Conversion Command

Determine the exact supported LibreOffice command/filter.

Conceptually:

```text
soffice
--headless
--convert-to pdf
--outdir <controlled-output-dir>
<input.docx>
```

But use the verified LibreOffice 26.8 syntax and explicit PDF export filter if appropriate.

Document the actual command architecture without exposing user-controlled arguments.

---

# 39. PDF Export Filter

Evaluate whether to use an explicit filter such as:

```text
writer_pdf_Export
```

rather than relying on implicit selection.

Prefer deterministic behavior.

---

# 40. Output Discovery

Do not trust LibreOffice to create arbitrary output names.

Conversion service should:

1. use controlled source filename
2. use controlled output directory
3. determine expected output
4. verify exactly the intended output exists
5. reject ambiguous/unexpected output

---

# 41. Timeout

Introduce/use:

```text
WORD_TO_PDF_TIMEOUT
```

Determine a safe synchronous value through real benchmarks.

Potential starting point:

```text
90 seconds
```

but use actual testing to decide.

---

# 42. Process Termination

On timeout:

```text
terminate LibreOffice process
clean isolated profile
remove partial output
return safe error
```

Verify child processes do not remain orphaned.

---

# 43. Concurrency

Test at least two simultaneous conversions using separate operation/profile directories.

Verify:

```text
no profile lock collision
no cross-operation output
no shared state
```

Do not require Redis/queues for this.

---

# 44. Resource Limits

Bound:

```text
upload bytes
expanded DOCX bytes
archive entries
embedded media
conversion timeout
output PDF bytes
processing rate
```

---

# 45. Rate Limiting

Create/reuse an appropriate:

```text
word-to-pdf
```

processing limiter.

Do not add Redis.

---

# 46. No Queue

Keep conversion:

```text
synchronous
bounded
```

for MVP.

If real benchmarking demonstrates this is unsafe, document the blocker rather than silently introducing queue infrastructure.

---

# 47. Output PDF

Expected candidate:

```text
output/converted.pdf
```

Do not expose an unvalidated LibreOffice output directly.

---

# 48. PDF Validation

Reuse:

```text
PdfInspector
qpdf
```

Validate:

```text
exists
non-empty
valid PDF
structurally valid
unencrypted
page count > 0
controlled output path
within output-size limit
```

---

# 49. PDF Version

Record generated PDF version during verification.

Do not impose a specific PDF version unless product requirements require it.

---

# 50. Page Count

After conversion:

```text
PdfInspector
```

determines authoritative output page count.

Return it in result metadata.

---

# 51. Text Verification

For documents containing native text, verify generated PDF contains meaningful extractable text.

Use existing installed extraction tooling where practical.

A successful conversion must not unexpectedly rasterize all text.

---

# 52. Searchability

Normal DOCX text should remain searchable/selectable in the PDF.

Verify representative known phrases.

---

# 53. Images

Images should remain visually present.

Verify representative:

```text
logo
photo
diagram
```

where appropriate.

---

# 54. Image Aspect Ratio

Images must not be unexpectedly:

```text
stretched
squashed
cropped
```

relative to the source Word rendering.

---

# 55. Tables

Verify representative Word tables.

Test:

```text
rows
columns
cell text
borders
basic formatting
```

Output PDF should preserve readable table structure.

---

# 56. Lists

Verify:

```text
bulleted lists
numbered lists
nested list if supported
```

---

# 57. Headings

Verify representative:

```text
Heading 1
Heading 2
body text
```

Visual hierarchy should remain recognizable.

---

# 58. Bold and Italic

Verify representative:

```text
bold
italic
bold + italic
```

---

# 59. Hyperlinks

Verify:

```text
visible hyperlink text
clickable PDF link
```

where LibreOffice preserves it.

Do not fetch the hyperlink server-side.

---

# 60. Headers and Footers

Verify:

```text
header
footer
page number
```

on representative fixture.

---

# 61. Page Breaks

Explicit Word page breaks should be respected.

Test:

```text
PAGE ONE
[page break]
PAGE TWO
```

---

# 62. Section Breaks

Test section behavior where relevant.

At minimum test:

```text
portrait section
landscape section
```

within the same DOCX.

---

# 63. Page Size

Verify representative:

```text
A4
Letter
```

Output dimensions should correspond to Word document settings.

---

# 64. Orientation

Verify:

```text
portrait
landscape
mixed orientation
```

---

# 65. Margins

Verify representative non-default margins.

Do not require sub-pixel identity, but the output should reflect source document layout.

---

# 66. Fonts

This is a major deployment concern.

LibreOffice rendering depends on fonts installed on the server.

Document:

```text
font availability policy
fallback behavior
production font requirements
```

---

# 67. Missing Fonts

Create a test or controlled verification for missing-font behavior.

Do not fail every document merely because a source font is unavailable.

Use LibreOffice fallback.

However, disclose:

```text
Fonts unavailable on the conversion server may be substituted, which can change layout.
```

---

# 68. Do Not Redistribute Fonts

Do not bundle or redistribute proprietary fonts merely to improve conversion fidelity.

Any production font installation must have appropriate rights.

---

# 69. Standard Fonts

Document which broadly available fonts exist in the target deployment environment.

Do not hard-code claims until production image/server configuration exists.

---

# 70. Equations

Test a representative Word equation if practical.

Document LibreOffice behavior.

Equation support is not a blocker unless conversion becomes broken/unreadable.

---

# 71. Footnotes / Endnotes

Test if practical.

Document actual behavior.

---

# 72. Comments / Track Changes

Determine LibreOffice export behavior for:

```text
comments
tracked changes
```

Do not promise preservation.

Prefer safe default conversion of the document's visible/final state.

Document actual behavior.

---

# 73. Hidden Text

Determine whether hidden Word text appears in PDF.

Document behavior if relevant.

Do not expose content unexpectedly due to custom preprocessing.

---

# 74. Embedded Files

Embedded files should not become downloadable attachments in the generated PDF unless explicitly intended and verified safe.

Prefer rejecting dangerous embedded-package cases during DOCX inspection.

---

# 75. Macros

No macro execution.

This is non-negotiable.

Even if a malformed `.docx` contains macro artifacts:

```text
reject
```

before LibreOffice processing.

---

# 76. LibreOffice Security

Ensure conversion is non-interactive and macro execution is disabled by design/configuration.

Document actual security controls used.

Do not rely only on:

```text
.docx normally has no macros
```

---

# 77. Network Isolation

Where application/runtime capabilities permit, LibreOffice should not need outbound network access.

At minimum, reject external relationships before conversion.

Production documentation should recommend:

```text
no outbound network access for document conversion processes
```

where deployment architecture permits it.

Do not build network-dependent conversion.

---

# 78. File Access Isolation

LibreOffice should only need access to:

```text
controlled input
controlled output
isolated profile
required system fonts/config
```

Do not intentionally grant access to unrelated application secrets or user files.

Document production hardening recommendation.

---

# 79. Failure Atomicity

On any failure:

```text
no successful result
no download capability
partial PDF removed
isolated profile removed
temporary files removed
operation remains safe
```

---

# 80. ToolDownload

Reuse:

```text
ToolDownload
```

Output:

```text
converted.pdf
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

# 81. UI — Initial State

Use:

```text
Word to PDF

Convert Word documents to PDF while preserving your document layout.

[ Drop a Word document here ]
or
[ Select DOCX ]

DOCX files up to {configured upload limit}
```

---

# 82. Accepted Format Copy

Clearly say:

```text
DOCX only
```

Do not imply `.doc` support.

---

# 83. Invalid `.doc`

If `.doc` uploaded:

```text
Legacy .doc files aren't supported yet. Please upload a .docx file.
```

---

# 84. `.docm`

If `.docm` uploaded:

```text
Macro-enabled Word documents aren't supported. Please upload a .docx file.
```

---

# 85. Inspection State

Example:

```text
proposal.docx
2.8 MB

Ready to convert to PDF.
```

Do not show fake page count before rendering.

---

# 86. Primary Action

Use:

```text
Convert to PDF
```

---

# 87. Processing State

Use:

```text
Converting your Word document to PDF…
```

No fake percentage.

---

# 88. Result State

Example:

```text
Your PDF is ready

8 pages
4.1 MB

[ Download PDF ]

Files are automatically deleted after 60 minutes.

[ Convert another Word document ]
```

Use actual configured TTL.

---

# 89. Result Size

Show:

```text
output bytes
```

if consistent with existing tool UX.

Do not imply smaller is better; this is conversion, not compression.

---

# 90. Layout Notice

Supporting copy:

```text
Fonts that aren't available on the conversion server may be substituted, which can slightly change document layout.
```

Do not overemphasize this in the main workflow.

---

# 91. Reset

Reset must clear:

```text
operation
capability
filename
inspection
processing
errors
result
download
```

---

# 92. Error — Invalid DOCX

Use:

```text
This file does not appear to be a valid Word document.
```

---

# 93. Error — Unsafe Content

Use:

```text
This Word document contains unsupported or potentially unsafe embedded content.
```

Do not tell attackers exactly which security rule they triggered in public responses.

---

# 94. Error — Timeout

Use:

```text
This Word document took too long to convert.
```

---

# 95. Error — Conversion Failure

Use:

```text
We couldn't convert this Word document to PDF. Please try another file.
```

Never expose:

```text
LibreOffice stderr
profile paths
server paths
stack traces
```

---

# 96. Accessibility

Ensure:

```text
upload accessible
errors announced
processing announced
download labelled
keyboard operation
focus behavior
```

---

# 97. Responsive UI

Verify:

```text
mobile
tablet
desktop
```

Follow existing Benchly Labs design system.

Do not redesign the site.

---

# 98. Ads

Preserve:

```text
tool-top
tool-result
content-inline
```

Ads must remain visually separate from:

```text
upload
convert
download
```

---

# 99. SEO

Suggested title:

```text
Word to PDF Converter | Convert DOCX to PDF | Benchly Labs
```

Description:

```text
Convert DOCX Word documents to PDF online while preserving text, images, tables and document layout.
```

---

# 100. Supporting Content

Use:

```text
How to convert Word to PDF

1. Upload a DOCX file.
2. Select Convert to PDF.
3. Benchly Labs securely converts the document.
4. Download the PDF.
```

---

# 101. Related Tools

Use ToolRegistry.

Relevant:

```text
PDF to Word
Compress PDF
Protect PDF
PDF to JPG
```

---

# 102. Analytics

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
tool = word-to-pdf
input_bytes
output_bytes
page_count
duration
converter
```

Do not send:

```text
document text
filename
author
company
hyperlinks
embedded content
physical paths
```

---

# 103. Logging

Safe:

```text
operation ID
input bytes
output bytes
page count
duration
LibreOffice version
failure category
```

Do not log document contents.

---

# 104. Tests — File Type

Test:

```text
valid DOCX
fake .docx
ZIP renamed .docx
PDF renamed .docx
.doc
.docm
empty file
```

---

# 105. Tests — Package Validation

Test:

```text
missing [Content_Types].xml
missing _rels/.rels
missing word/document.xml
malformed XML
invalid ZIP
```

---

# 106. Tests — ZIP Security

Test:

```text
../ traversal
absolute path
drive path
UNC path
extreme entry count
extreme expanded size
suspicious compression ratio
```

---

# 107. Tests — Macro Detection

Test package containing:

```text
vbaProject.bin
```

Expected:

```text
rejected before conversion
```

---

# 108. Tests — ActiveX

If ActiveX is part of rejection policy, create controlled fixture and verify rejection.

---

# 109. Tests — Embedded Object

Test supported/rejected embedded-object behavior according to implemented policy.

---

# 110. Tests — External Relationship

Create DOCX relationship targeting:

```text
https://example.invalid/resource
```

Expected:

```text
rejected or safely neutralized according to documented policy
```

No network request must occur.

---

# 111. Tests — Local File Relationship

Test relationship targeting:

```text
file:///...
```

Expected:

```text
rejected
```

---

# 112. Tests — UNC Relationship

Test:

```text
\\server\share\resource
```

Expected:

```text
rejected
```

---

# 113. Tests — Basic Conversion

DOCX:

```text
BENCHLY LABS WORD TO PDF TEST
```

Expected PDF:

```text
valid
unencrypted
page count > 0
known text extractable
```

---

# 114. Tests — Paragraphs

Verify multiple paragraphs remain visually separated and extract in expected order.

---

# 115. Tests — Headings

Verify visual hierarchy remains recognizable.

---

# 116. Tests — Formatting

Test:

```text
bold
italic
underline
alignment
```

---

# 117. Tests — Lists

Test:

```text
bulleted
numbered
```

---

# 118. Tests — Tables

Controlled table:

```text
Product | Qty | Price
A       | 2   | 10
B       | 1   | 20
```

Verify:

```text
all text present
rows/columns visually preserved
```

---

# 119. Tests — Images

Verify embedded image is present in rendered PDF.

---

# 120. Tests — Hyperlinks

Verify representative hyperlink remains a PDF link if LibreOffice export supports it.

---

# 121. Tests — Header/Footer

Verify header/footer text appears on expected pages.

---

# 122. Tests — Page Break

Verify explicit page break produces correct page separation.

---

# 123. Tests — A4

Verify generated PDF page dimensions.

---

# 124. Tests — Letter

Verify generated PDF page dimensions.

---

# 125. Tests — Landscape

Verify landscape page dimensions.

---

# 126. Tests — Mixed Orientation

Use DOCX containing:

```text
portrait section
landscape section
portrait section
```

Verify corresponding PDF pages.

---

# 127. Tests — Margins

Use visibly distinctive margins and verify rendering.

---

# 128. Tests — Missing Font

Create representative source using a font unavailable in conversion environment where practical.

Verify:

```text
conversion succeeds
fallback occurs
PDF remains usable
```

Document resulting layout difference.

---

# 129. Tests — Searchability

Extract text from output PDF.

Known phrase must be found.

Normal DOCX text should not become image-only.

---

# 130. Tests — PDF Validation

Reject candidate if:

```text
missing
empty
invalid PDF
encrypted unexpectedly
zero pages
outside controlled path
oversized
```

---

# 131. Tests — Timeout

Simulate timeout.

Verify:

```text
process terminated
partial PDF removed
profile removed
no download
safe error
```

---

# 132. Tests — Converter Failure

Simulate:

```text
LibreOffice unavailable
non-zero exit
no output
malformed output
unexpected output filename
```

---

# 133. Tests — Capability

Verify:

```text
valid
invalid
expired
cross-operation
malformed operation ID
UUID alone insufficient
```

---

# 134. Tests — Rate Limit

Verify inspection/processing limits according to actual policy.

---

# 135. Tests — Download

Verify:

```text
converted.pdf
application/pdf
private, no-store
nosniff
```

---

# 136. Tests — Cleanup

Verify stale Word-to-PDF operations are removed by:

```text
php artisan tools:cleanup
```

Active operations must not be removed.

---

# 137. Tests — Concurrent Conversion

Run two real LibreOffice conversions using separate operation directories/profiles.

Verify:

```text
both succeed
correct output belongs to correct operation
no profile locking
no cross-contamination
```

---

# 138. Real Fixture — Basic

Create a real DOCX containing:

```text
BENCHLY LABS WORD TO PDF TEST

Heading 1

This paragraph contains bold, italic and underlined text.

• First item
• Second item

1. Number one
2. Number two
```

---

# 139. Real Fixture — Table

Create:

```text
Invoice

Product | Quantity | Price
Hosting | 1 | 25.00
Support | 2 | 10.00
```

Verify rendered PDF.

---

# 140. Real Fixture — Image

Create DOCX with:

```text
heading
paragraph
known image
caption
```

Verify rendered image and aspect ratio.

---

# 141. Real Fixture — Header/Footer

Create:

```text
Header: BENCHLY LABS
Footer: Confidential — Page N
```

Verify output.

---

# 142. Real Fixture — Mixed Sections

Create:

```text
Page 1 → A4 portrait
Page 2 → A4 landscape
Page 3 → A4 portrait
```

Verify output dimensions/order.

---

# 143. Real Fixture — Hyperlink

Include a harmless controlled hyperlink.

Verify link annotation in resulting PDF where supported.

Do not request the URL during conversion.

---

# 144. Real Fixture — Complex

Create representative business document containing:

```text
title
headings
paragraphs
lists
table
image
header
footer
hyperlink
page break
multiple sections
```

This becomes the primary layout-regression fixture.

---

# 145. Canonical Rendering

Use LibreOffice itself as the rendering source.

Then use:

```text
Poppler pdftoppm
```

to rasterize generated PDF pages for verification.

---

# 146. Visual Verification

Inspect representative rendered pages for:

```text
missing text
clipping
overlap
broken tables
stretched images
incorrect orientation
missing headers
missing footers
unexpected blank pages
font fallback problems
```

---

# 147. Text Verification

Use installed text extraction tooling.

Verify known phrases in generated PDF.

---

# 148. PDF Link Verification

Use an appropriate PDF inspection mechanism to confirm hyperlink annotations where supported.

Do not rely solely on blue/underlined appearance.

---

# 149. Page Dimension Verification

Verify PDF MediaBox/page dimensions for:

```text
A4 portrait
A4 landscape
Letter
mixed sections
```

Use a small reasonable tolerance.

---

# 150. Benchmark

Record representative conversion metrics:

```text
fixture
DOCX bytes
expanded bytes if measured
output PDF bytes
pages
duration
peak/observed behavior if available
```

Use results to justify:

```text
timeout
size limits
```

---

# 151. Browser QA

If controllable browser exists, verify:

```text
desktop
mobile
upload
drag/drop
invalid file
.doc rejection
.docm rejection
inspection
conversion
processing
result
download
reset
errors
keyboard
ads
console
```

If unavailable:

```text
Browser interaction QA: pending
```

Do not claim otherwise.

---

# 152. Application Security Review

Before completion explicitly review:

```text
ZIP traversal
ZIP bombs
macro content
ActiveX
embedded objects
external relationships
SSRF
local-file relationships
UNC paths
XML parsing
LibreOffice profiles
process arguments
timeouts
orphan processes
temporary files
cross-operation isolation
download authorization
logs
analytics
```

---

# 153. Production Hardening Documentation

Document recommended production controls for LibreOffice processing:

```text
dedicated low-privilege OS user/container
no unnecessary filesystem access
no application secrets in accessible working directories
restricted outbound network
per-operation profile
resource limits
process timeout
temporary storage cleanup
required fonts only
```

Do not introduce Docker solely for this ticket.

This is deployment guidance.

---

# 154. Ticket Files

Create:

```text
tickets/15-WORD-TO-PDF/WORD-TO-PDF-001.md
```

Implementation record:

```text
tickets/15-WORD-TO-PDF/WORD-TO-PDF-001-IMPLEMENTATION.md
```

---

# 155. Completion Report — Architecture

Report:

```text
Converter:
LibreOffice version:
Executable configuration:
PDF export filter:
Profile isolation:
Process execution:
Timeout:
Concurrency behavior:
```

---

# 156. Completion Report — Security

Report actual policy:

```text
DOCX validation:
Expanded-size limit:
Archive-entry limit:
Compression-ratio policy:
Macro policy:
ActiveX policy:
Embedded-object policy:
External-relationship policy:
Local-file relationship policy:
UNC policy:
XML safety:
Network behavior:
```

---

# 157. Completion Report — Resources

Report:

```text
Upload limit:
Expanded DOCX limit:
Archive entry limit:
Embedded media limit:
Timeout:
Output limit:
Rate limit:
Temporary storage:
```

---

# 158. Completion Report — Rendering

Report verified behavior:

```text
Paragraphs:
Headings:
Bold:
Italic:
Underline:
Lists:
Tables:
Images:
Hyperlinks:
Headers:
Footers:
Page breaks:
A4:
Letter:
Landscape:
Mixed orientation:
Margins:
Fonts:
Missing fonts:
Equations:
Footnotes:
Comments:
Tracked changes:
```

Use:

```text
verified
partially supported
known limitation
not supported
not verified
```

---

# 159. Completion Report — Real Fixtures

Report:

```text
Basic fixture:
Table fixture:
Image fixture:
Header/footer fixture:
Mixed-section fixture:
Hyperlink fixture:
Complex fixture:
```

For each relevant fixture report:

```text
input bytes
output bytes
page count
duration
validation
visual QA
text QA
```

---

# 160. Completion Report — Backend

Report:

```text
inspection
DocxInspector
security validation
ToolOperation
capability authorization
WordToPdfConverter
LibreOffice execution
PDF validation
ToolDownload
cleanup
rate limiting
```

---

# 161. Completion Report — Frontend

Report:

```text
upload
DOCX-only handling
inspection
processing
result
download
reset
responsive
accessibility
errors
```

---

# 162. Completion Report — Verification

Report exact:

```text
PHP:
LibreOffice:
qpdf:
Poppler:

Tests:
Assertions:
Word-to-PDF-focused tests:
Word-to-PDF-focused assertions:

Pint:
TypeScript:
Production build:
Cleanup:
Routes:
ToolRegistry:

DOCX security fixtures:
Real LibreOffice conversion:
qpdf validation:
Text extraction:
Page dimensions:
Hyperlink validation:
Concurrent conversion:
Visual verification:
Browser QA:
```

---

# 163. Regression Baseline

Current canonical baseline:

```text
149 tests
798 assertions
```

All existing tests must remain green.

Record the new canonical baseline.

---

# 164. Verification Commands

Use:

```text
Herd PHP 8.4.25
```

Run:

```text
php artisan test
```

Then:

```text
Pint --test
pnpm exec tsc --noEmit
pnpm build
php artisan tools:cleanup
php artisan route:list
```

Also verify:

```text
LibreOffice 26.8.0.3
qpdf 12.4.2
Poppler 26.07.0
```

using actual binaries.

---

# 165. ToolRegistry

Only enable Word to PDF after operational verification.

Verify:

```text
homepage
PDF category
related tools
sitemap
direct route
```

The tool should be named:

```text
Word to PDF
```

---

# 166. Acceptance Criteria

`WORD-TO-PDF-001` is complete only when:

1. LibreOffice headless conversion is verified.
2. LibreOffice version is recorded.
3. Licensing/deployment considerations are documented.
4. `/pdf/from-word` is operational.
5. Only `.docx` is supported.
6. `.doc` is rejected.
7. `.docm` is rejected.
8. Extension alone is not trusted.
9. Valid Open XML package structure is required.
10. Invalid ZIPs are rejected.
11. Required DOCX parts are verified.
12. XML is safely parsed.
13. ZIP traversal is rejected.
14. Expanded-size limits exist.
15. Archive-entry limits exist.
16. ZIP-bomb behavior is bounded.
17. Macro artifacts are rejected.
18. Active content policy is implemented.
19. Embedded-object policy is implemented.
20. External relationship policy is implemented.
21. Remote relationships cannot trigger SSRF.
22. Local-file relationships are rejected.
23. UNC/network relationships are rejected.
24. Source remains private.
25. Controlled physical filenames are used.
26. Original filename cannot control filesystem paths.
27. Two-stage processing is used.
28. Processing capability is required.
29. UUID alone is insufficient.
30. LibreOffice uses structured process arguments.
31. No shell interpolation exists.
32. LibreOffice runs headlessly.
33. Conversion is non-interactive.
34. Macros are never executed.
35. Each operation has an isolated LibreOffice profile.
36. Concurrent operations do not share profile state.
37. Timeout exists.
38. Timeout terminates processing safely.
39. Partial output is removed after failure.
40. Profile/work files are cleaned.
41. Resource limits are enforced.
42. Rate limiting exists.
43. Redis is not added.
44. Queues are not added.
45. No cloud conversion API is used.
46. Candidate output is controlled.
47. Candidate exists and is non-empty.
48. Candidate is a valid PDF.
49. Candidate is structurally valid.
50. Candidate is unencrypted.
51. Candidate has at least one page.
52. Candidate remains within output limits.
53. Normal Word text remains searchable.
54. Known text is extractable.
55. Paragraph layout is verified.
56. Heading hierarchy is visually verified.
57. Bold is verified.
58. Italic is verified.
59. Underline is verified.
60. Bulleted lists are verified.
61. Numbered lists are verified.
62. Tables are verified.
63. Images are verified.
64. Image aspect ratio is verified.
65. Hyperlink behavior is verified.
66. Headers are verified.
67. Footers are verified.
68. Page numbers are verified where present.
69. Explicit page breaks are verified.
70. A4 page dimensions are verified.
71. Letter page dimensions are verified.
72. Landscape is verified.
73. Mixed orientation is verified.
74. Margin behavior is verified.
75. Font behavior is documented.
76. Missing-font behavior is tested.
77. Proprietary fonts are not bundled without rights.
78. Comments/track-change behavior is documented.
79. Embedded content cannot execute.
80. Generated PDF does not expose server paths.
81. No successful download exists after failed conversion.
82. ToolDownload is reused.
83. Output filename is `converted.pdf`.
84. MIME is `application/pdf`.
85. Download is private/no-store.
86. `nosniff` is enabled.
87. UI accepts DOCX.
88. UI clearly states DOCX-only support.
89. UI rejects unsupported Word formats clearly.
90. UI has inspection state.
91. UI does not fake pre-conversion page count.
92. UI has processing state.
93. UI has result state.
94. UI displays real resulting page count.
95. UI has download.
96. UI has reset.
97. UI is responsive.
98. UI is accessible.
99. Ads remain separated from controls.
100. Analytics contain no document content.
101. Logs contain no document content.
102. Real basic DOCX is converted.
103. Real table DOCX is converted.
104. Real image DOCX is converted.
105. Header/footer fixture is converted.
106. Mixed-section fixture is converted.
107. Hyperlink fixture is converted.
108. Complex fixture is converted.
109. Generated PDFs pass qpdf/PdfInspector.
110. Known text extraction passes.
111. Page-dimension checks pass.
112. Hyperlink annotation behavior is checked.
113. Concurrent conversion is tested.
114. Visual rendering is inspected.
115. Security review is documented.
116. Production hardening is documented.
117. Existing 149-test/798-assertion baseline remains green.
118. New tests pass.
119. Pint passes.
120. TypeScript passes.
121. Production build passes.
122. Cleanup passes.
123. Routes are verified.
124. ToolRegistry is enabled.
125. New canonical baseline is recorded.
126. Implementation record is complete.
127. Browser QA status is reported truthfully.

---

# 167. Do Not Do

Do NOT:

```text
support .doc in this ticket
support .docm
trust extension alone
execute macros
execute embedded objects
allow external relationships to fetch resources
allow file:// relationships
allow UNC resource access
use shared LibreOffice profiles
invoke LibreOffice through shell interpolation
use python-docx as a PDF renderer
use a cloud conversion API
add Redis
add queues
add workers
persist documents in PostgreSQL
log document content
send document content to analytics
claim perfect font fidelity
bundle proprietary fonts without rights
fake pre-conversion page counts
claim browser QA passed when unavailable
```

---

# 168. Expected Architecture

```text
GET /pdf/from-word
        │
        ▼
Word to PDF UI
        │
        ▼
POST /pdf/from-word/inspect
        │
        ▼
DOCX Validation
        │
        ├── actual Open XML ZIP
        ├── required package parts
        ├── safe XML
        ├── archive limits
        ├── expanded-size limits
        ├── macro detection
        ├── active-content policy
        ├── embedded-object policy
        └── relationship security
        │
        ▼
Private ToolOperation
        │
        ▼
Processing Capability
        │
        ▼
POST /pdf/from-word/process
        │
        ▼
Capability Authorization
        │
        ▼
Resource Policy
        │
        ├── timeout
        ├── rate limit
        ├── output limit
        └── temporary storage
        │
        ▼
WordToPdfConverter
        │
        ▼
Per-Operation LibreOffice Profile
        │
        ▼
LibreOffice 26.8.0.3
Headless / Non-interactive
        │
        ▼
writer_pdf_Export
        │
        ▼
converted.pdf
        │
        ▼
PdfInspector + qpdf
        │
        ├── valid
        ├── unencrypted
        ├── page count > 0
        ├── output size
        └── controlled path
        │
        ▼
Content Verification
        │
        ├── extractable text
        └── representative integrity
        │
        ▼
ToolDownload
        │
        ▼
converted.pdf
```

---

# 169. Final Verification Sequence

Before claiming completion:

```text
1. Verify LibreOffice 26.8.0.3 binary
2. Verify headless conversion
3. Verify writer PDF export filter
4. Verify per-operation profile isolation
5. Verify valid DOCX inspection
6. Verify fake DOCX rejection
7. Verify .doc rejection
8. Verify .docm rejection
9. Verify macro rejection
10. Verify ActiveX/embedded-object policy
11. Verify remote relationship policy
12. Verify file relationship rejection
13. Verify UNC relationship rejection
14. Verify ZIP traversal rejection
15. Verify ZIP/resource limits
16. Convert basic fixture
17. Convert table fixture
18. Convert image fixture
19. Convert header/footer fixture
20. Convert mixed-section fixture
21. Convert hyperlink fixture
22. Convert complex fixture
23. Validate each PDF
24. Extract known text
25. Verify page counts
26. Verify page dimensions
27. Verify mixed orientation
28. Verify hyperlink annotations
29. Render PDFs with Poppler
30. Visually inspect representative pages
31. Test missing-font behavior
32. Test timeout cleanup
33. Test failure cleanup
34. Test two concurrent conversions
35. Verify private download headers
36. Run full Pest suite with Herd PHP 8.4.25
37. Run Pint
38. Run TypeScript
39. Run production build
40. Run tools cleanup
41. Verify routes
42. Verify ToolRegistry
43. Record exact new canonical baseline
44. Complete implementation record
```

---

# 170. Stop Condition

`WORD-TO-PDF-001` may only be marked complete when:

```text
DOCX security validation is operational
LibreOffice conversion is operational
per-operation profile isolation works
remote/local/UNC relationship risks are addressed
macro/active-content policy is enforced
real DOCX fixtures convert successfully
converted PDFs pass structural validation
normal text remains searchable
tables render correctly
images render correctly
headers/footers render correctly
page breaks work
page sizes are verified
mixed orientation works
hyperlink behavior is verified
concurrency is verified
resource limits are enforced
timeout/failure cleanup works
converted.pdf downloads securely
existing 149-test/798-assertion baseline remains green
new tests pass
Pint passes
TypeScript passes
production build passes
cleanup passes
routes are verified
ToolRegistry is enabled
new canonical baseline is recorded
implementation record is complete
```

Then STOP.

Do not begin another document tool automatically.