# PDF-MERGE-001 — Merge PDF

## Objective

Implement the first fully operational PDF tool for Benchly Labs:

```text
Merge PDF
```

Public URL:

```text
/pdf/merge
```

The tool allows an anonymous user to:

```text
Select 2–20 PDF files
        ↓
Validate files client-side for basic UX
        ↓
Upload to Laravel
        ↓
Perform authoritative server validation
        ↓
Preserve/reorder selected file order
        ↓
Create isolated ToolOperation
        ↓
Store files privately
        ↓
Merge with qpdf
        ↓
Validate generated PDF
        ↓
Return secure temporary download capability
        ↓
Show successful result
        ↓
Download through Laravel
        ↓
Automatic TTL cleanup
```

This is the first production vertical slice built on:

```text
FOUNDATION-001
PDF-CORE-001
```

Do NOT introduce another PDF processing architecture.

Use the infrastructure already implemented.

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

Existing PDF infrastructure includes:

- `PdfProcessor`
- `QpdfProcessor`
- `PdfInspector`
- `ValidPdf`
- `PdfUploadRequest`
- `ToolOperationManager`
- `ToolDownload`
- `ToolOperationCleanup`
- private tools filesystem
- operation UUIDs
- hashed download capabilities
- controlled output paths
- process timeout handling
- active operation markers
- scheduled cleanup
- PDF structural validation
- encrypted-PDF detection
- page-count inspection
- secure Laravel downloads

Inspect all existing implementations before modifying anything.

Do not duplicate functionality already provided by PDF-CORE-001.

---

# 2. Prerequisites

Before implementing or verifying real PDF merging, check:

```bash
qpdf --version
```

qpdf is required for real Merge PDF processing.

If unavailable:

- do not silently install it
- continue implementing code that can be verified with deterministic process fakes
- clearly report that real end-to-end merging cannot be verified
- preserve existing controlled `PdfBinaryUnavailableException` behavior

For Windows development, qpdf should be installed and either:

```text
available on PATH
```

or configured through:

```text
PDF_QPDF_BINARY
```

Do not hard-code a Windows executable path.

---

# 3. PHP Upload Prerequisite

The previous environment inspection found:

```text
upload_max_filesize=2M
post_max_size=8M
memory_limit=128M
max_execution_time=0
```

Benchly Labs currently intends to allow:

```text
50 MB maximum per file
```

Therefore the current PHP upload configuration prevents the intended upload limit from functioning.

Do NOT silently modify global Laravel Herd PHP configuration.

Before final verification, inspect the current PHP values again.

If still insufficient, clearly report the exact remaining environment limitation.

The application itself must still enforce its own limits regardless of PHP configuration.

---

# 4. Aggregate Operation Limit

Introduce an explicit platform-level maximum aggregate upload size.

Add:

```text
TOOLS_MAX_OPERATION_SIZE_MB=100
```

Default:

```text
100 MB
```

This is separate from:

```text
TOOLS_MAX_UPLOAD_SIZE_MB=50
```

and:

```text
TOOLS_MAX_FILES=20
```

Therefore the Merge PDF defaults become:

```text
Minimum files: 2
Maximum files: 20
Maximum individual file size: 50 MB
Maximum aggregate operation size: 100 MB
```

Example:

```text
File A = 45 MB
File B = 45 MB

Allowed:
90 MB total
```

Example:

```text
File A = 40 MB
File B = 40 MB
File C = 30 MB

Rejected:
110 MB total
```

Do not allow the theoretical:

```text
20 × 50 MB = 1 GB
```

request.

---

# 5. Configuration

Extend the existing:

```text
config/tools.php
```

with an appropriate aggregate operation limit.

Use:

```text
TOOLS_MAX_OPERATION_SIZE_MB
```

Do not hard-code:

```text
100
```

throughout application code.

Update:

```text
.env.example
```

with:

```text
TOOLS_MAX_OPERATION_SIZE_MB=100
```

Do not duplicate existing settings.

---

# 6. Merge Tool Rules

Merge PDF requires:

```text
minimum PDFs: 2
maximum PDFs: configured platform maximum
```

Default maximum:

```text
20
```

Files must be merged in exactly the order selected by the user after any reordering.

Example:

```text
A.pdf
B.pdf
C.pdf
```

must produce:

```text
A pages
then B pages
then C pages
```

If reordered:

```text
C.pdf
A.pdf
B.pdf
```

the output must preserve:

```text
C pages
then A pages
then B pages
```

Order is authoritative.

---

# 7. Encrypted PDFs

For Merge PDF MVP:

```text
encrypted/password-protected PDFs are NOT supported
```

If any uploaded PDF is encrypted, reject the operation before attempting the merge.

Provide a user-safe error such as:

```text
One or more PDFs are password protected. Unlock them before merging.
```

Where practical, identify the affected display filename without exposing filesystem information.

Do not ask for passwords in Merge PDF.

Users can eventually use:

```text
Unlock PDF
```

as a separate tool.

Do not implement Unlock PDF here.

---

# 8. Merge Action

Create a dedicated application action.

Suggested:

```text
app/
└── Actions/
    └── Tools/
        └── Pdf/
            └── MergePdf.php
```

or the appropriate existing convention.

The action should orchestrate the use case.

Responsibilities may include:

