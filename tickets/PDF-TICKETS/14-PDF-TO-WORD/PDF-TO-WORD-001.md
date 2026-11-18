# PDF-TO-WORD-001 — Convert PDF to Editable Word Document

## Objective

Implement the next Benchly Labs PDF tool:

```text
PDF to Word
```

Public URL:

```text
/pdf/to-word
```

Convert PDFs into editable Microsoft Word documents:

```text
.docx
```

The tool must support:

```text
native/text PDFs
scanned/image PDFs
mixed PDFs
```

and reuse the OCR capability delivered by `OCR-PDF-001` when OCR is actually required.

Core flow:

```text
Upload PDF
→ inspect
→ classify document
→ extract native content and/or OCR scanned content
→ reconstruct editable document structure
→ generate DOCX
→ validate DOCX
→ verify representative content/layout
→ download converted.docx
```

The goal is NOT merely:

```text
PDF → extract text → dump text into Word
```

The result must be a genuinely useful editable Word document with reasonable preservation of document structure.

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

Current environment:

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
Poppler pdftoppm 26.07.0
MuPDF mutool 1.28.5
OCRmyPDF 17.13.0
Tesseract 5.5.3
English OCR
```

Current canonical regression baseline:

```text
139 tests passed
739 assertions

OCR-focused:
17 tests passed
118 assertions

Pint passed
TypeScript passed
Production build passed
Cleanup passed
```

---

# 2. Current Operational PDF Tools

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
```

This ticket adds:

```text
PDF to Word
```

Future ticket:

```text
WORD-TO-PDF-001
```

Do not implement Word to PDF here.

---

# 3. Product Definition

PDF to Word means:

> Convert content from a PDF into an editable `.docx` document while preserving useful document structure and layout as accurately as reasonably possible.

Expected editable elements may include:

```text
paragraphs
headings
lists
tables
images
page order
basic formatting
```

depending on the source PDF.

---

# 4. Important Technical Reality

PDF and Word represent documents very differently.

PDF describes:

```text
where visual objects appear on a page
```

Word describes:

```text
document structure
paragraph flow
styles
tables
sections
runs
images
```

Therefore:

```text
PDF → DOCX
```

is not a simple file-format rewrite.

It requires:

```text
content extraction
layout analysis
structure inference
DOCX reconstruction
```

The implementation must reflect this.

---

# 5. Do Not Fake Conversion

Do NOT implement:

```text
pdftotext source.pdf output.txt
→ insert entire text into Word
```

and call it PDF to Word.

Do NOT create:

```text
one screenshot per PDF page
→ insert screenshots into DOCX
```

and call that editable Word conversion.

Neither satisfies the product requirement.

---

# 6. Editable Requirement

A successful Word document should contain real Word structures where practical:

```text
Word paragraphs
Word text runs
Word tables
Word images
Word lists
Word headings/styles
```

not merely page screenshots.

---

# 7. Architecture Evaluation Gate

Before implementing conversion, evaluate available approaches.

At minimum evaluate:

```text
PyMuPDF / MuPDF structured extraction
pdf2docx
Poppler extraction capabilities
OCR-assisted reconstruction
direct custom DOCX reconstruction
LibreOffice capabilities
```

Also evaluate any mature narrowly relevant converter discovered during research.

Do not automatically install a library because its name contains:

```text
pdf2docx
```

Verify actual maintenance, quality, licensing, runtime and security first.

---

# 8. Evaluate PyMuPDF

Evaluate PyMuPDF for:

```text
text blocks
spans
font information
bounding boxes
images
drawings
page dimensions
reading order
structured dictionaries
table detection if supported
```

Determine whether it provides sufficient source-layout information for DOCX reconstruction.

Document:

```text
version
license
commercial deployment implications
relationship to MuPDF licensing
```

Do not assume the existing `mutool` installation automatically resolves PyMuPDF licensing/deployment questions.

---

# 9. Evaluate pdf2docx

Evaluate:

```text
conversion quality
maintenance status
Python compatibility
PyMuPDF dependency
python-docx dependency
table reconstruction
image extraction
paragraph reconstruction
multi-column behavior
page layout
licensing
security
commercial deployment
```

Test it against representative PDFs before selecting it.

Do not adopt it solely because it generates `.docx`.

---

# 10. Evaluate Poppler

Existing Poppler tools may help with:

```text
text extraction
layout inspection
image extraction
verification
```

Determine whether they are sufficient as primary conversion infrastructure.

Do not force Poppler into DOCX reconstruction if it does not provide enough semantic/layout information.

---

# 11. Evaluate LibreOffice

LibreOffice may be evaluated for:

```text
DOCX generation/conversion
```

but do not install or adopt it automatically.

Determine whether it actually solves:

```text
PDF → editable DOCX
```

with sufficient quality.

Do not confuse:

```text
DOCX → PDF
```

support with:

```text
PDF → DOCX
```

support.

---

# 12. Evaluate OCR Reuse

The existing OCR stack is:

```text
OCRmyPDF 17.13.0
Tesseract 5.5.3
English
```

Determine how PDF-to-Word should reuse this infrastructure for:

```text
image-only PDFs
mixed PDFs
```

Do NOT duplicate OCR implementation.

---

# 13. Architecture Decision Record

Before implementation document:

```text
Approaches evaluated:

PyMuPDF:
pdf2docx:
Poppler:
OCR-assisted reconstruction:
LibreOffice:
Custom reconstruction:
Other:

Chosen architecture:

Native PDF path:
Scanned PDF path:
Mixed PDF path:

DOCX generation mechanism:

Required runtimes:
Required binaries:
Required packages:

Versions:
Licenses:
Commercial deployment considerations:

Why selected:
Why alternatives rejected:
```

