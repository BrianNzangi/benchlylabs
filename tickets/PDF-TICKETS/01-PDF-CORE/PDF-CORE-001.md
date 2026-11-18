# PDF-CORE-001 — Secure PDF Processing Foundation

## Objective

Implement the secure PDF processing foundation for **Benchly Labs**.

This ticket establishes the infrastructure that all server-side PDF tools will use.

It MUST provide:

- secure uploads
- PDF content validation
- isolated processing operations
- controlled binary execution
- qpdf integration
- processor/service abstractions
- operation lifecycle management
- temporary private storage
- execution timeouts
- resource boundaries
- secure result downloads
- cleanup
- failure handling
- logging
- rate limiting integration
- automated tests
- production dependency documentation

This ticket MUST NOT implement the user-facing functionality of individual tools such as Merge PDF.

`PDF-MERGE-001` will be the first tool built on top of this foundation.

---

# 1. Existing Project

Project root:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local development:

```text
Laravel Herd
```

Existing stack:

- Laravel 13.34
- PHP
- React 19.3
- Inertia React 3.8
- TypeScript 7
- Tailwind CSS 4
- shadcn/ui
- PostgreSQL
- Pest 4.7
- PNPM

Existing architecture includes:

- server-side ToolRegistry
- public PDF tool routes
- reusable tool pages
- advertising abstraction
- SEO infrastructure
- sitemap
- robots.txt
- private tools filesystem
- configurable tool limits
- named rate limiters

Existing private tools disk:

```text
storage/app/private/tools
```

Existing relevant configuration:

```text
config/tools.php
config/filesystems.php
```

Existing operational defaults:

```text
TOOLS_MAX_UPLOAD_SIZE_MB=50
TOOLS_MAX_FILES=20
TOOLS_TEMPORARY_FILE_TTL=60
TOOLS_RATE_LIMIT=30
TOOL_DOWNLOAD_RATE_LIMIT=60
```

Inspect the current implementation before modifying anything.

Preserve existing conventions where they are sound.

---

# 2. Architectural Principle

Laravel remains the source of truth.

PDF processing MUST follow:

```text
HTTP Request
    ↓
Laravel validation
    ↓
PDF content validation
    ↓
Create isolated operation
    ↓
Move uploaded files into private operation storage
    ↓
PDF Processor
    ↓
Controlled binary execution
    ↓
Validate generated output
    ↓
Expose opaque download reference
    ↓
Download through Laravel
    ↓
Automatic cleanup
```

React must NEVER:

- execute server binaries
- construct server filesystem paths
- decide whether a file is safe
- determine operation storage paths
- directly access private storage
- expose qpdf commands
- expose absolute paths

The browser communicates intent.

Laravel controls processing.

---

# 3. Processing Strategy

For the MVP, PDF processing should be:

```text
synchronous
```

Do NOT introduce queues yet.

Reasons:

- initial operations are expected to be short-lived
- anonymous tools should remain simple
- queue infrastructure is unnecessary before real processing characteristics are measured
- Redis should not be introduced prematurely

However, architecture MUST make it possible to move expensive processors to queued execution later.

Do not tightly couple controllers to synchronous binary execution.

Use application services/actions/interfaces.

---

# 4. Primary PDF Engine

Use:

```text
qpdf
```

as the first PDF processing binary.

qpdf will eventually support operations such as:

- merge
- split/page selection
- rotate
- extract pages
- delete pages
- encryption
- decryption
- structural PDF transformations

qpdf MUST NOT be treated as the universal engine for every future PDF operation.

For example:

```text
PDF → JPG
```

requires rendering and will use another processor in a later ticket.

The architecture must therefore support multiple engines.

Do NOT install or integrate:

- Ghostscript
- ImageMagick
- LibreOffice

in this ticket.

---

# 5. qpdf Local Requirement

Determine whether qpdf is currently installed and available from the environment Laravel/Herd uses.

Verify with an appropriate command such as:

```bash
qpdf --version
```

If qpdf is not installed:

- do NOT silently install arbitrary binaries
- document the missing dependency
- provide the exact Windows installation requirement/instructions in the completion report
- still implement the architecture where possible
- tests that require a real binary should be structured appropriately

If qpdf is installed:

- verify Laravel can invoke it
- record the detected version in the completion report

Do not hard-code the Windows development path to qpdf.

---

# 6. qpdf Configuration

Add centralized PDF configuration.

Prefer:

```text
config/pdf.php
```

or an equally appropriate configuration file.

Support environment configuration such as:

```text
PDF_QPDF_BINARY=qpdf
PDF_PROCESS_TIMEOUT=30
```

Potential configuration:

```php
'qpdf' => [
    'binary' => env('PDF_QPDF_BINARY', 'qpdf'),
],

'processing' => [
    'timeout' => env('PDF_PROCESS_TIMEOUT', 30),
],
```

Use the actual architecture appropriate for the application.

Do not hard-code executable locations throughout application services.

---

# 7. Binary Execution

Do NOT construct shell command strings by concatenating user input.

