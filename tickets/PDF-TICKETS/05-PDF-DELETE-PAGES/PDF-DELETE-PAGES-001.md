# PDF-DELETE-PAGES-001 — Delete PDF Pages

## Objective

Implement the next operational Benchly Labs PDF tool:

```text
Delete PDF Pages
```

Public URL:

```text
/pdf/delete-pages
```

The tool allows an anonymous user to upload one PDF, specify pages or page ranges to remove, and download a new PDF containing all remaining pages.

Example:

```text
Source:
10 pages

Delete:
2,4-6

Result:
Pages 1,3,7,8,9,10
```

The implementation MUST build directly on:

```text
FOUNDATION-001
PDF-CORE-001
PDF-MERGE-001
PDF-SPLIT-001
PDF-ROTATE-001
```

Reuse the existing secure PDF architecture.

Do NOT create another upload, inspection, operation, page parsing, capability, qpdf execution, download, or cleanup architecture.

---

# 1. Current Baseline

Project root:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local:

```text
http://benchlylabs.test
```

Current relevant environment:

```text
qpdf 12.4.2
upload_max_filesize=50M
post_max_size=128M
PHP ZIP available
```

Current verified test baseline:

```text
71 tests
295 assertions
```

Existing production-capable functionality includes:

- Merge PDF
- Split PDF
- Rotate PDF
- structural PDF validation
- encrypted PDF detection
- source inspection
- page count inspection
- shared page parser
- secure two-stage processing
- hashed processing capabilities
- operation expiration
- private temporary storage
- qpdf processing
- controlled outputs
- output integrity validation
- capability downloads
- cleanup
- rate limiting
- safe analytics/logging

Inspect existing code before implementation.

---

# 2. Scope

Implement:

```text
Delete PDF Pages
```

One source PDF produces:

```text
one output PDF
```

User specifies pages to remove.

All pages not selected for deletion remain in their original order.

---

# 3. Example

Given:

```text
Source:
8 pages
```

Delete:

```text
2,5-7
```

Remaining pages:

```text
1,3,4,8
```

Result:

```text
pages-removed.pdf
```

with:

```text
4 pages
```

---

# 4. Core Design Principle

Do NOT implement deletion by passing arbitrary exclusion syntax to qpdf.

Instead:

```text
Source page count
        +
Normalized pages to delete
        ↓
Compute remaining pages server-side
        ↓
Pass controlled remaining-page selection to QpdfProcessor
```

Example:

```text
Total pages:
10

Delete:
2,4-6

Normalized delete set:
2,4,5,6

Remaining:
1,3,7,8,9,10
```

The backend controls the final page selection.

---

# 5. Explicit Non-Scope

Do NOT implement:

- visual thumbnails
- PDF.js
- graphical page selection
- drag-and-drop pages
- page reordering
- page rotation
- page extraction as a separate mode
- compression
- OCR
- annotations
- password entry
- arbitrary PDF editing
- authentication
- database persistence
- queues
- Redis
- Cloudflare R2
- Ghostscript
- ImageMagick
- LibreOffice

This ticket does one thing:

```text
Remove selected pages.
```

---

# 6. Source Rules

Accept:

```text
exactly one PDF
```

Maximum size comes from:

```text
TOOLS_MAX_UPLOAD_SIZE_MB
```

Current default:

```text
50 MB
```

Do not introduce another upload-size configuration.

---

# 7. Encrypted PDFs

Password-protected PDFs are not supported by Delete Pages MVP.

Reject during inspection.

User-safe error:

```text
This PDF is password protected. Unlock it before deleting pages.
```

Do not request passwords.

---

# 8. Minimum Source Page Count

A PDF containing only:

```text
1 page
```

cannot have its only page deleted because a valid result must contain at least one page.

The tool may still inspect the PDF successfully, but the UI should communicate that there are no removable pages if deletion would leave an empty document.

Prefer disabling processing with a clear explanation.