1. receive validated uploaded PDFs
2. enforce merge-specific constraints
3. enforce aggregate operation size
4. create ToolOperation
5. store files using controlled names
6. inspect PDFs
7. reject encrypted inputs
8. invoke qpdf processor
9. validate output
10. mark operation completed
11. generate secure download capability
12. return safe result data

Do not put these responsibilities into the controller.

---

# 9. Controller

Create a thin Merge PDF processing controller.

Suggested:

```text
app/Http/Controllers/Tools/Pdf/MergePdfController.php
```

The controller should:

```text
validate request
        ↓
invoke MergePdf action
        ↓
return controlled response
```

It must NOT:

- construct qpdf commands
- manipulate raw filesystem paths
- create operation directories manually
- generate download token hashes manually
- inspect PDF internals itself
- contain merge business logic

---

# 10. Processing Route

Create an appropriate POST route.

For example:

```text
POST /pdf/merge
```

or:

```text
POST /pdf/merge/process
```

Choose the convention that works best with the existing Inertia route architecture.

Prefer a clear distinction if GET `/pdf/merge` already renders the tool page.

For example:

```text
GET  /pdf/merge
POST /pdf/merge
```

is acceptable if cleanly handled.

The processing endpoint must use:

```text
tools
```

rate limiting.

Do not expose a generic arbitrary PDF processing endpoint.

---

# 11. Request

Create a Merge-specific request if necessary.

Suggested:

```text
MergePdfRequest
```

It should build upon existing reusable PDF validation infrastructure.

Validate:

```text
files
```

as an ordered array.

Requirements:

```text
minimum: 2
maximum: configured TOOLS_MAX_FILES
```

Each file:

```text
required
file
maximum configured individual size
valid PDF
```

The entire collection:

```text
maximum configured aggregate size
```

Do not duplicate structural PDF validation unnecessarily.

Reuse:

```text
ValidPdf
```

and existing PDF inspection infrastructure.

---

# 12. Aggregate Size Validation

Aggregate size validation MUST happen server-side.

Client-side checks are UX only.

Calculate the actual uploaded file sizes received by Laravel.

If the total exceeds:

```text
TOOLS_MAX_OPERATION_SIZE_MB
```

reject the request.

Return a user-safe validation error such as:

```text
The selected files exceed the 100 MB total limit.
```

Generate the displayed limit from configuration.

Do not hard-code it into the message.

---

# 13. PHP Rejection Handling

Large multipart requests may be rejected by PHP before Laravel receives the files.

Ensure the application provides the cleanest practical handling for requests exceeding server/PHP request limits.

Do not assume Laravel validation will always execute when:

```text
post_max_size
```

is exceeded.

If Laravel's existing middleware/error handling can detect this scenario, map it to an understandable response.

Do not expose PHP warnings.

Document the infrastructure requirement regardless.

---

# 14. qpdf Merge Capability

Extend the existing qpdf infrastructure with the minimum low-level merge capability required.

For example:

```php
$processor->merge($inputs, $output);
```

or another appropriate method.

The application action must not construct qpdf commands.

The processor owns qpdf-specific syntax.

Use safe structured process arguments.

Never build a shell command from filenames.

---

# 15. qpdf Merge Behavior

Use qpdf's supported page composition functionality to combine complete input PDFs.

The resulting PDF must contain all pages from all input documents in the requested order.

Do NOT:

- rasterize pages
- render PDFs to images
- recreate documents
- OCR documents
- compress images
- intentionally alter page quality

This operation should preserve PDF content structurally as much as the engine allows.

---

# 16. Controlled Input Paths

Files must be stored inside the isolated operation.

Example:

```text
storage/app/private/tools/{uuid}/input/
```

Controlled names:

```text
input-001.pdf
input-002.pdf
input-003.pdf
```

Their sequence MUST correspond to user-selected order.

Do not use original filenames for physical storage.

---

# 17. Controlled Output

Merge output:

```text
storage/app/private/tools/{uuid}/output/result.pdf
```

Use the existing operation infrastructure.

Do not allow the client to determine output paths or physical output filenames.

---

# 18. Output Validation

After qpdf completes successfully:

1. verify output exists
2. verify output is non-empty
3. verify output is structurally valid PDF
4. inspect resulting page count
5. ensure output remains inside operation output storage

Do not treat exit code `0` alone as successful completion.

---

# 19. Page Count Integrity

Before merging, obtain the page count of each input PDF.

Calculate:

```text
expected pages = sum(input page counts)
```

After merging, inspect:

```text
result page count
```

The counts must match.

Example:

```text
A.pdf = 5
B.pdf = 3
C.pdf = 7

Expected = 15

result.pdf must contain 15 pages
```

If the resulting page count does not match, treat the operation as failed.

Do not provide the potentially incomplete file to the user.

---

# 20. Failed Operation Cleanup

If merge processing fails:

- remove generated output
- mark operation failed where existing lifecycle requires it
- clean operation files as appropriate
- preserve safe logs
- never expose partial output
- never return a download capability

Do not leave abandoned operation directories indefinitely.

Existing cleanup remains the backstop.

---

# 21. Successful Result

Return only safe result information to React.

Example shape:

```text
success
downloadUrl
filename
fileSize
pageCount
expiresAt
```

Do NOT return:

- filesystem path
- qpdf command
- binary path
- download token separately if already embedded in the URL
- token hash
- operation metadata path
- internal exception details

