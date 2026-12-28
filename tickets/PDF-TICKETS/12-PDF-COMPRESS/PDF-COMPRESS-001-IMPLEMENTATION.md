# PDF-COMPRESS-001 - Implementation Record

## Status

Implemented and verified on 2026-10-05. The operational page is `http://benchlylabs.test/pdf/compress`.

Production deployment remains gated on confirmation that Benchly Labs will comply with the applicable MuPDF AGPL obligations or obtain/use an appropriate commercial MuPDF license. Local development and verification were authorized; this record does not claim that a commercial license exists and is not legal advice.

## Engine and Dependency Decision

- Compressor: MuPDF `mutool clean`.
- Installed executable: user-local official Artifex Windows build; the absolute path is present only in the uncommitted `.env`.
- Verified output: `mutool version 1.28.5`.
- Official archive SHA-256: `13476A53E84F5527983158ACB6442C7853B3CDC022F3B24880780DCFBA1FCC99`.
- qpdf 12.4.2: source/candidate structural inspection, encryption detection, and page-count verification.
- Poppler `pdftoppm` 26.07.0: rendered visual regression verification only.
- License: MuPDF is offered under AGPL and commercial Artifex licensing. Production release requires the explicit licensing decision above.

qpdf was retained as validator rather than presented as a complete compressor because it does not provide the required controlled DPI downsampling policy. Ghostscript was not installed. ImageMagick, LibreOffice, and browser rasterization were not introduced.

An initial MuPDF policy using `-gggg` and `-Z` produced a structurally valid/searchable text fixture whose page rendered blank in Poppler. Visual QA caught the defect. The delivered conservative policy uses `-gg`, omits object-stream generation, and passed the same render/preservation checks.

## Compression Policy

All presets use server-generated structured arguments only:

- garbage collection and xref compaction: `-gg`;
- deflate uncompressed streams: `-z`;
- compress font and image streams: `-f -i`;
- preserve metadata: `-m`;
- preserve structure tree: `--structure=keep`;
- bicubic color/grayscale subsampling;
- recompress color/grayscale images as JPEG only when the rewritten stream is smaller;
- preserve color; no forced grayscale conversion;
- no whole-document rasterization.

Preset mappings:

- Balanced: 150 DPI target with a 300-DPI downsampling threshold; JPEG quality 82.
- Strong: 120 DPI target with a 240-DPI threshold; JPEG quality 68.
- Maximum: 96 DPI target with a 192-DPI threshold; JPEG quality 52.

The browser submits only `balanced`, `strong`, or `maximum`; raw DPI, quality, binary, flags, garbage level, and paths are not accepted.

## Delivered Architecture

1. `POST /pdf/compress/inspect` reuses `ValidPdf`, the shared qpdf-backed inspector, private `ToolOperation`, and operation-bound capability creation. Invalid and encrypted PDFs are rejected before processing.
2. `POST /pdf/compress/process` accepts only the operation UUID, capability, and product compression level.
3. `CompressPdf` reauthorizes the operation, verifies state/attempt order, re-inspects the original private source, enforces page limits, and always sends that original source to `PdfCompressor`.
4. `MuPdfCompressor` owns binary availability/version diagnostics, the preset-to-argument mapping, structured Laravel Process execution, timeout, engine failure handling, and candidate generation.
5. The action validates the private candidate with qpdf, requires valid unencrypted output with the exact source page count and configured size bound, then calculates savings server-side.
6. Equal, larger, or insufficiently smaller candidates are deleted and receive no download capability. Balanced may issue one new capability for Strong; Strong may issue one for Maximum; Maximum ends the operation. Attempts cannot repeat or weaken, and every attempt starts from the original source.
7. Successful candidates become private `compressed.pdf` outputs and use the existing capability-protected `ToolDownload`, expiry, and cleanup flow.

## Savings and Resource Policy