Do not attempt to create a zero-page PDF.

---

# 9. Workflow

Reuse the established two-stage architecture:

```text
GET /pdf/delete-pages
        ↓
Select PDF
        ↓
POST inspection
        ↓
Validate PDF
        ↓
Private ToolOperation
        ↓
Inspect page count
        ↓
Return safe metadata + processing capability
        ↓
User enters pages to delete
        ↓
POST process
        ↓
Authorize capability
        ↓
Parse deletion selection
        ↓
Compute remaining pages
        ↓
qpdf
        ↓
Validate result
        ↓
Secure download capability
        ↓
Download pages-removed.pdf
```

Do not upload the source twice.

---

# 10. Stage 1 — Inspection

Reuse the generic single-PDF inspection infrastructure established by Split/Rotate.

Stage 1 must provide:

```text
filename
file size
page count
operation identifier
processing capability
expiration
```

Only return safe metadata.

Do NOT return:

- storage paths
- physical filenames
- capability hash
- metadata path
- qpdf information

---

# 11. Shared Inspection

If Split and Rotate still contain duplicated single-PDF inspection code, this ticket may perform a narrowly scoped extraction into a reusable service/action.

Do not perform a large refactor.

The desired shared concept is:

```text
Upload one PDF
→ validate
→ reject encryption
→ create private operation
→ inspect
→ issue processing capability
```

Delete Pages should consume that existing behavior.

---

# 12. Processing Authorization

Stage 2 MUST require the existing processing capability.

Operation UUID alone remains insufficient.

Continue enforcing:

- cryptographically secure capability
- operation-specific authorization
- expiration
- hashed storage
- timing-safe verification where applicable
- no capability logging
- no analytics leakage

Do not weaken this architecture.

---

# 13. Routes

Keep:

```text
GET /pdf/delete-pages
```

Add processing routes following current conventions.

Expected equivalent:

```text
POST /pdf/delete-pages/inspect
POST /pdf/delete-pages/process
```

Apply existing:

```text
tools
```

rate limiting.

---

# 14. Actions

Create:

```text
DeletePdfPages
```

or equivalent.

Suggested:

```text
app/Actions/Tools/Pdf/DeletePdfPages.php
```

Responsibilities:

1. authorize operation
2. ensure operation not expired
3. locate controlled source
4. obtain authoritative source page count
5. parse pages to delete
6. normalize delete selection
7. calculate remaining pages
8. ensure at least one page remains
9. mark operation processing
10. invoke QpdfProcessor
11. validate output
12. verify output page count
13. complete operation
14. issue secure download capability
15. return safe result metadata

---

# 15. Controllers

Controllers remain thin.

Potential:

```text
DeletePdfPagesInspectionController
DeletePdfPagesController
```

or project-equivalent naming.

Controllers must NOT:

- parse page ranges
- calculate complements
- build qpdf arguments
- manipulate paths
- generate capability hashes
- implement operation lifecycle manually

---

# 16. Page Parser

Reuse the parser from:

```text
PDF-SPLIT-001
```

and already reused by:

```text
PDF-ROTATE-001
```

Do NOT create:

```text
DeletePageParser
```

for identical syntax.

Supported input:

```text
1
1-5
1,3,5
1,3-5,8
```

---

# 17. Page Selection Security

Continue rejecting:

```text
0
-1
abc
1-z
8-3
../
--option
1;
arbitrary qpdf syntax
```

Raw user input must never reach qpdf.

---

# 18. Page Bounds

All pages selected for deletion must satisfy:

```text
1 <= page <= sourcePageCount
```

Example:

```text
Source:
12 pages

Delete:
13
```

Reject:

```text
Page 13 does not exist. This PDF has 12 pages.
```

---

# 19. Duplicate Selection

Normalize duplicates.

Input:

```text
2,2,3,3
```

Delete:

```text
2,3
```