---

# 14. Dependency Gate

If the chosen architecture requires a new dependency not currently installed:

```text
STOP after evaluation.
```

Report:

```text
dependency
recommended version
runtime
license
why required
installation method
production requirement
```

Do not silently install new:

```text
Python packages
Composer packages
system binaries
LibreOffice
```

without resolving the architecture first.

After dependency approval/installation, resume the SAME ticket.

---

# 15. Input

Accept:

```text
exactly one PDF
```

Reuse existing PDF infrastructure.

---

# 16. PDF Validation

Reuse:

```text
ValidPdf
PdfInspector
ToolOperation
```

Validate:

```text
actual PDF
structural validity
page count
file size
encryption state
```

---

# 17. Encrypted PDF

Reject encrypted PDFs.

Message:

```text
This PDF is password protected. Unlock it before converting it to Word.
```

Surface:

```text
Unlock PDF
```

Do not implement password handling inside PDF to Word.

---

# 18. Source Classification

Reuse/generalize the document classification introduced for OCR.

Classify:

```text
native
image_only
mixed
```

Do not create an unrelated second classification implementation if OCR's existing analysis can safely be reused.

---

# 19. Native PDF Path

For:

```text
native
```

prefer extraction of existing:

```text
text
coordinates
font information
images
layout
```

Do not OCR native text unnecessarily.

---

# 20. Image-Only PDF Path

For:

```text
image_only
```

reuse OCR infrastructure.

Conceptually:

```text
source PDF
→ OCR/layout recognition
→ text + positions
→ structural reconstruction
→ DOCX
```

Do not require the user to manually run OCR PDF first.

PDF to Word should orchestrate the required OCR internally.

---

# 21. Mixed PDF Path

For:

```text
mixed
```

use:

```text
native extraction where usable
OCR where required
```

Avoid:

```text
duplicate text
double OCR
missing scanned sections
```

---

# 22. OCR Is an Internal Capability Here

The user flow remains:

```text
Upload PDF
→ Convert to Word
```

Do not make users perform:

```text
OCR PDF
→ download searchable.pdf
→ upload searchable.pdf
→ PDF to Word
```

The backend should reuse OCR capability automatically when needed.

---

# 23. OCR Language

For scanned content, initial guaranteed language:

```text
English
```

Use the existing server-controlled OCR language configuration.

Do not duplicate language configuration.

---

# 24. Future Language Support

Architecture must continue supporting additional OCR languages later.

Do not hard-code English inside conversion internals where existing OCR abstractions already support language configuration.

---

# 25. DOCX Output

Successful output:

```text
converted.docx
```

Correct MIME:

```text
application/vnd.openxmlformats-officedocument.wordprocessingml.document
```

---

# 26. DOCX Validity

A `.docx` file is an Open XML ZIP package.

Successful output must be:

```text
valid ZIP
valid DOCX package
required Open XML parts present
openable by compatible Word processors
```

Do not rely solely on file extension.

---

# 27. Required DOCX Structure

At minimum verify required package structures such as:

```text
[Content_Types].xml
_rels/.rels
word/document.xml
```

plus relevant relationships for:

```text
images
styles
numbering
```

when used.

Use an appropriate DOCX library/parser rather than hand-building XML unless architecture evaluation strongly justifies otherwise.

---

# 28. Paragraph Reconstruction

Attempt to infer paragraphs from:

```text
text blocks
line positions
line spacing
font changes
horizontal alignment
```

Do not create one paragraph per word.

Do not create one giant paragraph for the entire document.

---

# 29. Reading Order

Reading order is critical.

For normal single-column documents:

```text
top → bottom
left → right
```

should be preserved.

For multi-column documents:

```text
column order
```

must be considered.

Do not blindly sort every text span globally by:

```text
Y then X
```

without testing.

---

# 30. Multi-Column Layout

Evaluate representative:

```text
two-column PDF
```

Document conversion behavior.

The MVP should make a reasonable attempt.

Do not claim perfect newspaper/magazine reconstruction unless verified.

---

# 31. Headings

Where reasonable, infer headings using signals such as:

```text
font size
font weight
spacing
block position
```

Map to Word styles where confidence is sufficient:

```text
Heading 1
Heading 2
```

Do not aggressively classify ordinary text as headings.

If reliable heading inference is not possible with chosen architecture, preserve visual emphasis rather than invent semantic hierarchy.

---

# 32. Paragraph Formatting

Preserve where practical:

```text
bold
italic
font size
alignment
line breaks
```

Do not require exact font identity for MVP.

---

# 33. Fonts

Map source fonts to available Word fonts where practical.

If source font is unavailable:

```text
use a safe fallback
```

Do not embed arbitrary fonts extracted from PDFs without a deliberate licensing/security design.

---

# 34. Text Runs

Within a paragraph, preserve formatting changes using Word runs.

Example:

```text
Normal text + bold phrase + normal text
```

should not become three unrelated paragraphs.

---

# 35. Lists

Detect common:

```text
bulleted lists
numbered lists
```

where reliable.

Use Word numbering/list structures rather than literal bullet characters where practical.

---

# 36. Tables

Table reconstruction is important.

Evaluate available table-detection capability.

For recognizable tables, produce actual:

```text
Word table
```

rather than flattened text.

---

# 37. Table Requirements

Attempt to preserve:

```text
rows
columns
cell text
basic alignment
```

Do not require perfect:

```text
borders
merged cells
nested tables
complex shading
```

for initial MVP unless chosen converter already handles them reliably.

---

# 38. Table Fallback

If table structure cannot be confidently reconstructed:

```text
preserve readable content
```

rather than silently dropping it.

Document limitations.

---

# 39. Images

Extract and insert meaningful embedded images where practical.

Preserve:

```text
image order
approximate placement
aspect ratio
```

Do not stretch images.

---

# 40. Scanned Page Background

For scanned PDFs, do NOT insert:

```text
full-page scan image
+
same OCR text visibly underneath
```

creating duplicate visual content.

The DOCX must prioritize editable content.

---

# 41. Scanned Document Reconstruction

For image-only documents, use OCR output to create actual editable:

```text
paragraphs
tables where detectable
images where appropriate
```

The result may not visually match the scan perfectly.

That is acceptable.

The product goal here is:

```text
editability + useful layout
```

rather than pixel-perfect page preservation.

---

# 42. Native Images

If native PDF contains:

```text
logo
photo
diagram
```

attempt to preserve them.

Decorative PDF artifacts should not necessarily become separate Word images.

Use the chosen extraction/conversion engine intelligently.

---

# 43. Page Breaks

Preserve PDF page boundaries reasonably using Word:

```text
page breaks
```

where doing so improves correspondence.

Do not necessarily force every tiny PDF page into a separate Word page if architecture proves that harms editability, but default toward preserving source page sequence.

Document policy.

---

# 44. Page Size

Where practical, configure DOCX section dimensions based on source PDF:

```text
A4
Letter
other
```

Do not assume every PDF is A4.

---

# 45. Orientation

Preserve representative:

```text
portrait
landscape
```

orientation.

For documents that change orientation between pages, evaluate Word section-break support.

---

# 46. Headers and Footers

Attempt to detect repeated:

```text
headers
footers
page numbers
```

if chosen architecture supports it reliably.

Do not make this a blocker for MVP.

Document actual behavior.

---

# 47. Hyperlinks

Preserve hyperlinks where source extraction makes them available.

Verify with a representative fixture.

Do not claim preservation if the converter cannot reliably retain them.

---

# 48. Forms

PDF form fields are not expected to become Word form controls in MVP.

Preserve visible:

```text
labels
values
```

where possible.

Document:

```text
interactive PDF form controls are not reconstructed as Word form controls
```

unless actual implementation proves otherwise.

---

# 49. Annotations

Annotations/comments are not required to become Word comments.

Determine chosen converter behavior and document it.

Do not silently promise annotation preservation.

---

# 50. Metadata

Set safe DOCX metadata.

Do not blindly copy potentially sensitive PDF metadata into Word unless deliberate.

At minimum avoid adding:

```text
local paths
server usernames
temporary filenames
conversion engine commands
```

---

# 51. Macros

Output must be:

```text
.docx
```

not:

```text
.docm
```

Do not generate macros.

---

# 52. External Relationships

Do not create unsafe external relationships.

Images should normally be embedded.

Avoid DOCX relationships pointing to:

```text
local filesystem
temporary files
untrusted remote URLs
```

---

# 53. Two-Stage Flow

Reuse established architecture:

```text
GET /pdf/to-word
        ↓
POST /pdf/to-word/inspect
        ↓
PDF validation
        ↓
document classification
        ↓
private ToolOperation
        ↓
processing capability
        ↓
POST /pdf/to-word/process
        ↓
capability authorization
        ↓
conversion
        ↓
DOCX validation
        ↓
content verification
        ↓
ToolDownload
```

---

# 54. Inspection Response

Return safe metadata:

```text
filename
fileSize
pageCount
documentType
ocrRequired
language options if relevant
operationId
processingCapability
expiresAt
```

Do not expose physical paths.

---

# 55. Inspection UI

Native example:

```text
report.pdf
14 pages
3.8 MB

This PDF contains editable text that can be converted to Word.
```

Scanned example:

```text
scan.pdf
6 pages
8.1 MB

This PDF contains scanned pages. OCR will be used during conversion.
```

Mixed:

```text
document.pdf
10 pages
5.4 MB

This PDF contains both text and scanned content. OCR will be used where needed.
```

---

# 56. Processing Request

Accept controlled product data only:

```text
operation
processing capability
language if OCR required
```

Do not accept:

```text
Python arguments
layout-engine flags
DOCX XML
output path
OCR flags
font paths
binary paths
```

---

# 57. Service Boundary

Introduce a focused abstraction such as:

```text
PdfToWordConverter
```

Potential contract:

```php
interface PdfToWordConverter
{
    public function convert(
        string $input,
        string $output,
        PdfToWordOptions $options
    ): PdfToWordResult;
}
```

Use existing architecture patterns.

---

# 58. Conversion Action

Create:

```text
ConvertPdfToWord
```

Responsibilities:

1. authorize operation
2. verify capability
3. resolve controlled source
4. revalidate source
5. verify unencrypted
6. determine document type
7. resolve OCR requirements
8. validate language
9. enforce resource policy
10. invoke converter
11. validate DOCX
12. verify content
13. enforce output limits
14. finalize result
15. issue ToolDownload capability
16. return safe metadata

Keep controllers thin.

---

# 59. Converter Responsibilities

Engine implementation owns:

```text
runtime/binary availability
version diagnostics
native extraction
OCR integration where required
layout reconstruction
DOCX generation
process timeout
engine-specific failures
```

It does NOT own:

```text
HTTP
ToolOperation
capability authorization
download authorization
analytics
UI
```

---

# 60. OCR Reuse Boundary

Do not copy/paste the OCR command implementation into the PDF-to-Word converter.

Reuse:

```text
OCR processor
document classification
language configuration
resource policy
```

where appropriate.

Refactor shared OCR functionality if necessary.