Use the actual architecture appropriate for Inertia.

---

# 22. Download Filename

Use a friendly controlled filename.

Default:

```text
merged.pdf
```

Do not use:

```text
result.pdf
```

as the public-facing filename unless existing download infrastructure requires it.

The physical output can remain:

```text
result.pdf
```

while the browser receives:

```text
merged.pdf
```

Do not derive the download filename directly from uploaded names.

---

# 23. Existing Download Infrastructure

Use the existing route:

```text
GET /tools/download/{operation}/{token}
```

Do not create another download system.

Reuse:

- UUID operation lookup
- hashed capability validation
- `hash_equals`
- expiration
- fixed server-controlled result path
- `nosniff`
- download rate limiting
- safe content disposition

Extend existing infrastructure only where required to support a safe display filename/result metadata.

---

# 24. Frontend Goal

Replace the placeholder Merge PDF workspace with a complete production interface.

Route:

```text
/pdf/merge
```

The page must remain consistent with the existing Benchly Labs design system.

Do not redesign the overall site.

Do not modify unrelated tool pages.

---

# 25. Initial Merge Interface

The initial empty state should make the primary action obvious.

Suggested structure:

```text
Merge PDF

Combine multiple PDFs into one document.

[ Drop PDFs here ]
or
[ Select PDF files ]

Up to 20 PDFs
50 MB per file
100 MB total
```

Use actual configured limits supplied by Laravel.

Do not hard-code limit text in React.

---

# 26. Drag and Drop

Support:

- click-to-select
- drag-and-drop

The dropzone must:

- be keyboard accessible
- clearly show drag-over state
- accept PDFs
- support multiple files
- communicate limits
- reject obviously unsupported selections client-side
- remain usable on mobile

Do not depend exclusively on drag-and-drop.

---

# 27. File Picker

Use:

```text
accept="application/pdf,.pdf"
multiple
```

This is a convenience filter only.

Server validation remains authoritative.

Do not treat `accept` as security.

---

# 28. Selected Files

After selection, display an ordered list.

Each item should show useful information such as:

```text
filename
file size
```

Do not show fake page counts before the server has inspected the documents unless actual local parsing exists.

Do not add a heavyweight browser PDF parser solely for previews.

---

# 29. Reordering

Users must be able to reorder PDFs before merging.

Desktop:

- drag-and-drop reordering is preferred

Mobile/accessibility:

Provide explicit controls such as:

```text
Move up
Move down
```

or another accessible equivalent.

Do not make drag-and-drop the only way to reorder files.

The order displayed in the UI must exactly match the order submitted to Laravel.

---

# 30. Reordering Library

Do not install a large dependency without need.

If the project already has a suitable drag/reorder dependency, reuse it.

Otherwise choose a lightweight maintained solution or implement simple native behavior if robust.

Do not create fragile custom pointer logic unnecessarily.

Any new package must be reported.

---

# 31. Remove Files

Every selected PDF must be removable before processing.

After removal:

- ordering updates correctly
- totals update correctly
- Merge button state updates
- minimum-two-files rule remains enforced

Do not automatically submit after selection.

---

# 32. Add More Files

Once files are selected, allow:

```text
Add more PDFs
```

without replacing the existing list.

Enforce:

```text
maximum file count
aggregate size
individual size
```

in the client for immediate feedback.

Server validation remains authoritative.

---

# 33. Client-Side Validation

Provide immediate UX validation for:

- fewer than 2 files
- more than maximum file count
- obviously incorrect file type
- individual file exceeding configured limit
- aggregate size exceeding configured limit

Do not perform security-sensitive PDF structural validation exclusively in JavaScript.

Laravel remains authoritative.

---

# 34. Merge Button

Primary action:

```text
Merge PDFs
```

It should remain disabled until:

```text
at least 2 valid selections exist
```

and known client-side limits are satisfied.

Do not label it generically:

```text
Submit
Process
Continue
```

Use the task-specific action.

---

# 35. Processing State

When submitted:

- disable duplicate submission
- show a clear processing state
- prevent accidental repeated merge requests
- keep the interface stable
- communicate that files are being processed

Suggested copy:

```text
Merging your PDFs…
```

Do not display fake percentage progress unless actual upload/processing progress is available.

A spinner/indeterminate progress state is acceptable.

---

# 36. Upload Progress

If the existing Inertia upload mechanism exposes real upload progress cleanly, use it.

A real upload percentage may be displayed.

Do not pretend the upload percentage represents qpdf merge progress.

Distinguish where necessary between:

```text
Uploading…
```

and:

```text
Merging…
```

Do not add complex WebSocket/SSE infrastructure.

---

# 37. Successful State

After a successful merge, replace or transition the workspace to a clear result state.

Suggested structure:

```text
Your PDF is ready

15 pages
8.4 MB

[ Download merged PDF ]

Files are automatically deleted after 60 minutes.

[ Merge more PDFs ]
```

Use actual result metadata.

Use the configured TTL in the privacy message.

Do not hard-code:

```text
60 minutes
```

inside React if configuration can change.

---

# 38. Download Action

Primary result action:

```text
Download merged PDF
```

Use the secure Laravel download URL returned by the backend.

Do not create object URLs for server output.

Do not expose physical storage.

---

# 39. Merge More PDFs

Provide:

```text
Merge more PDFs
```