Do not process duplicate page numbers.

---

# 20. Overlapping Ranges

Normalize overlapping ranges.

Input:

```text
2-5,4-8
```

Delete:

```text
2-8
```

or equivalent normalized set.

Do not accidentally apply deletion semantics twice.

---

# 21. Complement Calculation

Introduce a clean domain/service method for computing remaining pages.

Conceptually:

```text
remainingPages(
    totalPageCount,
    pagesToDelete
)
```

Example:

```text
total = 10
delete = [2,4,5,6]
```

returns:

```text
[1,3,7,8,9,10]
```

This calculation must happen server-side.

---

# 22. Complement Invariants

The computed remaining set must satisfy:

```text
every page >= 1
every page <= source page count
unique pages
ascending source order
no deleted page present
```

The output must preserve original source ordering.

---

# 23. Delete All Protection

The operation MUST reject deletion of every source page.

Example:

```text
Source:
5 pages

Delete:
1-5
```

Reject before qpdf.

User-safe error:

```text
You must keep at least one page in the PDF.
```

Do not rely on qpdf to reject it.

---

# 24. Delete All Through Complex Selection

Protection must also work for logically complete selections.

Example:

```text
Source:
5 pages

Delete:
1-2,3,4-5
```

This is still:

```text
all pages
```

Reject.

Do not only check whether the raw input equals:

```text
1-5
```

Use the normalized page set.

---

# 25. Single Remaining Page

This is valid.

Example:

```text
Source:
5 pages

Delete:
1-4
```

Result:

```text
page 5 only
```

Output:

```text
1-page PDF
```

Do not require at least two remaining pages.

---

# 26. Empty Selection

Reject:

```text
empty
```

or whitespace-only page selection.

User-safe error:

```text
Enter at least one page to delete.
```

Do not interpret empty selection as:

```text
delete nothing
```

---

# 27. qpdf Strategy

Deletion should be implemented as controlled extraction of the complement.

Conceptually:

```text
source.pdf
+
remaining pages
→
result.pdf
```

Do not add a separate unsafe "delete" shell abstraction if qpdf's existing page-selection functionality already supports the required operation.

---

# 28. Reuse Existing qpdf Page Extraction

PDF-SPLIT-001 already implemented page extraction.

Reuse that processor capability where appropriate.

The operation:

```text
Extract pages:
1,3,7-10
```

and:

```text
Delete pages:
2,4-6
```

are technically equivalent once the complement is computed.

Therefore:

```text
DeletePdfPages
```

should preferably compute the remaining pages and call the existing controlled extraction method.

Do NOT duplicate qpdf page composition logic.

---

# 29. QpdfProcessor

Only modify QpdfProcessor if genuinely required.

Preferred architecture:

```text
DeletePdfPages
    ↓
compute remaining pages
    ↓
existing QpdfProcessor page extraction
```

rather than:

```text
new qpdf deletion implementation
```

---

# 30. Controlled Input

Source remains under the private operation:

```text
storage/app/private/tools/{uuid}/input/
```

with controlled physical filename.

Original filename remains display metadata only.

---

# 31. Controlled Output

Physical output:

```text
storage/app/private/tools/{uuid}/output/result.pdf
```

Public download filename:

```text
pages-removed.pdf
```

Do not let client input control either path.

---

# 32. Output Validation

After processing verify:

1. output exists
2. output is non-empty
3. output is structurally valid PDF
4. output is not unexpectedly encrypted
5. output page count is correct
6. output is inside controlled operation storage

Only then complete the operation.

---

# 33. Page Count Integrity

Calculate:

```text
expectedOutputPages =
sourcePageCount - uniqueDeletedPageCount
```

Example:

```text
source = 10
delete = 2,4-6
unique deleted = 4

expected result = 6 pages
```

Result must contain:

```text
6 pages
```

If not:

```text
operation fails
```

No download capability should be returned.

---

# 34. Page Content Integrity