All existing OCR tests must remain green.

---

# 61. Process Execution

External tools must use:

```text
Symfony Process
structured arguments
```

No shell interpolation.

---

# 62. Python

If Python is selected for conversion:

```text
Laravel remains source of truth.
```

Python acts only as:

```text
document-processing runtime
```

Do not create:

```text
FastAPI
Flask
separate API
Python web service
```

for MVP.

---

# 63. Python Bridge

If Laravel invokes a Python conversion script:

```text
inputs must be controlled paths
options must be allowlisted
output must be controlled path
result metadata should be structured
exit codes must be handled
stderr must not leak publicly
```

Prefer structured machine-readable result metadata where needed.

---

# 64. No Arbitrary Python

Never execute user-provided:

```text
Python
templates
scripts
expressions
```

---

# 65. Resource Limits

PDF-to-Word can be expensive.

Control:

```text
upload size
page count
timeout
temporary disk
image extraction
OCR rendering
output size
rate limit
```

---

# 66. Page Limit

Determine a safe synchronous page limit through benchmarking.

Introduce:

```text
PDF_TO_WORD_MAX_PAGES
```

if required.

Do not support effectively unlimited synchronous conversion.

---

# 67. Timeout

Introduce:

```text
PDF_TO_WORD_TIMEOUT
```

Determine real value from benchmarks.

Potential starting point:

```text
120 seconds
```

but do not blindly hard-code this.

---

# 68. Output Size

Introduce/reuse a controlled maximum output size.

A pathological conversion producing enormous DOCX output must fail safely.

---

# 69. Temporary Storage

Keep conversion files inside controlled private operation storage.

Conceptually:

```text
storage/app/private/tools/{uuid}/
├── input/
│   └── input-001.pdf
├── work/
│   └── conversion intermediates
└── output/
    └── converted.docx
```

Temporary intermediates must be cleaned.

---

# 70. Rate Limiting

PDF-to-Word should have a dedicated limiter if justified by CPU/memory cost.

Do not add Redis.

---

# 71. No Queue Yet

Keep MVP synchronous and bounded.

Do not introduce:

```text
Redis
queues
workers
```

unless benchmarking proves synchronous conversion infeasible.

If infeasible:

```text
document the blocker
```

rather than silently changing architecture.

---

# 72. DOCX Validation Service

Implement/reuse a focused validator.

Conceptually:

```text
DocxInspector
```

Responsibilities may include:

```text
ZIP validity
required package parts
relationship validity
document XML parseability
page/content metadata where practical
embedded media sanity
```

---

# 73. ZIP Safety

DOCX is ZIP-based.

When inspecting generated DOCX, defend against:

```text
zip slip
path traversal
zip bombs
unexpected huge decompression
malformed entries
```

Never extract arbitrary paths outside controlled temporary storage.

---

# 74. Required Package Parts

At minimum verify:

```text
[Content_Types].xml
_rels/.rels
word/document.xml
```

and package consistency.

---

# 75. XML Safety

When parsing generated Open XML:

```text
disable unsafe external entity behavior
do not resolve arbitrary external resources
```

Use safe XML parsing defaults/libraries.

---

# 76. Content Verification

A structurally valid DOCX with no useful content is not success.

Verify representative output contains expected:

```text
paragraph text
tables where expected
images where expected
```

depending on fixture.

---

# 77. Empty Conversion

If source contains visible content but converter produces effectively empty DOCX:

```text
fail conversion
```

Do not issue download.

---

# 78. Native Text Verification

For controlled native fixture containing:

```text
BENCHLY LABS PDF TO WORD TEST
```

the generated DOCX must contain that text in:

```text
word/document.xml
```

or through an appropriate DOCX parser.

---

# 79. OCR Verification

For controlled scanned fixture containing:

```text
BENCHLY LABS SCANNED WORD TEST
Invoice Number 48392
Total 127.50
```

the DOCX must contain useful recognized text.

---

# 80. Mixed Verification

Controlled mixed fixture should prove:

```text
native content survives
scanned content becomes editable text
```

---

# 81. Output Validation Before Download

Only issue ToolDownload after:

```text
conversion success
DOCX structural validation
content validation
resource validation
```

---

# 82. Atomic Failure

On:

```text
converter failure
OCR failure
timeout
invalid DOCX
empty DOCX
resource violation
```

there must be:

```text
no download capability
partial output removed
temporary files removed
safe public error
```

---

# 83. Download

Reuse:

```text
ToolDownload
```

Generalize safely if it currently assumes PDF/JPG/ZIP-only outputs.

Do not create a second download system.

---

# 84. Download Filename

Use:

```text
converted.docx
```

---

# 85. Download MIME

Use:

```text
application/vnd.openxmlformats-officedocument.wordprocessingml.document
```

Headers:

```text
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 86. UI — Initial

Use:

```text
PDF to Word

Convert PDF files into editable Word documents.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to {configured upload limit}
```

---

# 87. Native Inspection UI

Example:

```text
report.pdf
14 pages
3.8 MB

Ready to convert to Word.
```

---

# 88. Scanned Inspection UI

Example:

```text
scan.pdf
6 pages
8.1 MB

This PDF contains scanned pages. OCR will be used to make the text editable.
```

If language selection is available:

```text
Document language
English
```

---

# 89. Mixed Inspection UI

Example:

```text
document.pdf
10 pages
5.4 MB

This PDF contains both text and scanned pages. OCR will be used where needed.
```

---

# 90. Primary Action

Use:

```text
Convert to Word
```

---

# 91. Processing

Use:

```text
Converting your PDF to Word…
```

For scanned/mixed:

```text
Recognizing text and creating your Word document…
```

No fake percentage.

---

# 92. Result

Use:

```text
Your Word document is ready