Use a safe process execution mechanism.

Prefer Laravel's process facilities if appropriate for the installed Laravel version.

Arguments MUST be passed as structured arguments where possible.

Never execute:

```php
shell_exec("qpdf {$userInput} ...");
```

or equivalent unsafe concatenation.

User-provided:

- filenames
- passwords
- page selections
- operation IDs

must never become unescaped shell fragments.

Binary execution must:

- have a timeout
- capture exit status
- capture safe diagnostic output
- throw application-specific exceptions on failure
- avoid exposing commands/paths to users
- be testable without invoking the real binary

---

# 8. Processor Architecture

Create an explicit PDF processor abstraction.

Suggested structure:

```text
app/
└── Services/
    └── Pdf/
        ├── Contracts/
        │   └── PdfProcessor.php
        │
        ├── QpdfProcessor.php
        │
        ├── PdfInspector.php
        │
        └── Exceptions/
            ├── PdfProcessingException.php
            ├── InvalidPdfException.php
            ├── EncryptedPdfException.php
            ├── ProcessingTimeoutException.php
            └── PdfBinaryUnavailableException.php
```

Exact names may differ if a cleaner structure fits the application.

Do not create abstractions without purpose.

The important requirement is that controllers and future tool actions are NOT directly responsible for qpdf command construction.

---

# 9. Processor Responsibilities

The qpdf processor should provide low-level capabilities needed by future tools.

Do NOT implement complete Merge/Split/etc. application workflows.

Useful low-level capabilities may include:

```text
check
inspect
isEncrypted
pageCount
execute
```

Only implement capabilities that are useful to the processing foundation.

Do not prematurely create methods such as:

```text
merge()
compress()
split()
rotate()
```

unless required for clean processor design.

Those application operations belong to their respective tickets.

---

# 10. PDF Inspection

Create a safe mechanism for inspecting uploaded PDFs.

The system should eventually be able to determine information such as:

```text
valid PDF
encrypted status
page count
```

Use qpdf where appropriate.

Do not rely only on:

```text
.pdf
```

filename extensions.

Do not rely only on browser-provided MIME types.

---

# 11. Upload Validation

Create reusable validation infrastructure for future PDF uploads.

Validation must happen server-side.

At minimum validate:

- file exists
- upload completed successfully
- allowed size
- MIME/content type
- actual PDF structure/content
- configured file-count limits

The application must reject obvious non-PDF files renamed with `.pdf`.

Do not trust:

```text
Content-Type
filename extension
browser metadata
```

as the sole validation mechanism.

---

# 12. MIME Validation

Use Laravel/PHP file inspection as the first validation layer.

Expected PDF MIME:

```text
application/pdf
```

However, MIME validation alone is not sufficient.

After basic upload validation, use PDF structural validation/inspection before processing.

The final decision that a document is processable must be server-controlled.

---

# 13. PDF Structural Validation

Use qpdf's validation/check capabilities where appropriate.

Invalid or corrupted PDFs should result in a controlled application error.

Do not allow arbitrary malformed files to proceed into downstream processors.

Do not expose qpdf's raw diagnostic output directly to users.

Internally retain enough information for debugging.

---

# 14. Encrypted PDFs

The foundation must recognize encrypted/password-protected PDFs.

Encrypted PDFs are NOT automatically invalid.

The system must be able to distinguish between:

```text
invalid PDF
```

and:

```text
valid but encrypted PDF
```

Future tools will determine whether encrypted PDFs are acceptable.

For example:

```text
Merge PDF
```

may reject encrypted files unless supported.

```text
Unlock PDF
```

will intentionally require them.

Do not globally reject every encrypted PDF in the foundation.

---

# 15. Password Security

Some future PDF operations will require passwords.

Establish these rules now:

PDF passwords MUST NOT:

- be persisted unnecessarily
- appear in logs
- appear in exception messages
- appear in URLs
- appear in analytics events
- be stored in operation metadata
- be returned to React after submission

If passwords are eventually supplied to qpdf, they must be handled through the safest available process argument mechanism.

Do not implement Protect/Unlock workflows in this ticket.

---

# 16. Operation Model

Create a server-side representation of a processing operation.

Do NOT create a database table yet unless there is a demonstrated requirement.

For the current synchronous anonymous MVP, prefer an ephemeral filesystem-backed operation.

Each operation receives a generated:

```text
UUID
```

or:

```text
ULID
```

The operation identifier MUST NOT contain user data.

---

# 17. Operation Directory

Each operation should use an isolated directory.

Structure:

```text
storage/app/private/tools/{operation-id}/
```

Inside:

```text
input/
output/
```

Optionally:

```text
metadata/
```

only if genuinely required.

Example:

```text
storage/app/private/tools/
└── 01K...
    ├── input/
    │   ├── input-001.pdf
    │   └── input-002.pdf
    │
    └── output/
        └── result.pdf
```

Never use the user's original filename as the physical storage filename.

---

# 18. Original Filenames

