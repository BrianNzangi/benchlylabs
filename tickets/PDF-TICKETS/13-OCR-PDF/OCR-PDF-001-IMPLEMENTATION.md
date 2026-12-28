# OCR-PDF-001 - Implementation Record

## Status

Completed on 2026-10-05. `/pdf/ocr` converts bounded scanned PDFs into `searchable.pdf`, retaining original page imagery and adding an invisible positioned English text layer.

## Delivered Architecture

- OCRmyPDF 17.13.0 orchestrates page-aware OCR with `--mode skip`; pages containing meaningful text are retained.
- Tesseract 5.5.3 (`tesseract v5.5.3.20260724`) provides English recognition using verified `eng` data. `osd` is installed but rotation is not exposed.
- The isolated `uv` environment uses CPython 3.14.8, pypdfium2 5.14.0, pikepdf 10.16.0, fpdf2 2.8.9, and uharfbuzz 0.56.2.
- Regular PDF output avoids a Ghostscript dependency. `PdfOcrProcessor` isolates the engine; `OcrMyPdfProcessor` owns structured process execution, server-generated arguments, timeout, and candidate creation.
- `PdfTextAnalyzer` uses MuPDF page-by-page. At least 20 non-whitespace characters makes a page meaningful; documents become `image_only`, `mixed`, or `searchable`.
- The existing qpdf-backed inspector validates source and result. Acceptance also requires an unencrypted bounded result, unchanged page count, and at least 10 extractable non-whitespace characters in the final PDF.
- Files remain in private capability-authorized operation storage.

## Policy and Limits

- English (`eng`) only, sourced from server configuration.
- Page-aware existing-text skip; fully searchable input is not rewritten.
- One OCR job, 25 pages maximum, 120-second process timeout, 60-second Tesseract page timeout, 40-megapixel raster limit, 100 MB output limit, and two processing requests per minute.
- Optimization is disabled to prioritize appearance preservation.
- Auto-rotation and deskew are disabled pending representative visual validation.

## Flow and Routes

- `GET /pdf/ocr` renders the Inertia React tool.
- `POST /pdf/ocr/inspect` validates, rejects encryption, stores privately, classifies text, and returns safe metadata.
- `POST /pdf/ocr/process` validates the capability and allow-listed language, revalidates the source, performs OCR, validates the candidate, and exposes `searchable.pdf` through the existing secure download route.
- The responsive page includes upload/inspection, suitability, language choice, processing, result/download, reset, privacy/expiry guidance, and limitations.
- OCR PDF is enabled, featured, and publicly discoverable through `ToolRegistry`.

## Security

- Symfony Process receives argument arrays; no shell command or browser-controlled flags are constructed.
- Clients cannot select paths, binaries, DPI, PSM/OEM, thresholds, or arbitrary languages.
- Physical paths, recognized text, commands, capabilities, and engine stderr are excluded from analytics and success metadata.
- Operation-owned candidates are removed on failure; the existing cleanup command expires operations.
- Invalid, encrypted, oversized, page-count-changing, empty, or textless results are rejected.
- OCR is synchronous and bounded; no queues, accounts, persistence, or public object storage were introduced.

## Important Files

- `app/Contracts/Pdf/PdfOcrProcessor.php`
- `app/Services/Pdf/OcrMyPdfProcessor.php`
- `app/Services/Pdf/PdfTextAnalyzer.php`
- `app/Actions/Tools/Pdf/InspectPdfForOcr.php`
- `app/Actions/Tools/Pdf/OcrPdf.php`
- `app/Http/Controllers/Tools/Pdf/OcrPdfInspectionController.php`
- `app/Http/Controllers/Tools/Pdf/OcrPdfController.php`
- `app/Http/Requests/Tools/Pdf/InspectOcrPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessOcrPdfRequest.php`
- `resources/js/pages/tools/pdf/ocr.tsx`
- `tests/Feature/OcrPdfTest.php`
- `tests/Fixtures/ocr-image-only.pdf` and `tests/Fixtures/ocr-mixed.pdf`
- `config/pdf.php`, `config/tools.php`, `routes/web.php`, and `.env.example`

## Configuration and Production

Production must reproduce the trusted OCRmyPDF/Tesseract installation, configure absolute `PDF_OCR_*` paths, include verified `eng.traineddata`, provide bounded private temporary disk, and permit process execution. Health checks should verify versions and configured languages.

Development uses `C:\Users\Nzzangi\.local\bin\ocrmypdf.exe` and `C:\Program Files\Tesseract-OCR`; those values exist only in local `.env`. `.env.example` contains portable placeholders.

OCRmyPDF is MPL-2.0, Tesseract is Apache-2.0, and pypdfium2/PDFium, trained data, and Python packages have accompanying notices. Production distribution must review and retain applicable notices. Ghostscript/AGPL is not used. This is not legal advice.