This resets the client interface to the initial state.

Do not require a full site navigation round trip unless that is the cleanest Inertia behavior.

Reset:

- selected files
- ordering
- errors
- progress
- previous result

The previous server operation may remain downloadable until TTL expiration.

---

# 40. Error State

Errors should appear inside the tool workspace.

Examples:

```text
One or more files are not valid PDFs.
```

```text
One or more PDFs are password protected. Unlock them before merging.
```

```text
The selected files exceed the 100 MB total limit.
```

```text
We couldn't merge these PDFs. Please try again.
```

```text
Processing took too long. Try smaller files.
```

Do not expose internal exception information.

---

# 41. Per-File Errors

Where the backend can safely identify a specific uploaded file, associate the error with its original display filename.

Example:

```text
invoice.pdf is password protected.
```

Do not reveal physical filenames such as:

```text
input-002.pdf
```

to users.

---

# 42. Privacy Copy

Add concise privacy information near the upload area.

Use accurate wording such as:

```text
Your files are processed privately and automatically deleted after the temporary processing window.
```

Where useful, display the configured expiration:

```text
Files are automatically deleted after 60 minutes.
```

Do NOT claim:

```text
Files never leave your browser.
```

because processing occurs on the server.

Do NOT claim:

```text
Files are deleted immediately.
```

because successful results remain temporarily downloadable.

---

# 43. Advertising — Tool Top

Preserve the existing:

```text
tool-top
```

ad placement.

The advertisement must remain visually separated from the upload dropzone.

Do not place an advertisement directly adjacent to the file selection button in a way that could cause confusion.

---

# 44. Advertising — Result

Use the existing:

```text
tool-result
```

placement appropriately.

Do NOT place an advertisement:

- between "Your PDF is ready" and the download button
- disguised as a download button
- inside the result action group

The real:

```text
Download merged PDF
```

action must be unmistakable.

A safe pattern is:

```text
Result
Download button

----------------

Ad

----------------

Related tools
```

Do not sacrifice download clarity for ad visibility.

---

# 45. Supporting Content

Below the interactive workspace, add useful concise content for users/search engines.

Possible sections:

```text
How to merge PDF files

1. Select your PDFs.
2. Arrange them in the order you want.
3. Select Merge PDFs.
4. Download the combined document.
```

And:

```text
Your files stay private
```

Explain temporary server-side processing accurately.

And:

```text
Why merge PDFs?
```

Keep this useful and concise.

Do not create keyword-stuffed SEO filler.

---

# 46. Related Tools

Use existing ToolRegistry related-tool infrastructure.

Useful related tools may include:

- Split PDF
- Compress PDF
- Rotate PDF
- Extract PDF Pages

Do not hard-code independent metadata.

Related tools that are still placeholders can remain navigable if they are already registered as enabled public landing pages.

Do not imply they are currently operational if their pages still show placeholder functionality.

---

# 47. SEO

Use existing server-controlled SEO architecture.

Merge PDF metadata should remain equivalent to:

```text
Merge PDF Online | Benchly Labs
```

Description:

```text
Merge multiple PDF files into one document quickly and securely.
```

Improve only if necessary.

Do not create duplicate SEO metadata inside React.

---

# 48. Canonical

Canonical remains:

```text
/pdf/merge
```

Use existing canonical infrastructure.

Do not modify sitemap architecture unnecessarily.

The Merge page already exists in the ToolRegistry and sitemap.

---

# 49. Analytics Events

Use the existing analytics abstraction.

Emit appropriate events where supported:

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Do not add a third-party analytics provider in this ticket.

Do not include:

- filenames
- PDF contents
- download tokens
- filesystem paths
- passwords

in analytics payloads.

Useful safe properties may include:

```text
tool = merge-pdf
file_count
total_size_bucket
duration
result_page_count
```

Only if consistent with the existing abstraction.

Do not overbuild analytics.

---

# 50. No Database Persistence

Do NOT add:

```text
merge_jobs
pdf_merges
tool_operations
uploaded_files
downloads
```

tables.

The workflow remains:

```text
anonymous
+
synchronous
+
filesystem-backed
+
temporary
```

Use the infrastructure already created.

---

# 51. No Authentication

Do not require accounts.

Do not add:

- login
- registration
- sessions for ownership
- user history
- saved merges

Anonymous operation capabilities remain sufficient.

---

# 52. No Queue

Do not introduce queues.

Merge remains synchronous for this MVP.

If real-world qpdf testing demonstrates that synchronous processing cannot meet the configured timeout for reasonable files, report the evidence rather than silently introducing queue infrastructure.

---

# 53. No Compression

Merge PDF should not attempt to optimize/compress the result.

Do not mix:

```text
Merge PDF
```

with:

```text
Compress PDF
```

Users who want compression can use the future Compress PDF tool.

Separation of concerns matters.

---

# 54. No Page Editing

Do not implement:

- individual page reordering
- page deletion
- page rotation
- page extraction

inside Merge PDF.

Only reorder entire uploaded documents.

Example:

```text
A.pdf
C.pdf
B.pdf
```

not:

```text
A page 3
B page 1
A page 2
```

Page-level editing belongs to other tools.

---

# 55. No PDF Previews

Do not introduce a browser PDF rendering engine solely to display page thumbnails.

For the MVP, represent selected PDFs as ordered file rows/cards.