Page count alone does not prove the correct pages survived.

Use real qpdf integration fixtures with distinguishable pages.

Example source:

```text
PAGE 1
PAGE 2
PAGE 3
PAGE 4
PAGE 5
```

Delete:

```text
2,4
```

Expected output order/content:

```text
PAGE 1
PAGE 3
PAGE 5
```

Verify where practical.

---

# 35. Page Order

Delete Pages MUST preserve original ordering.

Never sort based on user deletion input in a way that changes surviving page order.

Example:

```text
Delete input:
8,2,5
```

Remaining pages still follow:

```text
1,3,4,6,7,9...
```

source order.

---

# 36. Processing Timeout

Continue using:

```text
PDF_PROCESS_TIMEOUT=30
```

Do not add another timeout.

---

# 37. Failure Handling

If qpdf:

- is unavailable
- times out
- returns failure
- creates no output
- creates empty output
- creates invalid output
- creates wrong page count

then:

- operation fails safely
- partial output is not exposed
- no download capability generated
- output cleaned where appropriate
- safe diagnostic logged
- TTL cleanup remains backstop

---

# 38. Result Response

Return safe result data equivalent to:

```text
downloadUrl
filename
fileSize
pageCount
deletedPageCount
expiresAt
```

Do NOT return:

- physical paths
- qpdf command
- qpdf executable
- capability hash
- operation metadata path
- raw normalized filesystem information

---

# 39. Download

Reuse existing:

```text
ToolDownload
```

and capability route.

Do not create another download system.

Public filename:

```text
pages-removed.pdf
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

# 40. Frontend

Replace the placeholder:

```text
/pdf/delete-pages
```

workspace with the operational interface.

Maintain the established Benchly Labs visual language.

Reuse Split/Rotate primitives where appropriate.

---

# 41. Initial State

Suggested:

```text
Delete PDF Pages

Remove pages you don't need from a PDF.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to 50 MB
```

Use server configuration for limits.

---

# 42. Upload

Reuse the established single-PDF dropzone.

Support:

- drag/drop
- file picker
- keyboard access
- client size/type feedback
- real upload progress where existing infrastructure provides it

Server remains authoritative.

---

# 43. Inspection State

After successful inspection:

```text
report.pdf

24 pages
8.7 MB
```

Then display deletion controls.

---

# 44. Delete Pages Input

Primary field:

```text
Pages to delete
```

Example placeholder:

```text
2, 4-6, 9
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

# 45. Page Count Feedback

When valid client input exists, display:

```text
4 pages will be removed
20 pages will remain
```

This is valuable because deletion is destructive to document structure.

Do not rely solely on:

```text
4 pages selected
```

Show both sides where practical.

---

# 46. Delete-All Feedback

If client parsing determines every page is selected, show:

```text
You must keep at least one page in the PDF.
```

Disable the primary action.

Laravel still performs authoritative validation.

---

# 47. One-Page PDF UI

For a source with:

```text
1 page
```

display a clear state such as:

```text
This PDF only has one page. At least one page must remain.
```

Disable:

```text
Delete pages
```

Do not make the user discover this only after submission.

---

# 48. Primary Action

Use:

```text
Delete pages
```

Do not use:

```text
Submit
Process
Continue
```

Enable only when:

- inspection completed
- page selection valid
- at least one page selected
- at least one page remains

---

# 49. Destructive Styling

Deleting pages is conceptually destructive, but the original uploaded file is never modified.

Do not overuse alarming red/destructive styling for the main action.

The operation creates a new PDF.

Use normal primary action styling unless the existing design system has a subtle appropriate treatment.

Clarify:

```text
Your original file is not changed.
```

where useful.

---

# 50. Processing State

During processing:

```text
Removing pages…
```

Disable:

- page editing
- source replacement
- duplicate submission

Do not show fake processing percentages.

---

# 51. Successful Result

Suggested:

```text
Your PDF is ready

6 pages
3.2 MB

4 pages removed

[ Download PDF ]

Your original file was not changed.
Files are automatically deleted after 60 minutes.

[ Remove pages from another PDF ]
```

Use actual backend metadata.

---

# 52. Reset

Provide:

```text
Remove pages from another PDF
```

Reset:

- source file
- operation capability
- page count
- selection
- progress
- errors
- result

Previous completed operation remains until TTL expiration.

---

# 53. Replace Source

Before processing allow:

```text
Choose another PDF
```

Clean abandoned inspected operation immediately where existing architecture safely supports it.

TTL cleanup remains backstop.

---

# 54. Error Messages

Examples:

```text
This file does not appear to be a valid PDF.
```

```text
This PDF is password protected. Unlock it before deleting pages.
```

```text
Enter at least one page to delete.
```

```text
Page 28 does not exist. This PDF has 24 pages.
```

```text
The range 8-3 is invalid.
```

```text
You must keep at least one page in the PDF.
```

```text
This PDF has expired. Upload it again to continue.
```

```text
We couldn't remove these pages. Please try again.
```

Do not expose raw exceptions.

---

# 55. Privacy Copy

Reuse established accurate privacy messaging.

Example:

```text
Your PDF is stored temporarily for processing and automatically deleted after the temporary processing window.
```

Use configured TTL when displaying duration.

Do not claim browser-only processing.

---

# 56. Advertising

Preserve:

```text
tool-top
tool-result
content-inline
```

Do not place advertisements:

- inside dropzone
- beside page input in a misleading way
- between result heading and Download PDF
- inside action groups

---

# 57. Supporting Content

Below the workspace:

```text
How to delete pages from a PDF

1. Upload your PDF.
2. Enter the pages you want to remove.
3. Select Delete pages.
4. Download the updated PDF.
```

Also explain syntax briefly:

```text
Use commas for individual pages and hyphens for ranges.

Example: 2, 4-6, 9
```

Keep concise.

---

# 58. Related Tools

Use ToolRegistry.

Relevant:

- Split PDF
- Extract PDF Pages
- Rotate PDF
- Merge PDF
- Compress PDF

Do not duplicate metadata.

Do not imply placeholder tools are operational.

---

# 59. Operational Tool State

Preserve or improve the server-side distinction between:

```text
available
coming-soon
```

if introduced during Rotate.

At this stage operational tools include:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
```

after this ticket completes.

Do not hard-code this list separately into frontend components.

---

# 60. SEO

Use existing server-controlled SEO.

Suggested:

```text
Delete PDF Pages Online | Benchly Labs
```

Description:

```text
Remove unwanted pages from a PDF and download the updated document.
```

Do not duplicate SEO logic in React.

---

# 61. Analytics

Reuse existing abstraction.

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
tool = delete-pdf-pages
source_page_count
deleted_page_count
remaining_page_count
duration
```

Do not include:

- filenames
- page content
- raw page-selection string
- processing capabilities
- download tokens
- filesystem paths

---

# 62. Logging

Safe context:

```text
operation ID
tool = delete-pdf-pages
source page count
deleted page count
remaining page count
processing duration
failure category
```

Avoid logging raw user page input unless absolutely necessary.

Never log capabilities/tokens.

---

# 63. No Database

Do not add persistence.

Continue:

```text
anonymous
temporary
filesystem-backed
synchronous
```

---

# 64. No Queue

Do not introduce:

```text
Redis
BullMQ
Laravel queues
```

qpdf page extraction is synchronous.

---

# 65. No ZIP

Delete Pages always creates:

```text
one PDF
```

Do not ZIP it.

---

# 66. Accessibility

Ensure:

- dropzone keyboard accessible
- page field properly labeled
- helper/error associated
- validation state announced
- processing state announced
- success announced
- visible focus
- Download button accessible

Use semantic controls.

---

# 67. Mobile

