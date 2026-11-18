# PDF-PROTECT-001 — Implementation

## Status

Implemented on 2026-10-05.

## Delivered

- Added `/pdf/protect` with inspect and process endpoints.
- Reused the existing single-PDF validation, encrypted-source rejection, private operation storage, capability lifecycle, output validation, and secure download flow.
- Added server-side password validation: 8–128 characters, confirmation required, no trimming or composition rules.
- Added `ProtectPdf` orchestration and `QpdfProcessor::protect()` using qpdf 12.4.2 AES-256 (`--bits=256`) with separate random owner password semantics.
- Added a React UI with password and confirmation inputs, accessible visibility toggle, non-recovery warning, client-side guidance, processing state, result download, and password clearing after completion/reset.
- Added unit coverage for encrypted output handling and secret absence from operation metadata.

## Password handling

The exact password is sent only in the POST body. It is not written to operation metadata, session, database, URLs, filenames, analytics, logs, or responses. It is not trimmed. Unicode is passed unchanged to qpdf; qpdf 12.4.2 accepts text password arguments, but broader Unicode compatibility should receive additional viewer-specific testing before being marketed. The current qpdf CLI exposes password arguments to the local process invocation because qpdf 12.4.2's documented encryption interface provides password options but no stdin/file-descriptor password mode. No password file is created; the generated owner password exists only in memory and is unset in `finally`.

## qpdf verification

Local qpdf help was inspected with `qpdf --help=encryption`. The selected command uses `--encrypt --user-password=... --owner-password=... --bits=256 -- input output`. A disposable local run reported AESv3 for file, stream, and string encryption and demonstrated wrong-password rejection. The repository's tiny `valid.pdf` fixture is structurally damaged and qpdf repaired it with warnings, so clean correct-password/no-password/page-integrity verification should be repeated with a valid multi-page fixture in the Herd environment.

## Important files

- `app/Actions/Tools/Pdf/ProtectPdf.php`
- `app/Actions/Tools/Pdf/ProtectPdfResult.php`
- `app/Http/Controllers/Tools/Pdf/ProtectPdfController.php`
- `app/Http/Controllers/Tools/Pdf/ProtectPdfInspectionController.php`
- `app/Http/Requests/Tools/Pdf/ProtectPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/InspectProtectPdfRequest.php`
- `resources/js/pages/tools/pdf/protect.tsx`
- `tests/Unit/Actions/Tools/Pdf/ProtectPdfTest.php`

## Verification

- qpdf 12.4.2 help inspected; AES-256/AESv3 output observed in a disposable run.
- `pnpm exec tsc --noEmit` — passed.
- `pnpm build` — passed.
- PHP/Pest and Pint remain unavailable because PHP/Herd is not on this shell's PATH. They must be run from the Herd PHP environment; no PHP test totals are reported as passing.
- Automated browser visual QA was unavailable; manual desktop/mobile/password/download QA remains pending.

## Configuration and scope

No new packages, tables, queues, Redis, R2, or persistent secret storage were added. Production must enforce HTTPS for password submission. The existing upload limit is reused.
