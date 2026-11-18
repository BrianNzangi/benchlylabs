# PDF-UNLOCK-001 — Implementation

## Status

Implemented on 2026-10-05.

## Delivered

- Added `/pdf/unlock` with two-stage encrypted-PDF inspection and password-based processing.
- Added `UnlockPdf` action and `QpdfProcessor::decrypt()` using qpdf's structured `--password=... --decrypt` invocation.
- Encrypted sources are accepted for inspection; unencrypted sources are rejected by the shared inspection flow.
- Output is validated as a non-encrypted PDF before completion and downloaded as `unlocked.pdf`.
- Added a focused React UI with password input, private-storage notice, processing state, errors, and secure download result.
- Fixed encrypted-source inspection to represent the passwordless page count as `0` in the shared inspection DTO instead of passing `null` into its integer field; the actual page count is verified after decryption.
- Reused operation capabilities, expiry, private storage, rate limits, and download infrastructure from existing PDF tools.

## Security

The supplied password is accepted only in the POST body, is not persisted in operation metadata/session/database/URLs/analytics/logs, and is unset in the action's `finally` block. As with Protect PDF, qpdf 12.4.2 documents password delivery through a command argument; no persistent password file is created. Production must enforce HTTPS.

## Important files

- `app/Actions/Tools/Pdf/UnlockPdf.php`
- `app/Actions/Tools/Pdf/UnlockPdfResult.php`
- `app/Http/Controllers/Tools/Pdf/UnlockPdfController.php`
- `app/Http/Controllers/Tools/Pdf/UnlockPdfInspectionController.php`
- `app/Http/Requests/Tools/Pdf/UnlockPdfRequest.php`
- `resources/js/pages/tools/pdf/unlock.tsx`

## Verification

- `pnpm exec tsc --noEmit` — passed.
- `pnpm build` — passed.
- PHP/Pest, Pint, route inspection, cleanup, and PHP configuration inspection could not run because PHP/Herd is not available on this shell PATH. No PHP test totals are reported as passing.
- Browser visual QA remains pending.

## Verification debt

PHP/Pest, Pint, route inspection, cleanup, and PHP configuration checks are pending because PHP/Herd is unavailable on the current shell PATH. No PHP test totals are represented as passing. Once the Herd executable is available, run the full Pest suite, `vendor/bin/pint --format agent`, `php artisan tools:cleanup`, `php artisan route:list`, and PHP configuration inspection, then update this record with the exact results.

## Scope

No packages, database tables, queues, Redis, R2, or authentication were added. The existing upload limit and temporary-file TTL are reused.