14 pages converted

[ Download Word Document ]

Files are automatically deleted after 60 minutes.

[ Convert another PDF ]
```

Do not promise:

```text
perfect formatting
```

---

# 93. Conversion Notice

Supporting copy:

```text
Complex layouts, custom fonts and scanned documents may not match the original PDF exactly after conversion.
```

Keep it concise and non-alarming.

---

# 94. Reset

`Convert another PDF` clears:

```text
operation
capability
file metadata
document classification
OCR state
language
processing
errors
result
```

---

# 95. Error Messages

Invalid:

```text
This file does not appear to be a valid PDF.
```

Encrypted:

```text
This PDF is password protected. Unlock it before converting it to Word.
```

Timeout:

```text
This PDF took too long to convert.
```

No usable content:

```text
We couldn't extract enough usable content from this PDF to create a Word document.
```

Generic:

```text
We couldn't convert this PDF to Word. Please try again.
```

Never expose:

```text
Python traceback
library stack trace
binary stderr
temporary paths
```

---

# 96. Accessibility

Ensure:

```text
upload accessible
language control labelled
errors announced
processing state announced
download button labelled
keyboard flow correct
focus management sensible
```

---

# 97. Responsive UI

Verify:

```text
mobile
tablet
desktop
```

Do not redesign Benchly Labs.

---

# 98. Ads

Preserve:

```text
tool-top
tool-result
content-inline
```

Ads must not interrupt:

```text
conversion controls
OCR language
processing
download
```

---

# 99. SEO

Suggested:

```text
PDF to Word Converter | Convert PDF to DOCX | Benchly Labs
```

Description:

```text
Convert PDF files into editable Word documents online, including scanned PDFs with OCR.
```

---

# 100. Supporting Content

Use:

```text
How to convert PDF to Word

1. Upload your PDF.
2. Benchly Labs detects whether OCR is needed.
3. Select Convert to Word.
4. Download the editable DOCX file.
```

---

# 101. Explain Scanned PDFs

Use concise copy:

```text
Scanned PDFs contain images rather than editable text. Benchly Labs can use OCR during conversion to recognize the text and place it into the Word document.
```

---

# 102. Related Tools

Use ToolRegistry.

Relevant:

```text
OCR PDF
Unlock PDF
PDF to JPG
Compress PDF
```

Do not add Word to PDF as operational until implemented.

---

# 103. Analytics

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
tool = pdf-to-word
page_count
document_type
ocr_required
language
duration
converter
```

Do not send:

```text
document text
filename
table contents
image contents
physical paths
```

---

# 104. Logging

Safe:

```text
operation ID
page count
document type
OCR required
language
converter
duration
failure category
output bytes
```

Do not log extracted document text.

---

# 105. Security — Hostile PDF

Treat PDFs as hostile input.

Conversion runs only against:

```text
validated controlled source
controlled output
allowlisted options
bounded process
private storage
```

---

# 106. Security — DOCX

Generated DOCX must not contain:

```text
macros
server paths
temporary paths
external local-file relationships
unexpected executable content
```

---

# 107. Security — Images

If images are extracted:

```text
validate formats
validate dimensions
bound decompression/pixel cost
use controlled filenames
```

Do not trust PDF image metadata blindly.

---

# 108. Security — Hyperlinks

If hyperlinks are preserved:

```text
do not execute/fetch them
```

They may remain document relationships if safely represented.

Do not resolve URLs server-side merely to preserve a link.

---

# 109. Tests — Inspection

Test:

```text
native PDF
image-only PDF
mixed PDF
encrypted PDF
invalid PDF
oversized PDF
```

---

# 110. Tests — Classification

Verify:

```text
native
image_only
mixed
```

using controlled fixtures.

Reuse OCR classification where possible.

---

# 111. Tests — Native Conversion

Fixture includes:

```text
heading
paragraph
bold phrase
list
image
```

Verify generated DOCX contains useful equivalents.

---

# 112. Tests — Scanned Conversion

Fixture must be genuinely image-only.

Before conversion:

```text
no meaningful native text
```

After conversion:

```text
DOCX contains recognized editable text
```

---

# 113. Tests — Mixed Conversion

Fixture:

```text
page 1 native
page 2 scanned
```

Verify both appear in DOCX.

---

# 114. Tests — Paragraphs

Verify multiple source paragraphs do not collapse into:

```text
one giant paragraph
```

and are not split:

```text
one word per paragraph
```

---

# 115. Tests — Reading Order

Use fixture with clearly ordered blocks.

Verify resulting text order.

---

# 116. Tests — Heading

If heading inference implemented:

```text
known heading
```

should become heading style or appropriately emphasized paragraph according to actual policy.

---

# 117. Tests — Formatting

Verify representative:

```text
bold
italic
font-size distinction
alignment
```

where chosen architecture supports them.

---

# 118. Tests — List

Use:

```text
• First
• Second
• Third
```

Verify useful list structure/order.

---

# 119. Tests — Table

Controlled table:

```text
Product | Qty | Price
A       | 2   | 10
B       | 1   | 20
```

Verify DOCX contains:

```text
table
3 rows
3 columns
expected cell text
```

if table reconstruction is part of chosen architecture.

---

# 120. Tests — Image

Verify representative source image appears as an embedded DOCX media relationship.

Check:

```text
aspect ratio
non-empty media
relationship validity
```

---

# 121. Tests — Page Order

Use distinguishable pages:

```text
PAGE ONE
PAGE TWO
PAGE THREE
```

Verify order.

---

# 122. Tests — Orientation

