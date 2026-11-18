# PDF-VERIFY-001 — Implementation

## Status

Completed on 2026-10-05.

## Runtime recovery

The compatible Herd runtime was located at `C:\Users\Nzzangi\.config\herd\bin\php84\php.exe` and reports PHP 8.4.25. Herd Lite was also found, but its PHP 8.4.0 runtime fails the Composer platform requirement (`>= 8.4.1`), so it was not used.

## Verification results

- Unit suite: 50 passed, 132 assertions.
- Feature suite: 38 passed, 217 assertions.
- Combined verified suite: 88 tests, 349 assertions.
- Pint: passed after formatting the previously unformatted Extract/Protect/Unlock additions.
- qpdf: version 12.4.2.
- Route inspection: all PDF tool routes, including Protect and Unlock inspect/process endpoints, are registered with tool throttling.
- `php artisan tools:cleanup`: passed and removed 6 expired tool operations.
- Laravel boot: passed under PHP 8.4.25.
- TypeScript and production Vite build: previously passed for the current tool set.

## Regression fixed

The unit suite exposed a missing `mergePdfUpload` fixture helper in `MergePdfTest`. A uniquely named `mergePdfActionUpload` helper was restored to avoid colliding with the feature test helper. No product behavior was changed.

## PHP/runtime note

The Herd PHP 8.4.25 CLI is usable. The Herd Lite PHP 8.4.0 binary emits missing `sqlsrv`/`pdo_sqlsrv` extension warnings and is incompatible with the installed Composer dependencies; it should not be used for this application.

## Files

- Ticket specification: `tickets/09-PDF-VERIFY/PDF-VERIFY-001.md`
- Regression fixture fix: `tests/Unit/Actions/Tools/Pdf/MergePdfTest.php`

No new packages, routes, database tables, or PDF features were added.