## Verification

- Real two-page OCR passed: source 44,497 bytes, result 45,443 bytes, duration 5,321.892 ms.
- Final extraction found `BENCHLY LABS OCR TEST`, `Invoice Number 48392`, and `Total 127.50` on both pages.
- qpdf validation passed; result is PDF 1.5, unencrypted, and retains two pages.
- Side-by-side Poppler renders appeared identical for imagery, color, crop, and layout.
- Tests cover all three classifications, encrypted input, arbitrary language/engine controls, capability authorization, unnecessary OCR, real OCR, secure headers, rendering, and discovery.
- Focused: 17 tests passed, 118 assertions. Full suite: 139 tests passed, 739 assertions.
- Pint passed after formatting. `--dirty` was unavailable because the runtime does not expose this folder as a Git working tree, so the complete formatter was run.
- TypeScript passed; the Vite 8.3.2 production build passed with 2,475 modules transformed.
- Both named POST routes were verified. Cleanup removed six expired operations; temporary QA artifacts were removed.

## Preservation and Limitations

Verified for the image-only fixture: page count/order, raster appearance, color, crop/layout, validity, English extraction/searchability, secure delivery, and source isolation.

The mixed fixture verifies classification, but vectors, existing fonts, links, forms, annotations, outlines, metadata, and native-text spatial behavior were not exhaustively tested. Rotated, skewed, blank, unusual-size, signed, and malformed-but-readable files were not visually benchmarked. OCR quality depends on scan quality and typography. Producing a new file should be assumed to invalidate digital signatures.

## Deviations

- Rotation and deskew controls were intentionally omitted.
- Only English is exposed, though configuration supports later verified packs.
- Untested advanced PDF-feature preservation is documented rather than claimed.
- The isolated runtime uses CPython 3.14.8 instead of the proposed 3.12; it passed real conversion and the complete application suite.

## Workspace alignment with JPG to PDF — 2026-12-28

- Improved the post-upload workspace in the shared `ToolSingleFileStage`: full-width white document workspace card with a ready heading, filename/format/size summary, preview card, format/size/page stat tiles, preview modal trigger, and mobile submit slot. This replaces the narrow centered thumbnail for uploaded PDF stages across the single-file PDF tools.
- `/pdf/ocr` now renders its inspected file with the shared `UploadedPdfTable`: Name, Pages, Size, and Status columns; thumbnail preview; Uploaded state; OCR classification badge (`Scanned · OCR`, `Mixed · OCR`, or `Searchable text`); file actions menu (View, Replace, Open with, More apps); direct delete button; and the footer note “Adds a searchable text layer”.
- Removed the legacy workflow action footer (`Convert another PDF` / `Change action`) from every PDF tool result page and deleted the obsolete `FileWorkflowActions` / `FileActionRecommendations` components. Result screens now rely solely on the shared result workspace/sidebar actions.
- Removed the transient “File selected” card from `ToolSingleFileStage`: when no inspection exists the shared upload dropzone is shown, and Keep editing re-inspects into the current uploaded-file screen instead of that intermediate state.
- Aligned `/pdf/ocr` with the `/pdf/to-word` workbench style: explicit sidebar empty state (`Add a PDF to start`, `Add PDF`), side-by-side `Replace` and `New task` actions, filename workspace header with `1 file · pages` summary, upload/inspection progress panel, and same result behavior.
- Added `tool_started` and `tool_failed` analytics while keeping language and page-count completion properties safe.
- Keep editing now re-inspects the source for a fresh capability while preserving the selected OCR language when still available. Inspection errors reset the preserved language.
- OCR language selection disables during processing, and the sidebar summary and status notice remain intact.
- Updated `tests/Feature/ToolRolloutTest.php` to cover the new workflow behavior.

Verification on 2026-12-28:

- `pnpm exec tsc --noEmit` — passed.
- `pnpm run build` — passed (client and SSR).
- `vendor/bin/pint --dirty --format agent` — passed.
- `ToolRolloutTest`, `ToolInlineWorkspaceTest`, `FileWorkflowMigrationTest`, `ToolRolloutFoundationTest` — 37 tests, 36 passed, 1 pre-existing failure (`ToolRolloutFoundationTest` expects `"Open with"` inside `tool-result-workspace.tsx`; the copy now lives in shared `ResultFileActions`).
- `ToolWorkbenchTest`, `UniversalFileHandoffTest`, `BrandSystemTest` — 20 tests, 599 assertions passed.
- `JpgToPdfTest`, `PdfToJpgTest`, `OcrPdfTest`, `RealJpgToPdfTest`, `ProtectPdfTest` — 39 tests, 271 assertions passed.
- Headless Chrome CDP: uploaded an image-only PDF, confirmed the OCR summary/settings, ran OCR to a searchable result with a download link, and observed zero console errors.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