Original filenames may be retained only as sanitized display metadata where needed.

For storage, generate controlled names such as:

```text
input-001.pdf
input-002.pdf
result.pdf
```

or opaque generated identifiers.

The original filename must NEVER determine:

- directory structure
- executable command paths
- absolute storage location

Prevent path traversal.

---

# 19. Operation Service

Create an operation lifecycle service.

Suggested:

```text
app/Services/Tools/ToolOperation.php
```

or:

```text
app/Support/Tools/ToolOperation.php
```

Potential responsibilities:

- create operation ID
- create directories
- resolve controlled input paths
- resolve controlled output paths
- store validated uploads
- verify output exists
- expose safe metadata
- destroy operation

Avoid turning it into a God object.

---

# 20. Filesystem Authority

All paths must be generated server-side.

A request may identify:

```text
operation ID
output token
```

but must NEVER submit:

```text
C:\...
/var/...
storage/app/...
../../...
```

as a path for the server to use.

No API/controller should accept arbitrary filesystem paths.

---

# 21. Output Validation

A binary returning exit code `0` is not sufficient proof of success.

After processing, future tool actions must be able to verify:

- expected output exists
- output is non-empty
- output is structurally valid where appropriate
- output remains inside the operation's output directory

Create reusable infrastructure for this.

Do not implement individual tool outputs yet.

---

# 22. Processing Timeout

Every external PDF process must have a hard execution timeout.

Initial default:

```text
30 seconds
```

Make this configurable:

```text
PDF_PROCESS_TIMEOUT=30
```

A timeout must:

- terminate the process
- produce a controlled application exception
- be logged safely
- not expose server internals to the user
- allow cleanup

Do not permit indefinitely running qpdf processes.

---

# 23. PHP Request Constraints

Do not modify global PHP configuration recklessly.

Document if the existing PHP/Herd environment has upload/request limits below Benchly Labs' configured:

```text
50 MB
```

Check relevant runtime values where possible:

```text
upload_max_filesize
post_max_size
max_execution_time
memory_limit
```

Report discrepancies.

Do not silently modify system-wide Herd/PHP configuration unless absolutely necessary.

---

# 24. Resource Limits

The existing platform defaults remain:

```text
Maximum upload per file: 50 MB
Maximum files per operation: 20
Temporary TTL: 60 minutes
```

The processing foundation must consume these centralized settings rather than duplicating magic numbers.

Future individual tools may apply stricter limits.

---

# 25. Page Count

Provide infrastructure for retrieving PDF page count.

Do not introduce a global arbitrary page limit unless required.

However, make the architecture capable of enforcing future per-tool page limits.

For example:

```text
Compress PDF
PDF to JPG
```

may eventually require stricter limits than:

```text
Merge PDF
```

Do not hard-code the same page constraint into every processor.

---

# 26. Secure Downloads

Processed files MUST NOT be directly publicly accessible from storage.

Downloads must flow through Laravel.

Do NOT symlink the tools disk into:

```text
public/storage
```

Do NOT expose:

```text
storage/app/private/tools
```

through the web server.

---

# 27. Download References

Create a secure mechanism for future result downloads.

A client should receive an opaque reference rather than a filesystem path.

Possible architecture:

```text
/download/{operation}/{token}
```

or an equivalent secure route.

Do not expose:

```text
/storage/app/private/tools/...
```

The exact implementation should remain simple.

---

# 28. Download Authorization for Anonymous Operations

Users are anonymous.

Therefore, do not rely on authenticated user ownership.

Use an unguessable capability/token model.

A valid download should require:

- operation identifier
- secure random download token

or an equivalent opaque capability.

The operation UUID alone should NOT be treated as sufficient authorization if a stronger simple capability can be provided.

---

# 29. Download Tokens

Generate tokens using a cryptographically secure random source.

Do not use:

```text
incrementing IDs
timestamps
original filenames
simple hashes of operation IDs
```

Do not store plaintext tokens unnecessarily if a safer lightweight approach is practical.

Keep the implementation proportional to an anonymous temporary-download system.

Do not introduce a database solely for tokens.

---

# 30. Download Route

Prepare a reusable download route/controller.

For example:

```text
GET /tools/download/{operation}/{token}
```

Exact naming may differ.

The controller must:

1. validate the identifiers
2. locate the operation through controlled server logic
3. validate the token/capability
4. ensure the requested result belongs to the operation
5. ensure the file exists
6. ensure the path is inside the operation output directory
7. return the file using Laravel
8. apply the existing `tool-download` rate limiter

Do not accept arbitrary filenames from the URL if unnecessary.

---

# 31. Download Headers

Future PDF results should be returned with appropriate headers.

At minimum:

```text
Content-Type: application/pdf
```

and a safe:

```text
Content-Disposition
```

filename.

Download filenames should be generated/sanitized server-side.

Do not allow header injection through original filenames.

---

# 32. Download Expiration

Downloads are temporary.

They should stop working when their operation has expired or been cleaned up.

The current default TTL:

```text
60 minutes
```

