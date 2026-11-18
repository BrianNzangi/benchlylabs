# PDF-SPLIT-001 — Implementation

## Status

Implemented on 2026-10-04.

## Delivered workflow

- `GET /pdf/split` renders a dedicated responsive Inertia interface.
- `POST /pdf/split/inspect` validates and inspects one PDF, stores it privately, and returns safe source metadata plus an opaque processing capability.
- `POST /pdf/split/process` authorizes the inspected operation without re-uploading the source and supports Extract pages, Split by ranges, and Every page.
- Both processing endpoints use the existing `tools` rate limiter.
- The UI includes a single-file dropzone, real upload progress, inspected source metadata, accessible mode controls, extract syntax guidance, add/remove range rows, output-count warnings, processing state, result lists, Download all, individual downloads, source replacement, and full reset.

## Architecture and security

- Reused `ValidPdf`, `PdfInspector`, `ToolOperation`, `ToolOperationManager`, `PdfOutputValidator`, `QpdfProcessor`, cleanup scheduling, private storage, and capability downloads.
- Added an inspected operation state. The active `.processing` marker is removed while awaiting user input and restored only when Stage 2 starts.
- Stage 2 requires a random 64-character capability whose hash alone is stored in operation metadata. UUID knowledge is insufficient.
- Invalid selections do not consume the capability, allowing the user to correct input. Once processing starts, the capability is removed to prevent replay.
- `PdfPageSelection` accepts only positive page numbers, commas, whitespace, and forward ranges. It expands to integers, rejects reversed/out-of-bounds ranges, and deduplicates overlapping Extract selections while preserving first occurrence order.
- Raw page syntax is never passed to qpdf. `QpdfProcessor::extractPages()` accepts only normalized positive integers and uses structured process arguments.
- All physical outputs use server-controlled names. Range outputs may overlap independently.
- Every generated PDF is structurally inspected and must have the expected page count. Any processing or integrity failure removes the complete operation and exposes no partial output.
- Multi-output operations create `split-pdf.zip` with server-controlled flat entry names. The archive is reopened and its entry count is verified.
- The existing download architecture now supports allow-listed operation output IDs. Paths remain server metadata, arbitrary filenames cannot be resolved, and PDF/ZIP downloads preserve `private, no-store` and `nosniff` headers.
- No database persistence, authentication, queues, Redis, R2, PDF.js, OCR, or additional PDF engine was introduced.

## Safe response shapes

Inspection returns only operation ID, processing capability, display filename, file size, page count, and expiration. Processing returns result filenames, sizes, page counts, capability URLs, aggregate size, and expiration. Filesystem paths, hashes, qpdf commands, and raw diagnostics are never returned.

## Configuration

```dotenv
PDF_SPLIT_MAX_OUTPUTS=50
```

Existing upload, TTL, qpdf binary, and process timeout settings remain authoritative. Production requires the PHP ZIP extension.

## Important files

- `app/Actions/Tools/Pdf/InspectPdfForSplit.php`
- `app/Actions/Tools/Pdf/SplitPdf.php`
- `app/Services/Pdf/PdfPageSelection.php`
- `app/Http/Requests/Tools/Pdf/InspectSplitPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessSplitPdfRequest.php`
- `app/Http/Controllers/Tools/Pdf/SplitPdfInspectionController.php`
- `app/Http/Controllers/Tools/Pdf/SplitPdfController.php`
- `resources/js/pages/tools/pdf/split.tsx`

## Verification

- PHP ZIP extension: enabled.
- qpdf: 12.4.2.
- Real disposable four-page PDF:
  - Extract pages 1 and 3 produced a two-page PDF.
  - Ranges 1–2 and 3–4 each produced two-page PDFs.
  - Every-page mode produced four one-page PDFs.
  - ZIP verification found the expected two entries.
- Focused parser, authorization, endpoint, qpdf argument, ZIP, and download tests passed.
- Full Pest suite: 65 tests, 262 assertions passed.
- Laravel Pint passed and formatted the changed PHP files.
- TypeScript `--noEmit` passed.
- Vite production build passed.
- Automated browser-control surfaces were unavailable, so final interactive desktop/mobile visual verification remains a manual check at `/pdf/split`.

## Scope notes

Visual page previews and thumbnails are intentionally absent because the specification explicitly excludes PDF.js and graphical page selection. Individual results are shown as a compact accessible list for up to the configured 50-output maximum. An inspected operation abandoned through source replacement remains private and is removed by TTL cleanup.
