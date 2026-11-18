# PDF-CORE-001 — Implementation Record

Status: Complete  
Completed: 2026-10-04

Original ticket: [PDF-CORE-001.md](PDF-CORE-001.md)

## Delivered

- Configurable qpdf processor boundary
- Safe structured process arguments and hard execution timeout
- qpdf availability and version diagnostics
- PDF MIME, signature, structural, encryption, and page-count inspection
- Reusable PDF upload request and validation rule
- UUID-isolated private operation storage
- Controlled physical input and output filenames
- Output validation infrastructure
- Hashed anonymous download capability tokens
- Laravel-streamed private PDF downloads
- Expiring operations and conservative cleanup
- Active-operation marker protection
- Safe domain exceptions and structured logging context
- Production dependency and scheduler documentation

Existing PDF tool pages remain non-operational placeholders. No Merge, Split, Compress, conversion, encryption, or decryption workflow was implemented.

## Architecture

```text
Validated future request
        |
        v
Tool-specific action
        |
        v
ToolOperationManager
    |             |
 private input   private output
        |
        v
PdfProcessor contract
        |
        v
QpdfProcessor
        |
        v
qpdf
```

Primary components:

```text
app/Services/Pdf/Contracts/PdfProcessor.php
app/Services/Pdf/QpdfProcessor.php
app/Services/Pdf/PdfInspector.php
app/Services/Pdf/PdfOutputValidator.php
app/Services/Tools/ToolOperation.php
app/Services/Tools/ToolOperationManager.php
app/Services/Tools/ToolDownload.php
app/Services/Tools/ToolOperationCleanup.php
```

Controllers do not construct qpdf commands or accept filesystem paths.

## Operation Storage

```text
storage/app/private/tools/{uuid}/
├── .processing
├── operation.json
├── input/
│   ├── input-001.pdf
│   └── input-002.pdf
└── output/
    └── result.pdf
```

Original filenames never determine physical storage paths. Metadata contains only lifecycle and download information; it does not contain document contents, passwords, IP addresses, or plaintext download tokens.

## Upload Security

The reusable upload boundary validates:

- successful upload status
- platform file-count limit
- platform per-file size limit
- server-detected PDF MIME type
- `%PDF-` signature
- qpdf structural inspection

Plain text renamed with a `.pdf` extension is rejected.

## Process Security

qpdf commands use an argument array rather than a concatenated shell command. The binary name and timeout are read from configuration:

```text
PDF_QPDF_BINARY=qpdf
PDF_PROCESS_TIMEOUT=30
```

Raw qpdf diagnostics, command arguments, passwords, and absolute paths are not returned through public exceptions.

## Download Security

Route:

```text
GET /tools/download/{operation}/{token}
```

- The operation parameter must be a UUID.
- The token is a cryptographically generated 64-character capability.
- Only its SHA-256 hash is stored.
- Verification uses `hash_equals`.
- The requested output path is server-controlled.
- Responses use a sanitized filename, `application/pdf`, and `X-Content-Type-Options: nosniff`.
- Missing, invalid, or expired capabilities return `404`.
- The `tool-download` rate limiter is applied.

## Cleanup

Command:

```text
php artisan tools:cleanup
```

Schedule:

```text
Every 15 minutes, without overlapping
```

The cleanup service reads `TOOLS_TEMPORARY_FILE_TTL`, operates only through the private `tools` disk, ignores malformed/non-UUID directories, and skips operations with an active processing marker.

Production must invoke `php artisan schedule:run` every minute using the platform scheduler or cron facility.

## qpdf Status

```text
Installed locally: no
Detected version: unavailable
Configured binary: qpdf
Real Laravel invocation: unavailable until installation
```

Install the official 64-bit Windows MSVC qpdf distribution, make the executable available on `PATH`, or set `PDF_QPDF_BINARY` to the absolute executable path. Restart Herd after changing the process environment.

## PHP Environment

Detected Herd values:

```text
upload_max_filesize=2M
post_max_size=8M
memory_limit=128M
max_execution_time=0
```

`upload_max_filesize` and `post_max_size` conflict with the application's 50 MB per-file limit. Production and local Herd limits must be raised deliberately before real uploads are enabled. Proxy and web-server request limits must be aligned as well.

## Cloudflare Decision

Cloudflare R2 was not added because this ticket explicitly requires private local storage and excludes cloud storage.

Recommended current deployment model:

- place the Laravel application behind Cloudflare for TLS, WAF, bot protection, and edge rate limiting
- do not cache upload or private download responses
- route uploads through Laravel for validation
- process PDFs on the same host as qpdf

R2 can be evaluated later when processing becomes multi-node or independently scalable. Direct-to-R2 uploads would still require Laravel-controlled object keys, short-lived capabilities, server-side content validation, application-driven deletion, and local staging for qpdf.

## Important Files Created

```text
app/Console/Commands/CleanupToolOperations.php
app/Http/Controllers/ToolDownloadController.php
app/Http/Requests/Tools/Pdf/PdfUploadRequest.php
app/Rules/ValidPdf.php
app/Services/Pdf/Contracts/PdfProcessor.php
app/Services/Pdf/Exceptions/*
app/Services/Pdf/PdfInspection.php
app/Services/Pdf/PdfInspector.php
app/Services/Pdf/PdfOutputValidator.php
app/Services/Pdf/QpdfProcessor.php
app/Services/Tools/ToolDownload.php
app/Services/Tools/ToolOperation.php
app/Services/Tools/ToolOperationCleanup.php
app/Services/Tools/ToolOperationManager.php
config/pdf.php
docs/pdf-processing.md
```

## Important Files Modified

```text
.env.example
app/Providers/AppServiceProvider.php
routes/console.php
routes/web.php
tests/Pest.php
```

Laravel Boost 2.10.1 was installed as a development dependency because the repository's `AGENTS.md` required its setup before application changes.

## Verification

Final result at ticket completion:

```text
Pest: 34 tests passed, 150 assertions
Pint: passed
TypeScript: passed
Production build: passed in 1.52 seconds
Route inspection: passed
Schedule inspection: passed
tools:cleanup: passed, 0 expired operations removed
```

## Deviations

- qpdf was not installed automatically because the ticket prohibits silently installing binaries. Process behavior is covered with deterministic Laravel process fakes.
- `pint --dirty` was unavailable because the directory had no Git metadata. Full-project Pint formatting and verification were used instead.
