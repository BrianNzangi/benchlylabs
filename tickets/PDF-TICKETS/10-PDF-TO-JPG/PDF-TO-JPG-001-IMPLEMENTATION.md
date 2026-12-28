# PDF-TO-JPG-001 - Implementation Record

## Status

Implemented and verified on 2026-10-05. The operational page is `http://benchlylabs.test/pdf/to-jpg`.

## Delivered Architecture

The implementation continues the existing two-stage private `ToolOperation` flow:

1. `POST /pdf/to-jpg/inspect` validates and inspects one PDF, rejects encrypted input, stores it once in private operation storage, and returns safe metadata plus a random processing capability.
2. `POST /pdf/to-jpg/process` validates the capability and server-owned conversion options before consuming the capability.
3. `ConvertPdfToJpg` re-inspects the stored source, normalizes the requested pages through the shared `PdfPageSelection`, applies resource limits, invokes `PdfRenderer`, validates every JPEG, normalizes filenames to original source page numbers, and creates either one direct JPG or one flat ZIP.
4. The existing `ToolDownload` capability serves the final private artifact with `private, no-store` and `nosniff` headers.
5. The existing `tools:cleanup` TTL mechanism removes PDF-to-JPG operations; no new persistence or cleanup subsystem was added.

The renderer boundary owns Poppler command construction, page-range grouping, DPI/JPEG settings, pre-render geometry checks, timeout handling, and controlled renderer output discovery. HTTP, operation lifecycle, authorization capabilities, packaging, downloads, and UI remain outside the renderer.

## Renderer Decision

- Candidates evaluated: `pdftocairo` and `pdftoppm`.
- Chosen renderer: Poppler.
- Chosen binary: `pdftoppm`.
- Version executed: Poppler `pdftoppm` 26.07.0.
- Binary path configuration: `PDF_RENDERER_BINARY`; the local absolute path exists only in the uncommitted `.env`. Source and `.env.example` use portable command names.
- Supporting binary: `pdfinfo`, configured by `PDF_INFO_BINARY`, performs pre-render page geometry validation.
- Why selected: the available `pdftoppm` binary was executed successfully and supports JPEG output, bounded DPI, `-jpegopt` quality, `-f`/`-l` page ranges, single-page output, predictable prefixes, and structured invocation on Windows and Linux.
- Alternative: `pdftocairo` was not present in the supplied Poppler runtime or on PATH, so it was not selected over the verified operational `pdftoppm` binary.
- License: Poppler is distributed under GPL-2.0-or-later terms. This implementation invokes the system executable as an external process rather than incorporating Poppler source. Deployment owners must assess distribution and commercial obligations for their deployment model; this record is not legal advice.
- qpdf remains the PDF inspection/manipulation processor and is not used as a rasterizer.

## Rendering and Resource Policy

- Standard: 150 DPI, JPEG quality 85.
- High: 200 DPI, JPEG quality 90.
- Maximum rendered pages: 50 per operation (`PDF_RENDER_MAX_PAGES`).
- Renderer timeout: 60 seconds per Poppler process (`PDF_RENDER_TIMEOUT`).
- Maximum dimension: 10,000 pixels per axis (`PDF_RENDER_MAX_DIMENSION`).
- Maximum pixels: 40,000,000 per page (`PDF_RENDER_MAX_PIXELS`).
- Aggregate JPEG output limit: 100 MB (`PDF_RENDER_MAX_OUTPUT_SIZE_MB`).
- Rendering rate limit: 5 processing requests per minute per IP (`PDF_RENDER_RATE_LIMIT`).

`pdfinfo` supplies page dimensions in points before rendering. The renderer calculates the requested-DPI pixel dimensions and rejects pages above either dimension/pixel ceiling before `pdftoppm` allocates the raster. Every output is then checked again with fileinfo and image metadata for JPEG MIME, positive dimensions, configured dimension/pixel bounds, non-empty size, exact output count, expected page mapping, and location inside the operation renderer directory.

Selected pages are sorted, deduplicated, and grouped into contiguous ranges. Poppler receives only normalized integer first/last page arguments. Non-contiguous selections therefore avoid rendering unwanted pages without forcing one process per page.

Any render, validation, size, count, mapping, or ZIP failure deletes the operation directory and never issues a download capability. Multiple images are packaged into a validated flat `pdf-to-jpg.zip`; one image remains a direct `page-NNN.jpg` download. Names use at least three digits and expand to the source page-count width.

## Backend

- Reused `App\Contracts\Pdf\PdfRenderer` and completed `App\Services\Pdf\PopplerPdfRenderer`.
- Added `ConvertPdfToJpg` and its typed result object.
- Added a dedicated inspection controller/request and completed the process controller/request.
- Reused `InspectPdfForSplit`, `PdfPageSelection`, `ToolOperationManager`, processing capabilities, `ToolDownload`, and the existing ZIP pattern.
- Extended controlled output paths to permit only an optional `images/` segment and `.jpg` artifacts in addition to existing PDF/ZIP files.
- Added renderer-specific rate limiting.
- Logs contain operation ID, tool, counts, preset, renderer, and failure category, but not document content, raw selection input, command strings, or renderer stderr.
- No authentication, database persistence, queue, Redis, R2, or new cleanup mechanism was added.