No permanent anonymous file storage should be introduced.

---

# 33. Cleanup Command

Implement a cleanup command for stale tool operations.

Example:

```bash
php artisan tools:cleanup
```

The command should remove operation directories older than the configured TTL.

Use:

```text
TOOLS_TEMPORARY_FILE_TTL
```

Do not duplicate the TTL.

---

# 34. Cleanup Safety

Cleanup MUST be conservative.

It must only delete directories underneath the configured private tools root.

Never recursively delete a path constructed directly from arbitrary user input.

Before deleting, ensure the resolved path belongs to:

```text
storage/app/private/tools
```

Do not create a generic arbitrary-directory deletion utility.

---

# 35. Scheduled Cleanup

Register cleanup using Laravel scheduling.

A reasonable schedule:

```text
every 15 minutes
```

or:

```text
hourly
```

Choose an appropriate lightweight cadence.

The command itself determines expiration based on TTL.

Do NOT introduce Redis or queues for cleanup.

Document the production scheduler requirement:

```bash
php artisan schedule:run
```

via the normal server cron/scheduler mechanism.

---

# 36. Immediate Cleanup

The architecture should support deleting operation files immediately when appropriate.

However, do not automatically destroy successful output before the user has downloaded it.

Expected lifecycle:

```text
operation created
↓
processing
↓
result available
↓
download window
↓
TTL cleanup
```

Failed operations should be eligible for immediate cleanup after safe logging.

---

# 37. Failure Handling

Create application-specific exceptions rather than leaking raw process errors.

Examples:

```text
InvalidPdfException
EncryptedPdfException
PdfProcessingException
ProcessingTimeoutException
PdfBinaryUnavailableException
```

Only implement exceptions that provide real value.

Do not create dozens of speculative exception classes.

---

# 38. Public Error Responses

Future public processing failures should eventually map to understandable errors such as:

```text
This file does not appear to be a valid PDF.
```

```text
This PDF is password protected.
```

```text
We couldn't process this PDF.
```

```text
Processing took too long. Try a smaller file.
```

Do NOT expose:

- absolute paths
- shell commands
- qpdf command arguments
- stack traces
- environment variables
- internal exception class names
- raw qpdf diagnostics

---

# 39. Logging

Log operational failures using Laravel logging.

Useful internal context may include:

```text
operation ID
processor
failure category
exit code
duration
number of files
file sizes
```

Do NOT log:

- uploaded document contents
- PDF passwords
- download tokens
- full absolute paths unless genuinely necessary
- raw sensitive command arguments

Prefer safe structured context.

---

# 40. Processing Metrics

Capture basic processing duration internally where practical.

Do not build analytics dashboards.

Future tools should be able to know:

```text
processing started
processing completed
processing duration
processing failed
```

Do not persist this to a new database table yet.

---

# 41. Rate Limiting

Use the existing:

```text
tools
```

rate limiter for future processing endpoints.

Use:

```text
tool-download
```

for download routes.

Do not create unlimited anonymous processing endpoints.

Do not add Redis merely for rate limiting.

---

# 42. Upload Request Foundation

Create reusable request/validation infrastructure suitable for future PDF tools.

For example:

```text
app/
└── Http/
    └── Requests/
        └── Tools/
            └── Pdf/
                └── PdfUploadRequest.php
```

Do not force every future tool to use exactly the same request class if their requirements differ.

Prefer reusable validation rules/components where appropriate.

For example:

```text
ValidPdf
```

may be more reusable than one enormous request class.

---

# 43. Custom Validation Rule

Consider creating an application-specific PDF validation rule.

Example:

```text
app/Rules/ValidPdf.php
```

The rule may coordinate:

- Laravel file validation
- MIME inspection
- structural validation

However, avoid performing expensive binary processing multiple times.

Design validation so qpdf inspection results can be reused where practical.

Do not blindly execute qpdf repeatedly for the same upload.

---

# 44. Processing Context

Future tool actions should receive validated/controlled inputs rather than raw HTTP request objects where possible.

Prefer:

```text
Controller
    ↓
Validated request
    ↓
Tool Action
    ↓
Operation service
    ↓
PDF processor
```

Avoid:

```text
Controller
    ↓
giant controller containing filesystem + qpdf + download logic
```

Keep controllers thin.

---

# 45. No Tool-Specific Processing Yet

Do NOT implement application actions such as:

```text
MergePdf
SplitPdf
CompressPdf
RotatePdf
ProtectPdf
UnlockPdf
```

in this ticket.

Low-level qpdf capabilities are allowed.

Actual user operations begin with:

```text
PDF-MERGE-001
```

---

# 46. No Fake Processing API

Do not create endpoints that pretend to process PDFs.

Do not return:

```json
{
    "status": "success"
}
```

without actually processing anything.

Only expose HTTP processing endpoints when a real tool uses them.

The reusable download infrastructure may be implemented and tested internally without exposing fake results in the UI.

---

# 47. Frontend Scope

This ticket is primarily backend infrastructure.