- Useful result: candidate must be smaller, save at least 10,240 bytes, and save at least 1%.
- Larger/equal/below-threshold candidate: delete it, issue no download, and return truthful no-reduction metadata.
- Upload limit: shared `TOOLS_MAX_UPLOAD_SIZE_MB` (50 MB in the verified environment).
- Page limit: 100 (`PDF_COMPRESS_MAX_PAGES`).
- Timeout: 90 seconds (`PDF_COMPRESS_TIMEOUT`).
- Candidate limit: 100 MB (`PDF_COMPRESS_MAX_OUTPUT_SIZE_MB`).
- Rate limit: 5 compression attempts per minute per IP (`PDF_COMPRESS_RATE_LIMIT`).
- Concurrency: synchronous MVP; queues/workers were intentionally not added.

## Security

- Input and output paths are server-controlled paths inside isolated private operation storage.
- MuPDF receives a Laravel Process argument array; no shell interpolation is used.
- Users cannot control executable paths, CLI flags, output paths, DPI, JPEG quality, or structural settings.
- Source files are never modified in place, and retries never recompress an earlier candidate.
- Capabilities are random and stored only as hashes; a UUID alone cannot authorize processing or downloading.
- Candidate validity, encryption, page count, output size, useful savings, and controlled location are checked before completion.
- Timeout, engine failure, invalid candidates, and partial output failures remove the operation; rejected no-reduction candidates are deleted immediately.
- Logs contain safe operation/level/failure-class context and exclude filenames, content, capabilities, physical paths, command arguments, and engine stderr.

## Frontend

The Inertia React page provides upload/inspection, source name/page count/size, accessible labelled Balanced/Strong/Maximum radios, indeterminate processing text, successful original/compressed/saved comparison, secure download, no-reduction messaging, bounded stronger-level retry without re-upload, reset, privacy/expiry text, responsive layouts, and ads outside the controls and result action. Analytics contain only tool, level, percentage saved, and result status.

## Routes and Registry

- `GET /pdf/compress` through `pdf.tool`.
- `POST /pdf/compress/inspect` as `pdf.compress.inspect`, throttled by `tools`.
- `POST /pdf/compress/process` as `pdf.compress.process`, throttled by `pdf-compress`.
- Downloads use `tools.download.output` with operation/download capabilities.

Compress PDF is enabled and featured. The PDF category now exposes all ten initial-suite PDF tools; the sitemap derives the public URL from ToolRegistry.

## Real Compression Metrics

Fixture: `compress-image-heavy.pdf`, three A4 pages, 22,075,838 bytes.

| Level | Result bytes | Bytes saved | Saved | Duration |
| --- | ---: | ---: | ---: | ---: |
| Balanced | 793,268 | 21,282,570 | 96.41% | 1,022 ms |
| Strong | 319,555 | 21,756,283 | 98.55% | 711 ms |
| Maximum | 127,507 | 21,948,331 | 99.42% | 563 ms |

These unusually large savings reflect the intentionally inefficient, high-resolution lossless test image and are not a product promise. Production behavior depends on source content, and already-efficient PDFs truthfully return no useful reduction.

Text-heavy fixture: 4,858 bytes. Conservative Balanced candidate: 2,813 bytes. It remained valid and preserved selectable/extractable text, but the 2,045-byte saving is below the 10,240-byte useful threshold, so the product flow rejects it as no useful reduction.

Already-optimized fixture: 1,392 bytes. Balanced and Strong return bounded stronger suggestions; Maximum terminates with no download. No equal, larger, or below-threshold candidate is exposed.

## Preservation Matrix