Ensure:

```text
Pages to delete
```

input works comfortably on narrow screens.

Do not require horizontal scrolling.

Result action remains prominent.

---

# 68. Shared Frontend Parser

Rotate and Split already need page parsing in the client.

Reuse the same client parser/normalizer if appropriate.

Do not introduce a third interpretation of:

```text
1,3-5,8
```

Backend remains authoritative regardless.

---

# 69. Shared Backend Parser

Reuse the exact server parser/value object from Split/Rotate.

Its test suite remains authoritative for syntax.

Delete Pages adds tests for:

```text
complement behavior
```

rather than duplicating every parser test.

---

# 70. Complement Unit Tests

Add focused tests.

### Case 1

```text
total:
10

delete:
2,4-6
```

Expected:

```text
1,3,7,8,9,10
```

### Case 2

```text
total:
5

delete:
1
```

Expected:

```text
2,3,4,5
```

### Case 3

```text
total:
5

delete:
5
```

Expected:

```text
1,2,3,4
```

### Case 4

```text
total:
5

delete:
1-4
```

Expected:

```text
5
```

---

# 71. Delete-All Tests

Test:

```text
source:
5 pages

delete:
1-5
```

Rejected.

Also:

```text
1-2,3,4-5
```

Rejected.

Also:

```text
1,2,3,4,5
```

Rejected.

The check must operate on normalized semantic selection.

---

# 72. Duplicate Tests

Input:

```text
2,2,3
```

Unique deleted count:

```text
2
```

Expected remaining count should not be reduced twice.

---

# 73. Overlap Tests

Input:

```text
2-5,4-7
```

Normalized delete set:

```text
2-7
```

Do not miscalculate expected output page count.

---

# 74. Authorization Tests

Verify:

- valid processing capability succeeds
- invalid capability fails
- another operation capability fails
- expired operation fails
- malformed UUID fails
- UUID alone insufficient

Reuse existing capability test helpers.

---

# 75. Integration — Middle Pages

Create/use distinguishable source:

```text
PAGE 1
PAGE 2
PAGE 3
PAGE 4
PAGE 5
```

Delete:

```text
2,4
```

Expected:

```text
PAGE 1
PAGE 3
PAGE 5
```

Verify:

```text
3 pages
```

---

# 76. Integration — First Page

Delete:

```text
1
```

Verify first output page corresponds to original:

```text
PAGE 2
```

---

# 77. Integration — Last Page

Delete last page.

Verify preceding pages remain unchanged/in order.

---

# 78. Integration — Range

Delete:

```text
2-4
```

Verify correct surviving content.

---

# 79. Integration — Single Remaining Page

Source:

```text
5 pages
```

Delete:

```text
1-4
```

Verify result:

```text
1 page
```

and it corresponds to original:

```text
PAGE 5
```

---

# 80. Output Failure Tests

Test:

- qpdf unavailable
- qpdf timeout
- non-zero exit
- missing result
- empty result
- invalid result
- wrong page count

No download capability should be returned.

---

# 81. Download Tests

Verify:

```text
pages-removed.pdf
```

Verify headers:

```text
Content-Type: application/pdf
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Existing capability behavior remains intact.

---

# 82. Cleanup Tests

Where new coverage is needed verify:

- inspected Delete operation survives before expiry
- active processing operation skipped
- expired inspected operation removed
- expired completed operation removed
- failed partial output cleaned

Reuse existing generic cleanup behavior.

---

# 83. Regression

Current baseline:

```text
71 tests
295 assertions
```

All must remain green.

Specifically preserve:

```text
Merge PDF
Split PDF
Rotate PDF
PDF Core
```

Do not weaken prior tests.

---

# 84. Real qpdf Verification

qpdf 12.4.2 is available.

Real processing verification is REQUIRED.

Verify:

```text
delete individual pages
delete first page
delete last page
delete page range
single remaining page
```

Do not rely solely on process fakes.

---

# 85. Browser QA

Automated browser control was unavailable previously.

If still unavailable:

- do not claim browser verification
- update the manual QA checklist

Manual visual QA should now track:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
```