This avoids:

- unnecessary JavaScript weight
- PDF.js complexity
- rendering performance costs
- additional memory usage

Page thumbnails can be evaluated later.

---

# 56. No Cloudflare R2

Continue using:

```text
private local storage
```

Do NOT introduce R2 during this ticket.

Current flow remains:

```text
Browser
    ↓
Laravel
    ↓
private local storage
    ↓
qpdf
    ↓
private local output
    ↓
Laravel download
```

R2 can be evaluated when the application moves to multiple processing workers or independently scaling web nodes.

---

# 57. Cloudflare Compatibility

The implementation should remain compatible with placing the application behind Cloudflare.

Do not rely on Cloudflare to validate uploads.

Laravel remains responsible for:

- file count
- individual size
- aggregate size
- MIME
- structural PDF validation
- encryption state

Uploaded PDFs and download responses should not accidentally become publicly cached.

Where application response headers can safely prevent caching of temporary downloads, configure appropriate private/no-store behavior.

Do not build Cloudflare-specific application logic unnecessarily.

---

# 58. Download Cache Headers

Temporary private result downloads should use appropriate cache controls.

Prefer behavior equivalent to:

```text
Cache-Control: private, no-store
```

where compatible with the existing download implementation.

Do not allow shared edge caches to cache temporary user documents.

Preserve:

```text
X-Content-Type-Options: nosniff
```

---

# 59. Accessibility

The Merge interface must be keyboard usable.

Ensure:

- dropzone has accessible label/instructions
- file picker can be triggered by keyboard
- reorder controls have accessible names
- remove controls have accessible names
- focus states are visible
- errors are announced appropriately
- processing state is communicated accessibly
- successful result is announced appropriately

Drag-and-drop cannot be the only interaction method.

---

# 60. Mobile UX

The Merge tool must work well on mobile.

Avoid a wide desktop-only file table.

Each selected file should remain understandable on narrow screens.

Reordering controls must remain usable via touch.

Primary actions should remain easy to reach.

Do not make mobile users perform horizontal scrolling just to remove/reorder a PDF.

---

# 61. File Size Formatting

Create/reuse a shared formatter for user-facing file sizes.

Examples:

```text
742 KB
3.4 MB
48.1 MB
```

Do not display raw byte counts as the primary UI.

Keep raw bytes internally where needed.

---

# 62. Result File Size

Return actual output size from Laravel.

Display it in the successful result.

Do not estimate result size client-side.

---

# 63. Result Page Count

Return actual inspected result page count.

Display it in the result.

Do not calculate the final displayed count only from client assumptions.

Backend output validation remains authoritative.

---

# 64. Duplicate Files

Allow the same PDF to be intentionally selected more than once unless the browser/file input prevents it.

Example:

```text
cover.pdf
report.pdf
cover.pdf
```

may be a legitimate requested merge order.

Do not deduplicate based solely on:

- filename
- size

Do not implement content hashing solely to prevent duplicates.

---

# 65. Original Filenames

Original filenames are display-only.

Sanitize them before reflecting them into UI/server responses where necessary.

They must not control:

- paths
- output filename
- qpdf command structure
- operation identifiers

Existing PDF-CORE-001 rules remain authoritative.

---

# 66. Submission Order

Ensure multipart submission preserves the current UI order.

Do not rely on the browser's original file-picker ordering after users reorder files.

Construct the submitted ordered file array deliberately.

Backend processing must preserve received array order.

Add tests for this.

---

# 67. Duplicate Submission Protection

Once a merge request starts:

- disable Merge PDFs
- prevent accidental double click
- prevent repeated submissions from the same interface while processing

Do not introduce idempotency database infrastructure.

Frontend submission protection plus operation isolation is sufficient for MVP.

---

# 68. Refresh Behavior

A browser refresh during processing may abandon the current client interaction.

That is acceptable for the synchronous MVP.

The operation cleanup infrastructure will remove abandoned files.

Do not introduce persistent resumable jobs.

---

# 69. Request Timeout

Use existing:

```text
PDF_PROCESS_TIMEOUT=30
```

for qpdf execution.

Do not duplicate timeout configuration in MergePdf.

Note:

```text
upload duration
```

and:

```text
qpdf execution duration
```

are different concerns.

The qpdf timeout should apply to the external process.

---

# 70. Memory

Do not read entire uploaded PDFs into PHP memory unnecessarily.

Use:

- UploadedFile handling
- filesystem streams
- private file storage
- qpdf filesystem processing

Avoid:

```php
file_get_contents($largePdf)
```

unless genuinely required.

The application must remain viable under the detected:

```text
memory_limit=128M
```

for normal operations.

---

# 71. Logging

On merge failure, log safe context such as:

```text
operation ID
tool = merge-pdf
file count
aggregate bytes
expected page count
processing duration
failure category
```

Do NOT log:

- file contents
- download token
- token hash
- full command containing sensitive information
- user filesystem paths
- original filenames unless needed and appropriately sanitized

Prefer minimal operational context.

---

# 72. Processing Duration

Measure merge processing duration where existing architecture supports it.

This may be returned internally/analytics but does not need to be prominently displayed to users.

Do not build a metrics database.

---

# 73. Error Recovery

If processing fails, allow the user to try again.

The UI should not become permanently stuck in:

```text
Merging…
```