Do NOT redesign the existing tool pages.

Do NOT implement drag-and-drop upload UI yet unless a minimal reusable component is strictly necessary for validating integration.

The actual Merge PDF interface belongs to:

```text
PDF-MERGE-001
```

Keep existing placeholder workspaces intact.

---

# 48. Existing Ads

Do not modify the advertising architecture unless required to preserve compatibility.

Processing infrastructure must remain independent of advertising.

Ads must never influence:

- validation
- processing
- download authorization
- cleanup
- operation lifetime

---

# 49. Existing ToolRegistry

Do not move processing logic into:

```text
ToolRegistry
```

ToolRegistry describes/discovers tools.

It should not execute them.

Maintain separation:

```text
ToolRegistry
    = metadata/discovery

PDF Processor
    = low-level PDF engine

Tool Action
    = future application operation

Tool Operation
    = temporary operation lifecycle
```

---

# 50. No Database Requirement

Do NOT introduce a processing database table unless implementation proves that filesystem-backed synchronous operations cannot satisfy the requirements.

Preferred MVP architecture:

```text
anonymous
+
synchronous
+
filesystem-backed
+
temporary
```

Do not add:

```text
pdf_jobs
tool_operations
downloads
uploaded_files
```

tables merely for future possibilities.

If a database becomes genuinely necessary, STOP and report why before implementing it.

---

# 51. Concurrency

Operation directories must be isolated.

Two users processing documents simultaneously must never share:

- input files
- output files
- tokens
- operation directories

Use cryptographically strong/unique operation identifiers.

Never use global filenames such as:

```text
input.pdf
result.pdf
```

outside an isolated operation directory.

Inside an isolated directory, controlled filenames are acceptable.

---

# 52. Race Conditions

Cleanup must not accidentally remove an actively processing operation.

Implement a simple lifecycle-safe mechanism.

Possible approaches include:

- operation timestamps/state markers
- processing lock file
- last-modified safeguards

Choose the simplest robust solution.

Do not create a complex distributed lock system.

Cleanup should only remove clearly stale operations.

---

# 53. Operation Metadata

If filesystem metadata is needed, keep it minimal.

Example:

```json
{
    "created_at": "...",
    "status": "completed"
}
```

Do not store:

- passwords
- raw request data
- IP addresses unless necessary
- user agent
- document content
- analytics profiles

Do not build a filesystem database.

Only persist metadata required for secure operation lifecycle/download behavior.

---

# 54. Token Persistence

If a download token must survive between processing and download, store only what is necessary inside the isolated operation.

Prefer storing a hash of the token rather than plaintext where practical.

For example:

```text
SHA-256(download-token)
```

The client receives the original opaque token.

The operation stores the hash.

When downloading:

```text
hash(provided token)
```

is compared using a timing-safe mechanism where appropriate.

Do not log either value.

---

# 55. File Permissions

Use Laravel's private filesystem abstraction.

Do not make operation directories world-readable unnecessarily.

Do not use public visibility.

Do not expose them through Laravel's public storage symlink.

Document any production filesystem permission requirements.

---

# 56. qpdf Binary Availability

Create a clean way to determine whether qpdf is available.

For example:

```text
QpdfProcessor::available()
```

or an infrastructure health method.

Do not execute a version command on every user request unnecessarily.

The application must fail predictably if qpdf is unavailable.

A missing binary must not result in:

```text
500 + raw process exception
```

for future public tool requests.

---

# 57. Binary Version

Provide a way to retrieve the qpdf version for:

- diagnostics
- tests
- deployment verification

Do not expose it publicly unless needed.

It may be reported through development/testing infrastructure.

---

# 58. Windows Development Compatibility

The local environment is Windows with Laravel Herd.

Implementation must work correctly with Windows filesystem paths.

Do not assume:

```text
/var/www/...
```

Do not build paths manually using hard-coded `/`.

Use Laravel/PHP filesystem/path facilities.

The same architecture must remain deployable to Linux production later.

---

# 59. Cross-Platform Binary Configuration

Do not hard-code:

```text
C:\Program Files\...
```

inside application code.

Use:

```text
PDF_QPDF_BINARY
```

when a full path is required.

Default:

```text
qpdf
```

so PATH-based installations work.

This allows production to use:

```text
/usr/bin/qpdf
```

without code changes.

---

# 60. Tests — General

Use Pest.

Tests must not depend unnecessarily on the developer machine having qpdf installed.

Separate:

```text
application/service tests
```

from:

```text
real binary integration tests
```

where appropriate.

Mock/fake process execution for deterministic unit/application tests.

When qpdf is available locally, include a small integration verification where valuable.

Do not make the entire test suite fail solely because an optional local binary integration fixture is unavailable unless qpdf is now an explicit required development dependency.

---

# 61. PDF Fixtures

Create minimal safe test fixtures.

Include:

- valid small PDF
- invalid fake `.pdf`
- corrupted PDF where useful
- encrypted PDF only if needed for testing detection

Keep fixtures tiny.