| Concern | Result |
| --- | --- |
| Page count | Verified: three pages remain three; text fixture remains one. |
| Page dimensions | Verified visually and with Poppler: A4 dimensions/orientation retained. |
| Text | Verified: MuPDF text extraction returns the representative headings/body after compression; text was not rasterized. |
| Raster images | Verified: retained, downsampled/recompressed per preset, with expected increasing quality loss. |
| Vectors | Verified on representative vector rectangle/text layout; visible and not flattened intentionally. |
| Color | Verified: colored circles remain colored; no forced grayscale conversion. |
| Fonts | Verified for representative Helvetica content by extraction and source/result rendering; no universal font-preservation claim. |
| Links | Verified: page link annotation remains present after rewrite. |
| Forms | Verified: AcroForm field tree, widget annotation, value, and rendered appearance remain present in the representative fixture. |
| Annotations | Verified for the representative link and form widget; other annotation subtypes were not exhaustively tested. |
| Metadata | Verified: title, author, producer, and dates remain present because `-m` is used. |
| Bookmarks/outlines | Verified: representative outline root and entry remain present. |
| Structure tree | Configured to keep; a tagged-PDF accessibility regression corpus was not available, so semantic equivalence is not universally verified. |

## Visual Verification

Poppler-rendered page 1 was inspected for the image-heavy source and all three levels. Page count, orientation, colored content, footer, margins, and layout were retained; no clipping, missing content, blank pages, or severe corruption was observed. Balanced is visually closest to source; Strong and Maximum show the expected progressively stronger noisy-image degradation while remaining usable.

The text/form/link fixture source and corrected Balanced candidate were also rendered and inspected side by side. Heading, 55 text rows, vector border, hyperlink label, and populated form field remained visible and aligned. The earlier blank-page policy was rejected before delivery.

## Verification Results

- PHP: Laravel Herd PHP 8.4.25.
- MuPDF/mutool: 1.28.5, official Windows build, executed successfully.
- qpdf: 12.4.2.
- Poppler: `pdftoppm` 26.07.0.
- Focused compression tests after final policy: 9 passed, 86 assertions.
- Full Pest suite: 131 passed, 697 assertions.
- Pint: passed with `vendor/bin/pint --format agent`.
- TypeScript: `pnpm exec tsc --noEmit` passed.
- Production build: passed; 2,474 modules transformed.
- Cleanup: `tools:cleanup` passed and removed two expired operations.
- Routes: inspect, process, generic public tool, and existing secure output-download routes verified.
- ToolRegistry/public-page regression checks passed in the full suite.
- Browser interaction QA: pending because no controllable browser session was available. No live picker, drag/drop, responsive, keyboard, retry, download, or console QA is claimed.

## Tests Added or Updated

Coverage includes operational page props and SEO, private inspection storage, invalid/encrypted input, strict level validation, raw-setting rejection, real image-heavy compression, valid/smaller candidate acceptance, page-count preservation, private download headers, useful-savings calculations, no-reduction state, Balanced-to-Strong-to-Maximum bounded retry without re-upload, operation-bound capability authorization, dedicated throttling, real MuPDF version/preset execution, text extraction preservation, ToolRegistry counts/exposure, and public page behavior.

## Dependencies and Deployment

- System dependency added locally: official MuPDF 1.28.5 Windows `mutool`.
- Existing system dependencies: qpdf 12.4.2 and Poppler 26.07.0.
- Composer dependencies added: none.
- NPM dependencies added: none.

Production must install an approved, compatible security-patched MuPDF 1.28.x `mutool`, configure `PDF_COMPRESSOR_BINARY` before caching Laravel configuration, verify `mutool -v` during deployment/health checks, retain qpdf, and complete the licensing release gate. A local Windows installation does not satisfy production deployment requirements.

## Important Files

- `app/Contracts/Pdf/PdfCompressor.php`
- `app/Services/Pdf/PdfCompressionOptions.php`
- `app/Services/Pdf/PdfCompressionResult.php`
- `app/Services/Pdf/MuPdfCompressor.php`
- `app/Actions/Tools/Pdf/CompressPdf.php`
- `app/Actions/Tools/Pdf/CompressPdfResult.php`
- compression controllers and form requests under `app/Http`
- `resources/js/pages/tools/pdf/compress.tsx`
- `tests/Feature/CompressPdfTest.php`
- `tests/Feature/RealMuPdfCompressionTest.php`
- `tests/Fixtures/compress-image-heavy.pdf`
- `tests/Fixtures/compress-text-heavy.pdf`
- `tests/Fixtures/compress-already-optimized.pdf`
- configuration, provider, routes, middleware, registry, types, and registry/public-page tests