## Frontend

The Inertia React page provides:

- drag/drop and file-picker upload through the shared `PdfDropzone`;
- upload progress and safe inspection metadata;
- All pages and Selected pages modes;
- page/range input, normalized selection count, and configurable page-limit feedback;
- Standard and High quality cards;
- processing and error states;
- direct JPG and ZIP result/download states;
- reset/convert-another flow;
- responsive mobile layouts, labelled fieldsets/inputs, visible focus treatment, status/error semantics, and keyboard-operable native controls;
- privacy, expiry, and concise conversion guidance;
- ad slots remain outside the conversion controls.

Analytics use only tool name, converted-page count, quality preset, and output type. No document content, physical paths, or raw selection strings are sent.

## Routes

- `GET /pdf/to-jpg` through the existing named `pdf.tool` route.
- `POST /pdf/to-jpg/inspect` as `pdf.to-jpg.inspect`, throttled by `tools`.
- `POST /pdf/to-jpg/process` as `pdf.to-jpg.process`, throttled by `pdf-render`.
- Downloads remain on `tools.download.output` with operation and download capabilities.

## Tool Registry

PDF to JPG is enabled and operational. The still-placeholder Compress PDF and JPG to PDF tools are explicitly disabled and are not exposed as public operational tools.

## Verification

Environment:

- PHP: Herd PHP 8.4.25.
- Poppler: `pdftoppm` 26.07.0, executed successfully.
- qpdf: existing 12.4.2 configuration retained.

Real renderer verification:

- A distinguishable three-page fixture (`PAGE 1`, `PAGE 2`, `PAGE 3`) was rendered with real Poppler.
- All-pages rendering produced three valid JPEGs mapped to pages 1, 2, and 3.
- Selected rendering for pages 1 and 3 produced only those two page mappings; page 2 was absent.
- Standard used 150 DPI / quality 85; High used 200 DPI / quality 90.
- JPEG signatures/MIME and positive dimensions passed.
- High rendered larger pixel dimensions than Standard for the representative page.
- Visual inspection passed for representative Standard page 1, Standard page 3, and High page 1: correct portrait orientation, correct page label, legible text, white background, no clipping, and no visible corruption.
- Automated ZIP verification passed for exact flat entries `page-001.jpg`, `page-002.jpg`, and `page-003.jpg` with no source PDF or internal files.

Automated verification:

- Focused PDF-to-JPG tests after formatting: 25 passed, 181 assertions (includes related public/registry tests).
- Full Pest suite: 104 passed, 456 assertions.
- Pint: completed successfully with `--format agent`; it formatted five changed PHP files. `--dirty` could not be used because this workspace is not a Git worktree.
- TypeScript: `pnpm exec tsc --noEmit` passed with no output.
- Production build: `pnpm build` passed; 2,470 modules transformed.
- Cleanup: `php artisan tools:cleanup` passed and removed two expired operations.
- Routes: public GET, inspect/process POST routes, and both secure download routes were inspected.
- Required PHP extensions: fileinfo, GD, and ZIP are available under Herd PHP 8.4.25.

Browser verification:

- A controllable browser surface was unavailable in the computer-use environment, so live desktop/mobile, picker/drag-drop, keyboard, download, and console QA remain pending manual execution. No browser QA is claimed as passed.

## Tests Added or Updated

Coverage includes operational page props, valid/encrypted inspection, capability hashing, all pages, selected and duplicate pages, original-page filenames, single JPG, multi-image ZIP, Standard/High preset mapping, invalid/malformed/injection/filesystem-like selection input, page limits without capability consumption, partial-output atomic cleanup, custom DPI/quality rejection, MIME/download headers, structured Poppler commands, contiguous-range grouping, real Poppler output, renderer dimensions, ToolRegistry accuracy, and public route behavior.

## Dependencies

- System dependencies: Poppler 26.07.0 (`pdftoppm` and `pdfinfo`); qpdf remains required by the existing shared PDF inspection flow.
- Composer packages: None added.
- NPM packages: None added.

Production must install compatible Poppler `pdftoppm` and `pdfinfo` executables and configure their absolute paths or make them available under the portable command names. Configuration must be present before caching Laravel config.

## Important Files Created

- `app/Actions/Tools/Pdf/ConvertPdfToJpg.php`
- `app/Actions/Tools/Pdf/ConvertPdfToJpgResult.php`
- `app/Http/Controllers/Tools/Pdf/PdfToJpgInspectionController.php`
- `app/Http/Requests/Tools/Pdf/InspectPdfToJpgRequest.php`
- `resources/js/pages/tools/pdf/to-jpg.tsx`
- `tests/Feature/PdfToJpgTest.php`
- `tests/Feature/RealPopplerPdfRendererTest.php`
- `tests/Unit/PopplerPdfRendererTest.php`
- `tests/Fixtures/pdf-to-jpg-pages.pdf`