Do not add copyrighted documents or large binary files.

Store fixtures in the appropriate test fixture directory.

---

# 62. Upload Validation Tests

Test:

- valid PDF accepted by validation infrastructure
- `.txt` renamed to `.pdf` rejected
- invalid PDF rejected
- oversized file rejected
- too many files rejected
- malformed upload handled safely

Where expensive binary validation is mocked, include separate processor tests.

---

# 63. Operation Tests

Test:

- operation ID is generated
- operation directory is isolated
- input directory exists
- output directory exists
- user filename does not determine storage path
- separate operations cannot collide
- paths remain underneath configured tools root
- invalid identifiers cannot escape storage root

---

# 64. Processor Tests

Test:

- configured binary is used
- command arguments are structured safely
- timeout is enforced
- successful execution returns controlled result
- failed process maps to `PdfProcessingException`
- timeout maps to the correct exception
- unavailable qpdf maps to controlled failure
- sensitive arguments are not included in public exceptions

---

# 65. PDF Inspection Tests

Test appropriate inspection behavior:

- valid PDF recognized
- invalid PDF rejected
- page count can be obtained
- encrypted state can be distinguished where supported
- corrupt PDF does not crash the application

---

# 66. Download Tests

Test:

- valid token can retrieve result
- invalid token returns appropriate failure
- random operation ID cannot retrieve result
- expired/missing operation cannot download
- output outside the operation directory cannot be downloaded
- path traversal attempts fail
- download has appropriate PDF content type
- download has safe Content-Disposition
- download route uses appropriate rate limiting

---

# 67. Cleanup Tests

Test:

- expired operations are deleted
- recent operations remain
- active operations are not deleted
- cleanup cannot delete outside the tools storage root
- malformed operation directories are handled safely
- cleanup command completes successfully when no operations exist

---

# 68. Password Safety Tests

Where password-capable infrastructure exists, verify:

- password does not appear in logs
- password does not appear in public exception output
- password does not appear in operation metadata
- password does not appear in generated URLs

Do not implement Protect/Unlock workflows just to satisfy these tests.

---

# 69. Security Tests

Add meaningful coverage for:

```text
../
..\ 
absolute paths
unexpected operation IDs
unexpected output references
invalid tokens
```

Do not rely solely on validation regex.

Filesystem containment must be enforced server-side.

---

# 70. Performance Tests

Do not introduce benchmark suites.

However, tests should ensure process timeouts are configured and operation cleanup does not scan arbitrary unrelated filesystem locations.

Keep the test suite fast.

---

# 71. Configuration

Add relevant environment examples to:

```text
.env.example
```

Expected additions:

```text
PDF_QPDF_BINARY=qpdf
PDF_PROCESS_TIMEOUT=30
```

Do not duplicate settings that already exist.

Existing:

```text
TOOLS_MAX_UPLOAD_SIZE_MB=50
TOOLS_MAX_FILES=20
TOOLS_TEMPORARY_FILE_TTL=60
TOOLS_RATE_LIMIT=30
TOOL_DOWNLOAD_RATE_LIMIT=60
```

must remain authoritative for their respective platform limits.

---

# 72. Production Deployment Documentation

Add concise documentation for production requirements.

Document at minimum:

```text
qpdf must be installed
```

The configured application/PHP user must be able to:

```text
execute qpdf
read/write private tool storage
delete expired operation directories
```

Also document Laravel scheduler requirements for cleanup.

Do not create a huge deployment manual.

Keep it directly relevant to PDF processing.

---

# 73. Privacy

The processing foundation must support the privacy statement that uploaded files are temporary.

Do not claim files are deleted "immediately" if successful outputs remain available for the configured TTL.

The accurate model is:

```text
Files are stored temporarily for processing and automatically removed after expiration.
```

Actual public copy can be finalized during PDF-MERGE-001.

---

# 74. No Third-Party Uploads

Do not upload PDFs to external APIs/services.

All processing in this architecture must happen on Benchly Labs infrastructure.

Do not introduce:

- CloudConvert
- Adobe APIs
- third-party PDF conversion APIs
- external temporary storage

unless explicitly requested later.

---

# 75. No Cloud Storage Yet

Keep processing on the existing private local filesystem.

Do not introduce:

- S3
- Cloudflare R2
- Azure Blob
- Google Cloud Storage

The filesystem abstraction should still make migration possible later.

---

# 76. No Antivirus Requirement Yet

Do not introduce ClamAV or external malware scanning in this ticket unless an actual requirement is discovered.

PDF structural validation and strict processing isolation are required.

Additional malware scanning can be evaluated later.

Do not expand scope unnecessarily.

---

# 77. No OCR

Do not implement OCR.

Do not install:

- Tesseract
- OCRmyPDF

OCR is outside the MVP processing foundation.

---

# 78. No Compression Engine Yet

Do not attempt to implement:

```text
Compress PDF
```

using qpdf during this ticket.

Compression behavior and quality levels require their own ticket and technical evaluation.

Do not assume qpdf alone provides the desired user-facing compression behavior.