Reset the appropriate state after failure while retaining selected files where practical.

If retaining selected browser `File` objects is straightforward, keep them.

Otherwise reset cleanly.

Do not create complex recovery infrastructure.

---

# 74. Tests — Request Validation

Use Pest.

Test:

- zero files rejected
- one PDF rejected
- two PDFs accepted
- maximum configured file count accepted
- more than maximum file count rejected
- invalid file type rejected
- renamed non-PDF rejected
- oversized individual PDF rejected
- aggregate size above configured maximum rejected
- encrypted PDF rejected for Merge
- valid unencrypted PDFs accepted

Reuse existing fixtures where possible.

---

# 75. Tests — Merge Action

Test:

- operation is created
- inputs stored using controlled filenames
- selected order is preserved
- qpdf processor receives files in selected order
- expected page counts are calculated
- output is validated
- output page count must equal expected page count
- successful operation generates download capability
- failed operation does not generate downloadable output
- failed processing cleans up safely

Use deterministic processor fakes where appropriate.

---

# 76. Tests — Ordering

Explicitly test ordering.

Given:

```text
A.pdf
B.pdf
C.pdf
```

verify processor receives:

```text
input-001.pdf
input-002.pdf
input-003.pdf
```

corresponding to:

```text
A
B
C
```

Given submitted order:

```text
C
A
B
```

verify processing order is:

```text
C
A
B
```

Do not assume array ordering without testing it.

---

# 77. Tests — Result Integrity

Test:

```text
input pages:
3 + 5 + 2
```

expected:

```text
10
```

If output inspector returns:

```text
10
```

operation succeeds.

If output inspector returns:

```text
9
```

operation fails.

No download capability should be returned for the mismatched result.

---

# 78. Tests — Processing Failure

Test controlled behavior when qpdf:

- returns non-zero
- times out
- is unavailable
- produces no output
- produces empty output
- produces invalid PDF

The client must receive safe error behavior.

No internal process information should leak.

---

# 79. Tests — Downloads

Existing PDF-CORE download tests must remain green.

Add Merge-specific coverage where necessary:

- successful merge result downloads as `merged.pdf`
- content type is PDF
- cache headers prevent shared caching
- `nosniff` remains present
- invalid capability remains inaccessible
- expired merge result remains inaccessible

Do not duplicate all core tests unnecessarily.

---

# 80. Tests — Routes

Test:

```text
GET /pdf/merge
```

returns 200.

Test the processing route.

Test processing route uses appropriate rate limiting where practical.

Existing:

```text
/pdf/split
/pdf/compress
...
```

must remain unaffected.

---

# 81. Tests — Configuration

Test aggregate operation configuration where meaningful.

Do not couple tests unnecessarily to:

```text
100
```

Prefer configuration overrides inside tests so behavior is proven.

Example:

```text
set aggregate limit to 5 MB
verify 6 MB request rejected
```

---

# 82. Frontend Type Safety

Define appropriate TypeScript types for:

```text
tool configuration
merge result
server validation errors
```

Do not use:

```text
any
```

to bypass typing.

Reuse existing shared types where appropriate.

---

# 83. Frontend Component Structure

Create reusable components only where they provide actual value.

Possible structure:

```text
resources/js/components/tools/pdf/
├── pdf-dropzone.tsx
├── selected-pdf-list.tsx
├── selected-pdf-item.tsx
└── merge-result.tsx
```

The exact structure may differ.

Do not create generic abstractions for every possible future tool before they are needed.

However, the dropzone should be reusable if its API remains clean.

---

# 84. shadcn/ui

Use existing shadcn/ui primitives where appropriate.

Potential primitives:

- Button
- Alert
- Progress
- Card only where useful

Do not wrap every section in a Card.

The tool should feel lightweight and direct.

---

# 85. Visual Hierarchy

The most prominent interaction on the initial page should be:

```text
Select PDF files
```

Once files are selected, emphasis should shift to:

```text
Merge PDFs
```

After completion, emphasis should shift to:

```text
Download merged PDF
```

There should never be multiple equally dominant primary actions competing for attention.

---

# 86. Empty State

Do not clutter the initial workspace.

The empty state primarily needs:

```text
Drop PDFs here
Select PDF files
Limits
Privacy note
```

Do not show:

- complex options
- page ranges
- compression controls
- output settings
- quality settings
- account upsells

Merge PDF has one job.

---

# 87. Processing State

While merging:

```text
Merging your PDFs…
```

The file list may remain visible but non-editable.

Do not allow:

- reordering
- removing
- adding files

while the request is actively processing.

Prevent UI/backend state disagreement.

---

# 88. Result State

The result should contain:

```text
Success indication
Page count
File size
Download merged PDF
Expiration/privacy information
Merge more PDFs
```

Do not show:

- operation UUID
- token
- qpdf details
- server paths

---

# 89. Ad Placement During Processing

Do not dynamically inject an advertisement into the tool control area while files are uploading or merging.

Avoid layout shifts around the active interaction.

Existing reserved ad areas can remain stable.

---

# 90. SEO Content and Ads

The `content-inline` advertisement may appear within supporting content where appropriate.

It must not interrupt numbered instructions in a misleading way.

Keep ad rendering centralized through existing `AdSlot`.

---

# 91. Production Server Requirements

Update existing PDF processing documentation where necessary.

For Merge PDF production, document:

```text
qpdf installed
PHP upload_max_filesize >= 50M
appropriate post_max_size
appropriate reverse proxy request body limit
write/delete permissions for private tools storage
Laravel scheduler configured
```

Because the aggregate application limit is:

```text
100 MB
```

the infrastructure request-body limit must be large enough to accept the intended request plus multipart overhead.

Do not recommend an exact `post_max_size` without accounting for multipart overhead.

A value comfortably above 100 MB is required if the full aggregate limit should work in one request.

---

# 92. Cloudflare Deployment Note

If deployed behind Cloudflare, document that the selected Cloudflare plan/proxy configuration must permit the application's intended request body size.

Do not assume Cloudflare permits arbitrary upload sizes.

Do not implement plan-specific workarounds in application code.

If infrastructure limits later conflict with the 100 MB aggregate limit, address that during deployment planning.

---

# 93. Privacy / Cache Verification

Verify successful download responses cannot be publicly cached by intermediary/shared caches.

Ensure appropriate response headers are present.

Do not alter normal public page caching unnecessarily.

Only temporary user-generated files require strict private/no-store behavior.

---

# 94. Existing Tests

All existing:

```text
34 tests
150 assertions
```

must continue to pass unless test counts naturally increase.

Do not remove existing PDF-CORE security tests to make new functionality pass.

---

# 95. Required Verification

Before reporting completion, run:

```bash
php artisan test
```

Run Pint verification:

```bash
./vendor/bin/pint --test
```

or the project's established equivalent.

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
qpdf --version
```

Inspect PHP:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Inspect Laravel routes.

Inspect scheduled tasks.

Verify:

```bash
php artisan tools:cleanup
```

still works.

---

# 96. Real End-to-End Verification

If qpdf is available, perform a real merge using small generated/test fixture PDFs.

Verify:

```text
PDF A page count
+
PDF B page count
=
merged PDF page count
```

Also verify order.

For example:

```text
A = 2 pages
B = 3 pages
```

Expected:

```text
merged.pdf = 5 pages
```

Use distinguishable test fixtures if necessary to verify ordering.

Do not use copyrighted documents.

---

# 97. Browser Verification

Where browser tooling is available, manually verify:

```text
http://benchlylabs.test/pdf/merge
```

at:

- desktop width
- mobile width

Verify:

- empty state
- file selection
- multiple selection
- reordering
- removal
- add more
- client-side errors
- processing state
- server errors
- successful result
- download
- merge again
- keyboard interaction
- ad separation

Inspect browser console.

If browser tooling is unavailable, report that limitation rather than claiming visual verification.

---

# 98. Completion Report

When finished, report:

## Merge Flow

Summarize the implemented flow.

---

## Backend

Report:

- request
- controller
- action
- processor integration
- validation
- output integrity checks

---

## Frontend

Report:

- dropzone
- selected file list
- reordering
- remove/add
- processing state
- result state
- error handling
- mobile/accessibility considerations

---

## Limits

Report actual configured values:

```text
minimum PDFs
maximum PDFs
individual size
aggregate size
temporary TTL
qpdf timeout
```

---

## qpdf

Report:

```text
Installed: yes/no
Version: ...
Real merge verified: yes/no
```

Do not claim real merge verification if the binary is unavailable.

---

## PHP Environment

Report:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Flag any mismatch with intended upload behavior.

---

## Routes

Report new/modified routes.

---

## Security

Confirm:

- private storage
- controlled filenames
- structural validation
- encrypted PDF rejection
- aggregate limit
- safe process arguments
- output validation
- page-count integrity
- opaque download capability
- private/no-store downloads
- no filesystem paths exposed

---

## Advertising

Report how:

```text
tool-top
tool-result
content-inline
```

are positioned relative to the Merge interface.

---

## Important Files Created

List them.

---

## Important Files Modified

List them.

---

## Packages Installed

List any new packages.

If none:

```text
No new packages.
```

---

## Tests

Report exact final Pest results.

Example:

```text
Tests: XX passed
Assertions: XX
```

Use actual values.

---

## Pint

Report actual result.

---

## TypeScript

Report:

```text
pnpm exec tsc --noEmit
```

result.

---

## Build

Report actual:

```text
pnpm build
```

result.

---

## Browser Verification

Report what was actually verified.

Do not claim unavailable browser testing was performed.

---

## Deviations

List deviations and reasoning.

If none:

```text
No deviations.
```

---

# 99. Acceptance Criteria

PDF-MERGE-001 is complete when:

1. `/pdf/merge` contains a functional Merge PDF interface.

2. Users can select multiple PDFs.

3. Drag-and-drop works.

4. File picker works.

5. At least two PDFs are required.

6. Maximum file count uses centralized configuration.

7. Individual file limit uses centralized configuration.

8. Aggregate operation limit exists.

9. Aggregate operation limit defaults to 100 MB.

10. Aggregate validation occurs server-side.

11. Client provides early aggregate-size feedback.

12. Users can reorder selected PDFs.

13. Reordering has an accessible non-drag alternative.

14. Users can remove selected PDFs.

15. Users can add additional PDFs before submission.

16. UI order determines processing order.

17. Laravel performs authoritative PDF validation.

18. Renamed non-PDF files are rejected.

19. Structurally invalid PDFs are rejected.

20. Encrypted PDFs are rejected by Merge PDF.

21. Operation uses isolated private storage.

22. Original filenames do not determine storage paths.

23. qpdf merging occurs through `QpdfProcessor`.

24. Controller does not construct qpdf commands.

25. Merge action orchestrates the workflow.

26. qpdf arguments remain safely structured.

27. qpdf process timeout remains enforced.

28. Result output exists before success.

29. Result output is non-empty.

30. Result output is structurally valid.

31. Result page count equals total input page count.

32. Invalid output is never offered for download.

33. Successful operation receives secure download capability.

34. Existing Laravel download infrastructure is reused.

35. Public download filename is `merged.pdf`.

36. Download content type is correct.

37. Temporary download responses cannot be publicly cached.

38. `nosniff` remains enabled.

39. Download token is never exposed separately unnecessarily.

40. Filesystem paths are never exposed.

41. Result UI shows actual file size.

42. Result UI shows actual page count.

43. Result UI clearly provides `Download merged PDF`.

44. User can start another merge.

45. Files remain subject to configured TTL cleanup.

46. Failed operations are safely cleaned.

47. Existing cleanup command continues to work.

48. Existing scheduled cleanup continues to work.

49. Ads remain separate from upload controls.

50. Ads remain separate from the real download button.

51. No authentication is introduced.

52. No database persistence is introduced.

53. No queues are introduced.

54. Redis is not introduced.

55. R2 is not introduced.

56. Ghostscript is not introduced.

57. ImageMagick is not introduced.

58. LibreOffice is not introduced.

59. PDF.js is not introduced solely for thumbnails.

60. No compression behavior is introduced.

61. No page-level editing is introduced.

62. Existing PDF tool pages remain unaffected.

63. Existing SEO architecture remains intact.

64. Existing sitemap remains intact.

65. Existing advertising abstraction remains intact.

66. Existing PDF-CORE security tests remain green.

67. New Merge PDF tests pass.

68. Pint passes.

69. TypeScript verification passes.

70. Production frontend build passes.

---

# 100. Important Implementation Rules

1. Inspect existing code before modifying it.

2. Reuse PDF-CORE-001 infrastructure.

3. Do not create a second operation architecture.

4. Do not create a second download architecture.

5. Do not duplicate PDF structural validation.

6. Laravel remains authoritative.

7. Client validation is UX only.

8. Preserve user-selected ordering.

9. Never trust filenames.

10. Never trust MIME alone.

11. Never expose filesystem paths.

12. Never concatenate user values into shell commands.

13. Never expose raw qpdf errors.

14. Never return partial output.

15. Never offer output before structural validation.

16. Verify final page count.

17. Reject encrypted PDFs.

18. Keep uploaded files private.

19. Keep temporary downloads private/non-cacheable.

20. Reuse centralized file limits.

21. Introduce aggregate size as centralized configuration.

22. Keep controllers thin.

23. Put use-case orchestration in the Merge action.

24. Keep qpdf syntax inside processor infrastructure.

25. Do not introduce authentication.

26. Do not introduce database persistence.

27. Do not introduce queues.

28. Do not introduce Redis.

29. Do not introduce R2.

30. Do not introduce external PDF APIs.

31. Do not introduce Ghostscript.

32. Do not introduce ImageMagick.

33. Do not introduce LibreOffice.

34. Do not introduce OCR.

35. Do not implement PDF thumbnails.

36. Do not implement compression.

37. Do not implement page-level editing.

38. Do not modify unrelated tools.

39. Do not place ads where they can be confused with tool actions.

40. Verify everything before completion.

---

# 101. Scope Boundary

This ticket implements:

```text
MERGE PDF
```

only.

Final architecture:

```text
GET /pdf/merge
        │
        ▼