For Delete Pages verify:

- desktop
- mobile
- upload
- inspection state
- page input
- valid range
- invalid range
- delete-all prevention
- single-page source behavior
- processing state
- result
- download
- reset
- keyboard behavior
- ad separation
- browser console

---

# 86. Required Verification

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
- scheduler
- PHP limits
- qpdf configuration

Perform real qpdf deletion verification.

---

# 87. Completion Report

When finished provide:

## Delete Pages Flow

Summarize the implementation.

## Backend

Report:

- actions
- requests
- controllers
- shared inspection reuse
- page parser reuse
- complement calculation
- qpdf extraction reuse
- output validation

## Frontend

Report:

- upload
- inspection
- page input
- removed/remaining counts
- delete-all prevention
- processing
- result
- mobile/accessibility

## Security

Confirm:

- private source
- encrypted rejection
- processing capability
- safe page parser
- server-side complement
- no raw qpdf input
- controlled output
- output integrity
- private/no-store download

## qpdf

Report:

```text
Version:
Individual deletion verified:
First-page deletion verified:
Last-page deletion verified:
Range deletion verified:
Single remaining page verified:
```

## Limits

Report:

```text
maximum file size
temporary TTL
qpdf timeout
```

## PHP

Report actual:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

## Routes

List added/modified routes.

## Important Files Created

List them.

## Important Files Modified

List them.

## Packages Installed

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

Report status for:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
```

## Deviations

If none:

```text
No deviations.
```

---

# 88. Acceptance Criteria

PDF-DELETE-PAGES-001 is complete when:

1. `/pdf/delete-pages` is operational.
2. One PDF can be uploaded.
3. Existing PDF validation is reused.
4. Invalid PDFs are rejected.
5. Encrypted PDFs are rejected.
6. Source remains private.
7. Source is uploaded once.
8. Source page count is inspected.
9. Stage 2 uses secure capability authorization.
10. UUID alone is insufficient.
11. Existing page parser is reused.
12. Empty selection is rejected.
13. Page 0 is rejected.
14. Negative pages are rejected.
15. Reversed ranges are rejected.
16. Out-of-range pages are rejected.
17. Duplicate pages normalize correctly.
18. Overlapping ranges normalize correctly.
19. Remaining pages are computed server-side.
20. Remaining pages are unique.
21. Remaining pages preserve source order.
22. Deleted pages do not appear in the remaining set.
23. Delete-all requests are rejected.
24. Complex delete-all selections are rejected.
25. At least one page must remain.
26. A single remaining page is valid.
27. Existing qpdf extraction functionality is reused where possible.
28. Raw page input never reaches qpdf.
29. Controllers remain thin.
30. Application action owns orchestration.
31. Output is controlled.
32. Output exists before success.
33. Output is non-empty.
34. Output is structurally valid.
35. Expected page count is verified.
36. Correct surviving pages are verified through real integration tests.
37. Result downloads as `pages-removed.pdf`.
38. Existing capability download infrastructure is reused.
39. Download is private/no-store.
40. `nosniff` remains present.
41. UI displays source page count.
42. UI provides page/range input.
43. UI displays deleted-page count.
44. UI displays remaining-page count.
45. UI prevents delete-all submissions.
46. One-page source has clear behavior.
47. Processing prevents duplicate submission.
48. Result shows actual page count.
49. Result shows actual file size.
50. Reset works.
51. Privacy copy uses configured TTL.
52. Ads remain separated from tool actions.
53. Existing analytics abstraction is reused.
54. No database persistence is added.
55. No authentication is added.
56. No queues are added.
57. Redis is not added.
58. R2 is not added.
59. Ghostscript is not added.
60. ImageMagick is not added.
61. LibreOffice is not added.
62. PDF.js is not added.
63. OCR is not added.
64. ZIP is not added.
65. Merge remains operational.
66. Split remains operational.
67. Rotate remains operational.
68. PDF Core security remains intact.
69. Cleanup supports Delete operations.
70. qpdf 12.4.2 is verified.
71. Real individual deletion is verified.
72. Real first-page deletion is verified.
73. Real last-page deletion is verified.
74. Real range deletion is verified.
75. Real single-remaining-page result is verified.
76. Existing tests remain green.
77. New tests pass.
78. Pint passes.
79. TypeScript passes.
80. Production build passes.
81. Manual browser QA status is tracked accurately.

---

# 89. Important Implementation Rules

1. Inspect existing code first.
2. Reuse the secure two-stage workflow.
3. Reuse processing capabilities.
4. Reuse the page parser.
5. Reuse qpdf extraction.
6. Reuse download infrastructure.
7. Reuse cleanup.
8. Do not build a separate delete engine.
9. Compute complement server-side.
10. Never trust client complement calculation.
11. Never pass raw page input to qpdf.
12. Never permit zero-page result.
13. Never expose physical paths.
14. Never log capabilities.
15. Never expose raw qpdf errors.
16. Never return invalid output.
17. Validate output page count.
18. Preserve surviving page order.
19. Keep source/output private.
20. Keep downloads non-cacheable.
21. Keep controllers thin.
22. Keep qpdf syntax in QpdfProcessor.
23. Keep orchestration in actions.
24. Do not introduce authentication.
25. Do not introduce database persistence.
26. Do not introduce queues.
27. Do not introduce Redis.
28. Do not introduce R2.
29. Do not introduce Ghostscript.
30. Do not introduce ImageMagick.
31. Do not introduce LibreOffice.
32. Do not introduce PDF.js.
33. Do not introduce OCR.
34. Do not implement thumbnails.
35. Do not implement page reordering.
36. Do not implement compression.
37. Preserve Merge.
38. Preserve Split.
39. Preserve Rotate.
40. Perform real qpdf verification.
41. Run full regression suite.

---

# 90. Architecture

```text
GET /pdf/delete-pages
        │
        ▼