---

# 79. No Rendering Engine Yet

Do not implement:

```text
PDF to JPG
```

during this ticket.

qpdf does not replace a PDF rendering engine.

Rendering engine selection belongs to the PDF-to-image implementation ticket.

Keep the processor architecture open to:

```text
QpdfProcessor
PdfRenderProcessor
```

without choosing the rendering implementation now.

---

# 80. No Frontend Tool Functionality

The following existing pages must remain placeholders from a processing perspective:

```text
/pdf/merge
/pdf/split
/pdf/compress
/pdf/to-jpg
/pdf/from-jpg
/pdf/rotate
/pdf/extract-pages
/pdf/delete-pages
/pdf/protect
/pdf/unlock
```

Do not make any of these tools appear operational.

The first actual working tool will be implemented by:

```text
PDF-MERGE-001
```

---

# 81. Acceptance Criteria

PDF-CORE-001 is complete when all of the following are true:

1. Existing FOUNDATION-001 functionality remains intact.

2. qpdf is established as the first structural PDF processing engine.

3. qpdf binary location is configurable.

4. qpdf availability can be checked cleanly.

5. qpdf version can be determined for diagnostics.

6. Binary execution is performed safely.

7. User input is never concatenated into unsafe shell command strings.

8. External processing has a configurable hard timeout.

9. A PDF processor abstraction exists.

10. Controllers are not responsible for constructing qpdf commands.

11. PDF structural validation infrastructure exists.

12. Non-PDF files renamed `.pdf` can be rejected.

13. Invalid/corrupt PDFs fail safely.

14. Encrypted PDFs can be distinguished from invalid PDFs where supported.

15. PDF page count infrastructure exists.

16. Existing upload size limits are respected.

17. Existing file-count limits are respected.

18. Each processing operation receives an opaque UUID/ULID identifier.

19. Each operation has isolated private storage.

20. Operation input/output directories are controlled server-side.

21. Original filenames do not determine physical storage paths.

22. Arbitrary filesystem paths cannot be supplied by clients.

23. Output validation infrastructure exists.

24. Secure temporary download infrastructure exists.

25. Download URLs do not expose filesystem paths.

26. Anonymous downloads require an unguessable capability/token.

27. Download tokens are generated securely.

28. Download tokens are not logged.

29. Downloads are served through Laravel.

30. Tool storage remains private.

31. Download responses use safe filenames.

32. Download rate limiting is applied.

33. A stale-operation cleanup command exists.

34. Cleanup uses the configured TTL.

35. Cleanup is registered with Laravel scheduling.

36. Cleanup cannot delete outside the configured tools root.

37. Active operations are protected from accidental cleanup.

38. Failed operations can be safely cleaned.

39. Processing failures use controlled application exceptions.

40. Raw qpdf errors are not exposed publicly.

41. Passwords cannot leak through the infrastructure.

42. Operational failures are logged safely.

43. No database table was introduced without necessity.

44. No queue was introduced.

45. Redis was not introduced.

46. Ghostscript was not introduced.

47. ImageMagick was not introduced.

48. LibreOffice was not introduced.

49. No third-party processing service was introduced.

50. No individual PDF tool has been implemented.

51. Existing public routes still work.

52. Existing advertising behavior still works.

53. Existing sitemap still works.

54. Existing SEO behavior still works.

55. Existing FOUNDATION-001 tests continue to pass.

56. New PDF-core tests pass.

57. TypeScript verification passes.

58. Frontend production build passes.

59. PHP formatting passes.

60. Production qpdf/scheduler requirements are documented.

---

# 82. Required Verification

Before reporting completion, run:

```bash
php artisan test
```

Run:

```bash
./vendor/bin/pint --test
```

or the project's established Pint verification command.

Run:

```bash
pnpm exec tsc --noEmit
```

Run:

```bash
pnpm build
```

Check qpdf:

```bash
qpdf --version
```

Inspect PHP limits where practical:

```bash
php -i
```

or targeted commands for:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Inspect Laravel routes.

Verify:

```text
/tools/download/...
```

or the selected equivalent download route behaves correctly.

Verify:

```bash
php artisan tools:cleanup
```

runs safely.

Verify the scheduled cleanup task is registered.

Do not report completion until failures introduced by this ticket have been resolved.

---

# 83. Completion Report

When finished, provide:

## qpdf

Report:

```text
Installed: yes/no
Version: ...
Configured binary: ...
Laravel invocation: working/not working
```

If missing, provide the exact action required.

---

## Architecture

Report the final structure used for:

```text
PDF processor
PDF inspection
tool operation lifecycle
uploads
downloads
cleanup
exceptions
```

---

## Important Files Created

List important files created.

---

## Important Files Modified

List important files modified.

---

## Configuration

Report all new configuration.

For example:

```text
PDF_QPDF_BINARY=qpdf
PDF_PROCESS_TIMEOUT=30
```

Do not invent values.

---

## Operation Storage

Report the final operation structure.

Example:

