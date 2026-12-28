# PDF-EXTRACT-PAGES-001 — Implementation

## Status

Implemented on 2026-10-05.

## Delivered

- Added `GET /pdf/extract-pages` and two-stage inspect/process POST endpoints.
- Added a focused Inertia React extraction page: upload one PDF, enter page numbers/ranges, extract, and download `extracted-pages.pdf`.
- Reused the existing split inspection flow, page-selection parser, qpdf processor, temporary private storage, capability token, output validation, expiry, and secure download route.
- Added server-side normalization and validation for page selections. Duplicate pages are removed, ranges are expanded, and selected pages remain in source order.
- Added output checks for encryption and exact page-count integrity before completion.
- Added extraction result and inspection flash props plus typed frontend result data.
- Added unit coverage for selection normalization/validation and extraction action behavior.

## Important files

- `app/Actions/Tools/Pdf/ExtractPdfPages.php`
- `app/Actions/Tools/Pdf/ExtractPdfPagesResult.php`
- `app/Http/Controllers/Tools/Pdf/ExtractPagesPdfController.php`
- `app/Http/Controllers/Tools/Pdf/ExtractPagesPdfInspectionController.php`
- `app/Http/Requests/Tools/Pdf/InspectExtractPagesPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessExtractPagesPdfRequest.php`
- `resources/js/pages/tools/pdf/extract-pages.tsx`
- `tests/Unit/Services/Pdf/PdfPageSelectionExtractTest.php`
- `tests/Unit/Actions/Tools/Pdf/ExtractPdfPagesTest.php`

## Security and operations

Uploads remain private and temporary. Processing requires the operation capability and an inspected operation state. The server, rather than the browser, determines the source page count and final selection. Download links are signed through the existing one-time operation download mechanism. No new dependency or extraction engine was introduced.

## Verification

- `pnpm exec tsc --noEmit` — passed.
- `pnpm build` — passed; Vite produced the production manifest and assets.
- PHP/Pest and Pint could not be executed in this shell because `php` is not available on PATH. Run `vendor/bin/pint --format agent` and the focused Pest files in the Laravel Herd PHP environment.
- Real qpdf verification remains to be run in the Herd/Windows environment with a multi-page source (`qpdf --empty --pages source.pdf 1,3-5,9 -- extracted-pages.pdf`, then `qpdf --check` and `qpdf --show-npages`).

## Limitations

Automated browser visual QA was not available in this execution environment. The UI follows the existing PDF tool patterns and includes the required ads, privacy copy, and result/download state; manual browser verification should confirm the final rendered layout and upload flow.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