Merge PDF React UI
        │
        │ ordered PDFs
        ▼
POST Merge Request
        │
        ▼
MergePdfRequest
        │
        ▼
MergePdf Action
        │
        ├──── validate merge constraints
        │
        ▼
ToolOperationManager
        │
        ├──── private input storage
        │
        ▼
PdfInspector
        │
        ├──── valid
        ├──── unencrypted
        └──── page counts
        │
        ▼
QpdfProcessor
        │
        ▼
qpdf
        │
        ▼
result.pdf
        │
        ▼
Output Validation
        │
        ├──── exists
        ├──── non-empty
        ├──── valid PDF
        └──── expected page count
        │
        ▼
ToolDownload
        │
        ▼
Opaque Capability
        │
        ▼
React Result State
        │
        ▼
Download merged PDF
```

Do not expand this into another PDF tool.

---

# 102. Next Ticket

After Merge PDF is complete and verified, STOP.

Do not automatically implement another PDF tool.

The likely next ticket will be:

```text
PDF-SPLIT-001 — Split PDF
```

but its UX and processing requirements will be defined separately.

---

# 103. Stop Condition

Once PDF-MERGE-001:

- is fully implemented
- has server validation
- has aggregate-size protection
- has accessible file ordering
- merges through qpdf
- validates output
- validates page-count integrity
- provides secure download
- preserves private temporary storage
- has correct cache headers
- has been tested
- passes Pint
- passes TypeScript
- passes production build
- has real qpdf verification if qpdf is available
- has browser verification if tooling is available
- has a complete implementation report

STOP.

Do NOT begin:

```text
PDF-SPLIT-001
```

Wait for the next instruction.