## Important Files Modified

- `app/Contracts/Pdf/PdfRenderer.php`
- `app/Services/Pdf/PopplerPdfRenderer.php`
- `app/Services/Pdf/PdfPageSelection.php`
- `app/Services/Tools/ToolOperation.php`
- `app/Http/Controllers/Tools/Pdf/PdfToJpgController.php`
- `app/Http/Requests/Tools/Pdf/ProcessPdfToJpgRequest.php`
- `app/Http/Controllers/PublicPageController.php`
- `app/Http/Middleware/HandleInertiaRequests.php`
- `app/Providers/AppServiceProvider.php`
- `app/Support/Tools/ToolRegistry.php`
- `config/pdf.php`, `config/tools.php`, `.env.example`, and `routes/web.php`
- `resources/js/types/index.ts`
- registry/public-page regression tests

The incomplete `PdfToJpg` scaffold was removed after its responsibilities were replaced by the ticket-named `ConvertPdfToJpg` action.

## Deviations and Limitations

- `pdftoppm` was selected instead of the preferred-if-verified `pdftocairo` because only `pdftoppm` was present and executable in the supplied Poppler runtime. This preserves the required capabilities with no security or UX loss identified in testing.
- `pdfinfo` was added as a Poppler companion executable for pre-render geometry protection. Post-render validation remains in place as defense in depth.
- Browser QA is pending because the automation environment exposed no usable browser. Automated Inertia rendering, TypeScript, production build, HTTP behavior, actual Poppler rendering, and direct visual image inspection all passed.
- The ticket suggested `storage/app/private/tools/{uuid}/output/images/`; the implementation uses the existing private `tools` disk with the equivalent operation-scoped `output/images/` structure rather than introducing another storage root.

## Workspace alignment with JPG to PDF — 2026-12-28

- Improved the post-upload workspace in the shared `ToolSingleFileStage`: full-width white document workspace card with a ready heading, filename/format/size summary, preview card, format/size/page stat tiles, preview modal trigger, and mobile submit slot. This replaces the narrow centered thumbnail for uploaded PDF stages across the single-file PDF tools.
- `/pdf/to-jpg` now renders its inspected file with the shared `UploadedPdfTable`: Name, Pages, Size, and Status columns; thumbnail preview; Uploaded state; ready status badge; file actions menu (View, Replace, Open with, More apps); direct delete button; and the footer note “Each selected page becomes a JPG”.
- Removed the legacy workflow action footer (`Convert another PDF` / `Change action`) from every PDF tool result page and deleted the obsolete `FileWorkflowActions` / `FileActionRecommendations` components. Result screens now rely solely on the shared result workspace/sidebar actions.
- Removed the transient “File selected” card from `ToolSingleFileStage`: when no inspection exists the shared upload dropzone is shown, and Keep editing re-inspects into the current uploaded-file screen instead of that intermediate state.
- Aligned `/pdf/to-jpg` with the `/pdf/to-word` workbench style: explicit sidebar empty state (`Add a PDF to start`, `Add PDF`), side-by-side `Replace` and `New task` actions, filename workspace header with `1 file · pages` summary, upload/inspection progress panel, and same result behavior.
- Added `tool_started` during inspection with `tool_failed` on inspection and processing failures, and kept safe completion analytics.
- Keep editing now re-inspects the source for a fresh capability while preserving selected page scope, page selection text, and quality. Inspection errors reset the preserved options.
- Updated `tests/Feature/ToolRolloutTest.php` to cover the new workflow behavior.

Verification on 2026-12-28:

- `pnpm exec tsc --noEmit` — passed.
- `pnpm run build` — passed (client and SSR).
- `vendor/bin/pint --dirty --format agent` — passed.
- `ToolRolloutTest`, `ToolInlineWorkspaceTest`, `FileWorkflowMigrationTest`, `ToolRolloutFoundationTest` — 37 tests, 36 passed, 1 pre-existing failure (`ToolRolloutFoundationTest` expects `"Open with"` inside `tool-result-workspace.tsx`; the copy now lives in shared `ResultFileActions`).
- `ToolWorkbenchTest`, `UniversalFileHandoffTest`, `BrandSystemTest` — 20 tests, 599 assertions passed.
- `JpgToPdfTest`, `PdfToJpgTest`, `OcrPdfTest`, `RealJpgToPdfTest`, `ProtectPdfTest` — 39 tests, 271 assertions passed.
- Headless Chrome CDP: inspected a three-page PDF, selected High quality, converted, used Keep editing to re-inspect with High preserved, converted again successfully via a fresh capability, and observed zero console errors.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
