# PDF-DELETE-PAGES-001 — Implementation

## Status

Implemented on 2026-10-05.

## Delivered

- Added `/pdf/delete-pages` as a dedicated responsive Inertia tool page.
- Added single-PDF upload/inspection and processing routes:
  - `POST /pdf/delete-pages/inspect`
  - `POST /pdf/delete-pages/process`
- Reused the existing single-source inspection action, private operation storage, hashed processing capability, expiration, cleanup, qpdf extraction, output validation, secure download, analytics, and rate limiting.
- Added a page deletion field with comma/range syntax, live removed/remaining counts, delete-all protection, one-page protection, processing state, reset/source replacement, privacy copy, and required ad placements.
- Added `PdfPageSelection::remaining()` to compute the ascending server-side complement. Duplicate and overlapping deletion selections are normalized by the shared parser.
- Delete processing calls the existing controlled `QpdfProcessor::extractPages()` with only the computed surviving page IDs. Raw deletion syntax is never passed to qpdf.
- Added output page-count integrity validation and a controlled public filename of `pages-removed.pdf`.
- Invalid selections are rejected before capability consumption so users can correct their input. Failed processing removes the entire operation and logs only safe context.

## Security and lifecycle

Stage 2 requires the same random, expiration-bound, hashed capability used by Split and Rotate. An operation UUID alone is insufficient. Physical paths, metadata paths, qpdf commands, capability hashes, and raw processor errors are never returned. The original source file is never modified.

Deleting every page is rejected before qpdf. A single remaining page is valid. One-page PDFs show a clear no-removable-pages state and cannot submit a deletion operation.

## Important files

- `app/Actions/Tools/Pdf/DeletePdfPages.php`
- `app/Actions/Tools/Pdf/DeletePdfPagesResult.php`
- `app/Services/Pdf/PdfPageSelection.php`
- `app/Http/Requests/Tools/Pdf/InspectDeletePagesPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessDeletePagesPdfRequest.php`
- `app/Http/Controllers/Tools/Pdf/DeletePagesPdfInspectionController.php`
- `app/Http/Controllers/Tools/Pdf/DeletePagesPdfController.php`
- `resources/js/pages/tools/pdf/delete-pages.tsx`

## Configuration and environment

No new upload or processing configuration was introduced. Existing `TOOLS_MAX_UPLOAD_SIZE_MB`, `TOOLS_TEMPORARY_FILE_TTL`, `PDF_QPDF_BINARY`, PHP upload limits, and qpdf timeout remain authoritative.

## Verification

- Real qpdf 12.4.2 complement verification: a five-page source with pages `2,4` removed produced a valid three-page PDF containing the controlled remaining selection `1,3,5`.
- Focused Delete Pages tests cover complement calculation, single-page retention, delete-all rejection, capability behavior, action output metadata, inspection, and routes.
- Full Pest suite: 78 tests, 325 assertions passed.
- Laravel Pint passed.
- TypeScript `--noEmit` passed.
- Vite production build passed.
- PHP upload settings remain `50M` per file and `128M` request body.

## Scope notes

No thumbnails, PDF.js, graphical page editing, page rotation, extraction mode, compression, OCR, annotations, authentication, database persistence, queues, Redis, R2, or additional PDF engine was introduced. Automated browser-control surfaces were unavailable, so final interactive desktop/mobile visual verification remains a manual check at `/pdf/delete-pages`.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