Delete Pages UI
        │
        │ source PDF
        ▼
POST /pdf/delete-pages/inspect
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
Pages to Delete
        │
        ▼
Shared Page Parser
        │
        ▼
Normalized Delete Set
        │
        ▼
Server-side Complement
        │
        ▼
Remaining Page Set
        │
        ├── at least 1 page
        └── source order
        │
        ▼
POST /pdf/delete-pages/process
        │
        ▼
Capability Authorization
        │
        ▼
DeletePdfPages Action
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
pages-removed.pdf
```

---

# 91. Next Ticket

After PDF-DELETE-PAGES-001 is complete:

```text
STOP
```

Do not automatically implement the next tool.

The recommended next ticket is:

```text
PDF-EXTRACT-PAGES-001 — Extract PDF Pages
```

However, this should be primarily a **product surface over the extraction capability already implemented by Split PDF**, not another processing implementation.

After Extract Pages, continue with:

```text
PDF-PROTECT-001
PDF-UNLOCK-001
```

before tackling:

```text
PDF-COMPRESS-001
```

Compress PDF should remain a separate architecture decision because meaningful PDF compression should not be falsely implemented as a simple qpdf structural rewrite.

---

# 92. Stop Condition

Once PDF-DELETE-PAGES-001:

- is implemented
- reuses shared inspection
- reuses page parsing
- computes complement server-side
- prevents deletion of every page
- preserves source page order
- reuses qpdf extraction
- validates result integrity
- provides secure download
- passes real qpdf verification
- passes all tests
- passes Pint
- passes TypeScript
- passes production build
- tracks manual QA accurately
- produces a complete implementation report

STOP.

Wait for the next instruction.