Test representative:

```text
portrait
landscape
```

and document behavior.

---

# 123. Tests — Hyperlinks

If preservation supported, verify representative hyperlink survives as a valid Word hyperlink relationship.

---

# 124. Tests — DOCX Validity

Verify:

```text
valid ZIP
[Content_Types].xml
_rels/.rels
word/document.xml
parseable XML
relationships valid
```

---

# 125. Tests — Empty DOCX

Simulate converter producing structurally valid but content-empty DOCX.

Expected:

```text
failure
no download
```

---

# 126. Tests — Malformed DOCX

Reject:

```text
invalid ZIP
missing document.xml
broken XML
invalid package
```

---

# 127. Tests — Timeout

Expected:

```text
process terminated
partial output removed
work files cleaned
no download
safe error
```

---

# 128. Tests — Converter Failure

Simulate:

```text
non-zero exit
runtime missing
dependency missing
OCR failure
malformed output
```

---

# 129. Tests — Capability

Verify:

```text
valid
invalid
expired
cross-operation
malformed UUID
UUID alone insufficient
```

---

# 130. Tests — Rate Limit

Verify processing endpoint limiter.

---

# 131. Tests — Download

Verify:

```text
filename = converted.docx

Content-Type =
application/vnd.openxmlformats-officedocument.wordprocessingml.document

Cache-Control =
private, no-store

X-Content-Type-Options =
nosniff
```

---

# 132. Real Native Fixture

Create a representative native PDF containing:

```text
BENCHLY LABS PDF TO WORD TEST

Heading

Paragraph with bold and italic content.

• Item one
• Item two

Simple table

Embedded image
```

Verify source truly contains native text.

---

# 133. Real Scanned Fixture

Create a genuinely image-only PDF containing:

```text
BENCHLY LABS SCANNED WORD TEST

Invoice Number: 48392

Customer: Example Company

Total: 127.50
```

Verify no meaningful native text exists before conversion.

---

# 134. Real Mixed Fixture

Create:

```text
Page 1 → native PDF content
Page 2 → scanned content
```

Verify both conversion paths in one operation.

---

# 135. Real Table Fixture

Use a clean table with known:

```text
rows
columns
cell values
```

Verify reconstruction quality.

---

# 136. Real Multi-Column Fixture

Use:

```text
two-column page
```

Verify reading order.

Document limitations if reconstruction is imperfect.

---

# 137. Real Conversion Verification

For native fixture record:

```text
source pages
DOCX size
paragraph count
table count
image count
conversion duration
```

For scanned fixture:

```text
source pages
OCR used
recognized known phrase
recognized numeric content
DOCX size
conversion duration
```

For mixed:

```text
source pages
native pages
OCR pages
DOCX content verification
duration
```

---

# 138. Word Compatibility

Where available, validate generated `.docx` using a compatible Word processor.

Potential:

```text
Microsoft Word
LibreOffice Writer
```

Do not install LibreOffice solely for QA without approval.

Structural Open XML verification remains mandatory regardless.

If actual Word/Writer opening cannot be automated:

```text
manual application-open QA: pending
```

---

# 139. DOCX Visual Inspection

If a suitable installed renderer/application exists, visually inspect representative generated DOCX.

If unavailable:

```text
record visual DOCX application QA as pending
```

Do not claim it passed.

---

# 140. Quality Standard

The MVP does not require pixel-perfect conversion.

It DOES require:

```text
editable text
reasonable reading order
useful paragraphs
usable tables where detected
preserved meaningful images
valid DOCX
```

A result that merely contains all words but is practically unusable does not satisfy the ticket.

---

# 141. Quality Limitations

Document known limitations for:

```text
complex magazines
multi-column layouts
advanced forms
annotations
rare fonts
complex vector artwork
nested tables
handwriting
very poor scans
```

Do not hide limitations.

---

# 142. No AI Reconstruction

Do not add an LLM to infer document structure.

Use deterministic document-processing/layout tools for MVP.

---

# 143. No Cloud Conversion API

Do not send user PDFs to:

```text
Adobe API
Google API
Microsoft API
CloudConvert
third-party conversion services
```

for MVP.

Processing remains Benchly Labs-controlled.

---

# 144. No Database Persistence

Do not persist:

```text
PDF content
DOCX content
OCR text
```

in PostgreSQL.

---

# 145. Cleanup

Reuse:

```text
php artisan tools:cleanup
```

All:

```text
source
work files
OCR intermediates
extracted images
generated DOCX
```

must follow the controlled temporary lifecycle.

---

# 146. Ticket Files

Create:

```text
tickets/14-PDF-TO-WORD/PDF-TO-WORD-001.md
```

Implementation record:

```text
tickets/14-PDF-TO-WORD/PDF-TO-WORD-001-IMPLEMENTATION.md
```

---

# 147. Completion Report — Architecture

Report:

```text
PyMuPDF evaluation:
pdf2docx evaluation:
Poppler evaluation:
OCR reuse:
LibreOffice evaluation:
Custom reconstruction evaluation:

Chosen architecture:

Native path:
Scanned path:
Mixed path:
DOCX generation:
```

---

# 148. Completion Report — Dependencies

Report exact:

```text
Python:
PyMuPDF:
pdf2docx:
python-docx:
OCRmyPDF:
Tesseract:
qpdf:
Poppler:
MuPDF:
Other:

System dependencies added:
Python packages added:
Composer packages added:
NPM packages added:
```

Only report actual dependencies.

---

# 149. Completion Report — Licensing

Report factual licensing/deployment implications of any newly introduced library.

Pay particular attention to any dependency involving:

```text
MuPDF
PyMuPDF
```