## Known Limitations

- Compression is lossy for eligible raster images; exact savings and appearance vary by document.
- MuPDF rewrites documents. The representative advanced features passed, but every PDF feature, font, annotation subtype, tagged-PDF structure, signature, portfolio, multimedia item, and JavaScript action is not guaranteed.
- Digital signature validity was not tested and PDF rewriting should be expected to invalidate existing cryptographic signatures.
- The synchronous MVP relies on timeout, page/output limits, and throttling; worker isolation or queues may become appropriate under sustained production load.
- Production deployment is not approved until the MuPDF licensing release gate is resolved.

## Post-Release Correction - 2026-11-26

### Reported Symptom

A valid PDF upload to `/pdf/compress` returned `errors.file = "This file does not appear to be a valid PDF."`

### Root Cause

qpdf reserves exit code `3` for operations that completed with warnings. `QpdfProcessor` used Laravel's `ProcessResult::failed()`, which accepts only exit code `0`, so structurally usable PDFs were rejected whenever qpdf emitted a warning. The same defect affected every PDF tool that shares the inspector.

A local corpus of 73 real-world PDFs contained four files that qpdf read with warnings: linearization hint-table warnings, shared-object length warnings, duplicate dictionary keys, and a damaged cross-reference table that qpdf reconstructed successfully. All four were incorrectly reported as invalid. The project's own `tests/Fixtures/valid.pdf` reproduced the defect because qpdf exits `3` when reconstructing its cross-reference table.

### Correction

- `QpdfProcessor` now treats qpdf exit codes `0` and `3` as completed for encryption checks, structural checks, page counts, password inspection, and transformations. Exit code `2` and other failures remain rejected.
- `POST /pdf/compress/inspect` now rejects PDFs above `PDF_COMPRESS_MAX_PAGES` before creating an operation. The message is: `This PDF has too many pages to compress. The limit is {limit} pages.`
- `ToolOperationManager::completeOutputs()` now completes the analytics lifecycle. Successful compress, split, OCR, conversion, watermark, and page-number operations are no longer left in `processing`.
- Compress inspection uses the dedicated `InspectPdfForCompression` action; the previous split-specific action was not an appropriate owner for the compression page policy.

### User Acceptance Coverage

- `tests/Unit/Services/Pdf/QpdfProcessorTest.php` covers exit `3` acceptance and exit `2` rejection for inspection and transformations.
- `tests/Unit/Services/Pdf/PdfInspectorTest.php` runs the real processor against `valid.pdf`.
- `tests/Feature/CompressPdfUserAcceptanceTest.php` covers warning-PDF inspection, a full inspect-to-download journey with the real qpdf and MuPDF engines, success analytics, the 101-page limit, spoofed PDF content, and encrypted input.
- `tests/Fixtures/compress-over-limit.pdf` is a valid 101-page fixture for the page-limit boundary.
- `tests/Feature/Admin/AnalyticsDashboardTest.php` covers analytics completion for multi-output operations.

### Verification

- Focused backend tests: 37 passed, 222 assertions.
- Compress user acceptance tests: 5 passed, 43 assertions.
- Frontend source-contract tests: 25 passed, 608 assertions.
- Focused post-change regression set: 51 passed, 763 assertions.
- Full Pest suite: 498 passed, 3,870 assertions.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm exec tsc --noEmit`: passed.
- `pnpm run build`: passed; 2,835 modules transformed.
- Real-PDF corpus re-check: 73 PDFs; 72 accepted, 1 correctly identified as encrypted, 0 false invalid-PDF rejections. Before the correction, four of these PDFs reproduced the reported false rejection.
- Manual browser QA was not available in this environment; the HTTP acceptance tests, source contracts, TypeScript check, production build, and full suite are green.

### Known Limitation

Validation failures are not logged with the rejected document name, so the original reported file could not be identified after the fact. The corpus reproduction and `valid.pdf` regression cover the same failure mechanism. No filenames or document content are retained in analytics or logs.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