```text
storage/app/private/tools/{operation-id}/
├── input/
└── output/
```

---

## Download Security

Report:

- URL structure
- token strategy
- token storage strategy
- expiration behavior
- path containment strategy

Do not output actual tokens.

---

## Cleanup

Report:

- command
- schedule
- TTL source
- active-operation protection

---

## PHP Environment

Report detected:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Explicitly flag any value that conflicts with Benchly Labs' configured 50 MB upload limit.

---

## Tests

Report the exact final result.

Example:

```text
Tests: XX passed
Assertions: XX
```

Use actual numbers.

---

## Formatting

Report the Pint result.

---

## TypeScript

Report:

```bash
pnpm exec tsc --noEmit
```

result.

---

## Build

Report:

```bash
pnpm build
```

result.

---

## Production Requirements

List required server dependencies/configuration.

At minimum address:

```text
qpdf
filesystem permissions
Laravel scheduler
PHP upload limits
```

---

## Deviations

List any deviation from this ticket and why.

If none:

```text
No deviations.
```

---

# 84. Important Implementation Rules

Follow these throughout implementation:

1. Inspect the existing implementation before modifying it.

2. Preserve the existing FOUNDATION-001 architecture where sound.

3. Laravel remains the source of truth.

4. qpdf is infrastructure, not application architecture.

5. Do not expose qpdf directly to controllers.

6. Do not construct shell commands from concatenated user input.

7. Never trust browser-provided MIME information alone.

8. Never trust `.pdf` extensions alone.

9. Never trust original filenames.

10. Never allow users to supply filesystem paths.

11. Never store tool uploads publicly.

12. Never expose private filesystem paths.

13. Never expose raw binary errors publicly.

14. Never log passwords.

15. Never log download tokens.

16. Never include passwords in operation metadata.

17. Never include passwords in URLs.

18. Every operation must be isolated.

19. Every external process must have a timeout.

20. Output must be verified rather than trusting exit code alone.

21. Downloads must flow through Laravel.

22. Anonymous downloads require an opaque capability.

23. Cleanup must never operate outside the configured tools root.

24. Active processing operations must not be removed by cleanup.

25. Reuse existing centralized tool limits.

26. Do not duplicate configuration values.

27. Keep controllers thin.

28. Keep processor code independent of HTTP concerns.

29. Keep ToolRegistry independent of processing.

30. Do not introduce database persistence without a demonstrated need.

31. Do not introduce queues.

32. Do not introduce Redis.

33. Do not introduce Ghostscript.

34. Do not introduce ImageMagick.

35. Do not introduce LibreOffice.

36. Do not introduce OCR.

37. Do not introduce cloud storage.

38. Do not introduce external PDF APIs.

39. Do not implement Merge PDF.

40. Do not implement Split PDF.

41. Do not implement Compress PDF.

42. Do not implement Rotate PDF.

43. Do not implement PDF to JPG.

44. Do not implement JPG to PDF.

45. Do not implement Extract Pages.

46. Do not implement Delete Pages.

47. Do not implement Protect PDF.

48. Do not implement Unlock PDF.

49. Do not redesign existing public pages.

50. Run and verify the complete test/build suite before completion.

---

# 85. Scope Boundary

This ticket establishes:

```text
PDF PROCESSING INFRASTRUCTURE
```

It does NOT establish:

```text
PDF TOOL FUNCTIONALITY
```

Architecture after this ticket:

```text
                    ToolRegistry
                         │
                         │ metadata
                         ▼
                    Tool Pages
                         │
                         │ future request
                         ▼
                  Tool-specific Action
                         │
                         ▼
                  ToolOperation
                   /          \
                  /            \
           private input    private output
                  │
                  ▼
             PdfProcessor
                  │
                  ▼
             QpdfProcessor
                  │
                  ▼
                 qpdf
```

Future rendering tools may use:

```text
Tool-specific Action
        │
        ▼
PdfRenderProcessor
        │
        ▼
Rendering Engine
```

without changing the application-level architecture.

---

# 86. Next Ticket

After this foundation is complete and verified, the next ticket will be:

```text
PDF-MERGE-001 — Merge PDF
```

That ticket will implement the first complete vertical slice:

```text
Visit /pdf/merge
        ↓
Select PDFs
        ↓
Validate
        ↓
Reorder files
        ↓
Upload
        ↓
Create operation
        ↓
Merge through qpdf
        ↓
Validate result
        ↓
Show success state
        ↓
Download
        ↓
Temporary retention
        ↓
Automatic cleanup
```

The Merge implementation should consume the infrastructure created by PDF-CORE-001 rather than introducing a second processing architecture.

---

# 87. Stop Condition

Once PDF-CORE-001:

- is implemented
- is tested
- passes formatting
- passes TypeScript verification
- builds successfully
- qpdf status has been verified
- cleanup has been verified
- download security has been verified
- production requirements have been documented
- completion report has been produced

STOP.

Do NOT automatically begin:

```text
PDF-MERGE-001
```

Wait for the next instruction.