Do not assume existing MuPDF deployment approval automatically covers a separate library/package.

---

# 150. Completion Report — Resource Policy

Report:

```text
Upload limit:
Max pages:
Timeout:
Output limit:
Temporary storage policy:
Rate limit:
OCR limits:
Image limits:
```

---

# 151. Completion Report — Reconstruction

Report actual behavior:

```text
Paragraphs:
Headings:
Bold:
Italic:
Lists:
Tables:
Images:
Reading order:
Multi-column:
Page breaks:
Page size:
Orientation:
Headers:
Footers:
Hyperlinks:
Forms:
Annotations:
Metadata:
Fonts:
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

# 152. Completion Report — Real Verification

Report:

```text
Native fixture:
- pages
- paragraphs
- tables
- images
- known text
- duration

Scanned fixture:
- pages
- OCR used
- known text
- numeric recognition
- duration

Mixed fixture:
- pages
- native content
- OCR content
- duration

Table fixture:
Multi-column fixture:
```

---

# 153. Completion Report — Backend

Report:

```text
inspection
classification reuse
OCR reuse
conversion action
converter
DOCX validation
content verification
ToolDownload
cleanup
rate limiting
```

---

# 154. Completion Report — Frontend

Report:

```text
upload
inspection
native state
scanned state
mixed state
language
processing
result
download
reset
responsive
accessibility
```

---

# 155. Completion Report — Verification

Report exact:

```text
PHP:
qpdf:
Poppler:
MuPDF:
OCRmyPDF:
Tesseract:
PDF-to-Word converter:

Tests:
Assertions:
PDF-to-Word-focused tests:
PDF-to-Word-focused assertions:

Pint:
TypeScript:
Production build:
Cleanup:
Routes:
ToolRegistry:
DOCX structural verification:
DOCX content verification:
Application-open QA:
Browser QA:
```

---

# 156. Regression Baseline

Current canonical baseline:

```text
139 tests
739 assertions
```

All existing tests must remain green.

Record the new canonical baseline.

---

# 157. Verification Commands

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

Also verify all actual conversion/OCR dependency versions.

---

# 158. ToolRegistry

Only after conversion is operational and verified:

```text
enable PDF to Word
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

# 159. Browser QA

If controllable browser exists, verify:

```text
native upload
scanned upload
mixed upload
inspection
OCR language
conversion
processing
download
reset
encrypted PDF
errors
desktop
mobile
keyboard
ads
console
```

If unavailable:

```text
Browser interaction QA: pending
```

---

# 160. Acceptance Criteria

PDF-TO-WORD-001 is complete only when:

1. Conversion architecture is evaluated first.
2. PyMuPDF is evaluated.
3. pdf2docx is evaluated.
4. Poppler is evaluated.
5. OCR reuse is evaluated.
6. LibreOffice is evaluated.
7. Chosen architecture is documented.
8. New dependencies are documented.
9. Versions are verified.
10. Licensing/deployment implications are documented.
11. `/pdf/to-word` is operational.
12. Exactly one PDF is accepted.
13. Existing PDF validation is reused.
14. Invalid PDFs are rejected.
15. Encrypted PDFs are rejected.
16. Source remains private.
17. Source is never modified.
18. Native PDFs are classified.
19. Image-only PDFs are classified.
20. Mixed PDFs are classified.
21. Native PDFs are not unnecessarily OCRed.
22. Image-only PDFs automatically use OCR.
23. Mixed PDFs use OCR only where appropriate.
24. User does not need to run OCR manually first.
25. Existing OCR capability is reused rather than duplicated.
26. English OCR remains supported.
27. Browser cannot submit arbitrary OCR flags.
28. Browser cannot submit arbitrary converter flags.
29. Browser cannot submit arbitrary executable paths.
30. Browser cannot submit output paths.
31. Conversion is resource bounded.
32. Timeout exists.
33. Page/resource limit exists or absence is justified.
34. Rate limiting exists.
35. Output size is bounded.
36. Temporary storage is controlled.
37. No Redis is added.
38. No queues are added.
39. No database persistence is added.
40. No external cloud conversion API is used.
41. Output is actual `.docx`.
42. Output is valid ZIP/Open XML.
43. Required DOCX parts exist.
44. XML is parseable.
45. DOCX contains useful editable content.
46. Native text is preserved as editable text.
47. Scanned text becomes editable text.
48. Mixed content is handled.
49. Paragraph structure is reconstructed reasonably.
50. Reading order is useful.
51. Representative formatting is preserved where supported.
52. Lists are addressed.
53. Tables are reconstructed where supported.
54. Images are preserved where supported.
55. Images preserve aspect ratio.
56. Page order is preserved.
57. Page breaks are addressed.
58. Page size/orientation behavior is documented.
59. Multi-column behavior is tested.
60. Hyperlink behavior is tested/documented.
61. Form behavior is documented.
62. Annotation behavior is documented.
63. Metadata behavior is documented.
64. No macros are generated.
65. Unsafe external relationships are not generated.
66. Server paths do not appear in DOCX.
67. Temporary paths do not appear in DOCX.
68. Empty conversion is rejected.
69. Malformed DOCX is rejected.
70. Partial output is removed on failure.
71. Work files are cleaned.
72. No download capability exists after failure.
73. ToolDownload is reused.
74. Filename is `converted.docx`.
75. MIME is correct.
76. Download is private/no-store.
77. `nosniff` is enabled.
78. UI supports upload.
79. UI supports native inspection state.
80. UI supports scanned inspection state.
81. UI supports mixed inspection state.
82. UI explains OCR when needed.
83. UI has processing state.
84. UI has result state.
85. UI has download.
86. UI has reset.
87. UI does not promise perfect formatting.
88. UI is responsive.
89. UI is accessible.
90. Ads remain separated from controls.
91. Analytics contain no document content.
92. Logs contain no extracted document content.
93. Real native fixture is converted.
94. Real scanned fixture is converted.
95. Real mixed fixture is converted.
96. Known native text is verified in DOCX.
97. Known scanned text is verified in DOCX.
98. Numeric OCR content is verified.
99. Representative table is verified.
100. Representative image is verified.
101. Reading order is verified.
102. Multi-column fixture is tested.
103. DOCX structural validation passes.
104. DOCX content validation passes.
105. External processes use structured arguments.
106. Shell interpolation is not used.
107. Existing 139-test/739-assertion baseline remains green.
108. New tests pass.
109. Pint passes.
110. TypeScript passes.
111. Production build passes.
112. Cleanup passes.
113. Routes are verified.
114. ToolRegistry is enabled.
115. New canonical baseline is recorded.
116. Implementation record is complete.
117. Application-open QA status is truthful.
118. Browser QA status is truthful.

---

# 161. Do Not Do

Do NOT:

```text
dump pdftotext output into one Word paragraph
put screenshots of every page into Word and call it editable
OCR every native PDF unnecessarily
duplicate the OCR architecture
require user to run OCR PDF first
implement Word to PDF
add an LLM
use a cloud conversion API
persist document content
add Redis
add queues
add workers
generate macros
create unsafe external relationships
expose converter flags
expose Python execution
expose OCR flags
claim pixel-perfect conversion
claim perfect table reconstruction
claim perfect multi-column conversion
claim perfect font preservation
claim application-open QA passed when unavailable
claim browser QA passed when unavailable
```

---

# 162. Expected Architecture

```text
GET /pdf/to-word
        │
        ▼
PDF to Word UI
        │
        ▼
POST /pdf/to-word/inspect
        │
        ▼
Shared PDF Validation
        │
        ├── valid
        ├── unencrypted
        ├── page count
        └── file size
        │
        ▼
Shared Document Classification
        │
        ├── native
        ├── image_only
        └── mixed
        │
        ▼
Private ToolOperation
        │
        ▼
Processing Capability
        │
        ▼
POST /pdf/to-word/process
        │
        ▼
Capability Authorization
        │
        ▼
Resource Policy
        │
        ├── timeout
        ├── page limit
        ├── output limit
        ├── temp-storage policy
        └── rate limit
        │
        ▼
ConvertPdfToWord
        │
        ▼
PdfToWordConverter
        │
        ├──────── Native PDF
        │              │
        │              ▼
        │       Structured Extraction
        │
        ├──────── Image-only PDF
        │              │
        │              ▼
        │       Existing OCR Capability
        │
        └──────── Mixed PDF
                       │
                       ▼
              Native + OCR Extraction
                       │
                       ▼
              Layout Reconstruction
                       │
                       ▼
                 DOCX Generation
                       │
                       ▼
                 converted.docx
                       │
                       ▼
                 DocxInspector
                       │
             ┌─────────┴──────────┐
             │                    │
             ▼                    ▼
      Structural Validation  Content Validation
             │                    │
             └─────────┬──────────┘
                       ▼
                  ToolDownload
                       │
                       ▼
                 converted.docx
```

---

# 163. Dependency Blocker Rule

If the architecture evaluation selects an unavailable dependency:

```text
1. Complete evaluation.
2. Select the recommended architecture.
3. Record exact dependency.
4. Record recommended version.
5. Record licensing implications.
6. Record installation method.
7. Record production deployment requirement.
8. STOP.
```

Do not replace the selected architecture with a knowingly inferior text-dump implementation merely to finish the ticket.

After dependency approval/installation:

```text
resume PDF-TO-WORD-001
```

Do not create another ticket.

---

# 164. Final Verification Sequence

Before claiming completion:

```text
1. Verify converter runtime/version
2. Verify OCR dependencies
3. Verify native fixture
4. Verify scanned fixture is genuinely image-only
5. Verify mixed fixture
6. Convert native fixture
7. Convert scanned fixture
8. Convert mixed fixture
9. Validate all DOCX packages
10. Verify known native text
11. Verify known scanned text
12. Verify numeric OCR text
13. Verify paragraph structure
14. Verify reading order
15. Verify table
16. Verify image
17. Verify page order
18. Verify orientation behavior
19. Test multi-column fixture
20. Test hyperlink behavior
21. Inspect DOCX for unsafe relationships
22. Inspect DOCX for server/temp paths
23. Verify no macros
24. Verify timeout cleanup
25. Verify failure cleanup
26. Verify download headers
27. Run full Pest suite with Herd PHP 8.4.25
28. Run Pint
29. Run TypeScript
30. Run production build
31. Run tools cleanup
32. Verify routes
33. Verify ToolRegistry
34. Record exact new canonical baseline
35. Complete implementation record
```

---

# 165. Stop Condition

PDF-TO-WORD-001 may only be marked complete when:

```text
architecture evaluation is complete
chosen converter is verified
dependency versions are recorded
licensing implications are documented
native PDF conversion works
scanned PDF conversion works
mixed PDF conversion works
existing OCR is reused
real editable text exists in DOCX
paragraph reconstruction is useful
reading order is useful
representative table behavior is verified
representative image behavior is verified
DOCX is structurally valid
DOCX content validation passes
empty conversions are rejected
resource limits are enforced
failure cleanup works
converted.docx downloads securely
existing 139-test/739-assertion baseline remains green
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

Do not begin:

```text
WORD-TO-PDF-001
```

automatically.
