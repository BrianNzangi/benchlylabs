# PDF-ADD-PAGE-NUMBERS-001 — Implementation Record

## Status

Complete on 2026-10-06. The public Add Page Numbers tool is enabled at `/pdf/page-numbers`. It accepts one valid, unencrypted PDF and produces `numbered.pdf` with native, selectable page-number text on all pages or a validated page selection.

## Delivered architecture

- Two-stage Inertia workflow: `POST /pdf/page-numbers/inspect`, followed by capability-authorized `POST /pdf/page-numbers/process`.
- Existing private `ToolOperation` storage retains the source and result. Client filenames never become storage paths or process arguments.
- `AddPdfPageNumbers` re-authorizes the operation, re-inspects the stored source, resolves the authoritative page selection with `PdfPageSelection`, invokes `PdfPageNumberer`, and validates the candidate before publication.
- `PythonPdfPageNumberer` invokes a pinned isolated Python runtime through Laravel's structured Process API. The Python program uses pikepdf to append a native PDF text content stream and a built-in Type 1 Helvetica resource; it does not rasterize pages.
- Placement is computed in visible page coordinates from the CropBox, then transformed for `/Rotate` values 0, 90, 180, and 270. Exact Helvetica widths are used for the generated ASCII labels.
- The candidate must be present, within the configured size bound, valid, unencrypted, have the unchanged page count, report the expected number of placements, and expose every expected label through per-page text extraction.
- `ToolDownload` serves `numbered.pdf` as `application/pdf` with private/no-store and `nosniff` headers.

## User controls

- Scope: all pages or selected pages using the shared page-selection grammar.
- Starting number: 1–999,999.
- Formats: `1`, `Page 1`, `1 of N`, and `Page 1 of N`.
- Positions: top-left, top-center, top-right, bottom-left, bottom-center, and bottom-right.
- Font sizes: 8, 10, 12, 14, or 16 points.
- A controlled 24-point placement margin is applied. Pages too small for safe placement fail instead of receiving clipped content.

## Security decisions

- Inspection accepts only the shared PDF validation policy and rejects encrypted PDFs.
- Processing requires the opaque operation ID and its 64-character capability, then consumes the capability before the expensive operation.
- All format, placement, font-size, start-number, scope, and selection values are allowlisted or range-validated. Users cannot submit PDF operators, font names, coordinates, file paths, or command fragments.
- External processes receive argument arrays, not shell command strings.
- Source and candidate PDFs are revalidated server-side. The output must retain the source page count and be unencrypted.
- Failure and timeout paths remove candidate artifacts and fail the private operation. Logs contain the opaque operation ID, counts, controlled options, and exception class—not PDF content or physical paths.
- Processing is rate-limited per IP and bounded by upload, output-size, and execution-time limits.

## Important files

- `resources/scripts/add_pdf_page_numbers.py` — native PDF stamping, rotation transforms, Helvetica metrics, and placement manifest.
- `app/Contracts/Pdf/PdfPageNumberer.php`, `app/Services/Pdf/PythonPdfPageNumberer.php`, and `app/Services/Pdf/PdfPageNumberResult.php` — engine boundary and Process adapter.
- `app/Actions/Tools/Pdf/AddPdfPageNumbers.php` and `AddPdfPageNumbersResult.php` — authorization, selection, output validation, publication, and result data.
- `app/Http/Requests/Tools/Pdf/InspectPageNumbersPdfRequest.php` and `ProcessPageNumbersPdfRequest.php` — upload and controlled-option validation.
- `app/Http/Controllers/Tools/Pdf/PageNumbersPdfInspectionController.php` and `PageNumbersPdfController.php` — two-stage HTTP workflow.
- `resources/js/pages/tools/pdf/page-numbers.tsx` — responsive Inertia UI, live configuration summary, processing/result states, accessible controls, privacy copy, and download/reset flow.
- `tests/Fixtures/pdf-page-numbers-mixed.pdf` — four-page mixed-size and mixed-rotation canonical fixture with metadata, outline, form field, vector content, and hyperlink annotation.

## Routes and registration

- Public page: `GET /pdf/page-numbers` through the existing tool-page route.
- Inspection: `POST /pdf/page-numbers/inspect`, named `pdf.page-numbers.inspect`.
- Processing: `POST /pdf/page-numbers/process`, named `pdf.page-numbers.process`, with the `pdf-page-numbers` limiter.
- ToolRegistry: enabled and featured as `Add Page Numbers`, slug `page-numbers`.
- Registry totals after delivery: 14 enabled PDF tools and 9 featured tools.

## Configuration and production requirements

| Control | Default / requirement |
| --- | --- |
| Python executable | `PDF_PAGE_NUMBERS_PYTHON`; required absolute path to the isolated runtime |
| Engine | pikepdf 10.16.0 in that runtime |
| Timeout | `PDF_PAGE_NUMBERS_TIMEOUT=60` seconds |
| Output bound | `PDF_PAGE_NUMBERS_MAX_OUTPUT_SIZE_MB=100` |
| Placement margin | `PDF_PAGE_NUMBERS_MARGIN_POINTS=24` |
| Processing limiter | `PDF_PAGE_NUMBERS_RATE_LIMIT=5` per minute per IP |
| Upload and retention | shared tool upload and private-operation retention settings |

Production must provision the pinned Python runtime and pikepdf, set `PDF_PAGE_NUMBERS_PYTHON`, retain the existing qpdf/Poppler PDF inspection dependencies, and run the operation cleanup scheduler. The worker should use a low-privilege account with OS-level CPU/memory limits and no unnecessary outbound network access.

## PDF preservation and rendering verification

The canonical fixture contains A4 portrait, Letter portrait, landscape, and custom page geometries with rotations 0, 90, 180, and 270. It also contains searchable source labels, vector graphics, a hyperlink, an AcroForm field/value, document metadata, and an outline.

- All four pages were numbered as `Page 1 of 4` through `Page 4 of 4` at bottom-center and rendered with Poppler.
- A second run numbered only non-contiguous pages 1 and 3 at top-right with 16-point text.
- Visual inspection confirmed upright labels, consistent visible margins, correct horizontal alignment, and no clipping on any rotation.
- MuPDF extraction found the original page labels and every generated label; generated numbers are searchable/selectable text.
- qpdf validation passed and the output remained unencrypted.
- Source and output both have four pages, title `Benchly Page Numbers Verification`, an outline, an AcroForm, and annotation counts `[1, 1, 0, 0]`. The existing form value and hyperlink were retained.
- The all-pages output was 4,005 bytes; the selected-pages output was 3,588 bytes.

## Exact verification results

- PHP: 8.4.25.
- Laravel: 13.34.0.
- pikepdf: 10.16.0.
- qpdf: 12.4.2.
- Poppler/pdfinfo: 26.07.0.
- Focused Pest suite: **24 passed, 181 assertions**.
- Full Pest suite: **180 passed, 968 assertions**.
- Pint: passed with `--format agent` over the explicitly scoped PHP files. The workspace has no Git metadata, so `--dirty` is unavailable.
- Python compilation: passed for the page-number engine and fixture generator.
- TypeScript: passed (`pnpm exec tsc --noEmit`).
- Production build: passed; Vite transformed 2,478 modules.
- Route audit: both named POST routes are present.
- Real engine execution, output page-count validation, extracted-label verification, all six placements, all four rotations, selected-page numbering, secure download, metadata/outline/form/annotation preservation, rendered visual QA, and failure-boundary coverage: passed.

## Limitations and deviations

- Existing document content is preserved structurally, but byte-for-byte identity and preservation of digital signatures are not promised; modifying a signed PDF invalidates its signature.
- Numbers use built-in Helvetica and the controlled sizes listed above. Custom fonts, colors, arbitrary text, opacity, offsets, and coordinates are intentionally unsupported.
- CropBox is the visible placement boundary. PDFs with unusual nested transforms may render their original content unusually, but generated numbering remains based on the page's declared box and rotation.
- The ticket referenced a reusable Reorder Pages preview baseline, but that ticket/infrastructure is not present in this workspace. A new PDF-preview delivery subsystem was not introduced; the page instead shows an immediate configuration summary and authoritative post-processing result.
- Browser interaction QA was not available through the computer-control runtime. HTTP/Inertia rendering, request flow, validation, accessibility-oriented native controls, TypeScript, production assets, and backend behavior are covered by automated verification.

## Merge-style page workspace and top toolbar refactor (2026-12-27)

- Replaced the single approximate preview card with a Merge-style page workspace (`PageNumbersPagesView`): lazy-rendered PDF.js page thumbnails with page numbers, selection checkboxes, selected rings, live numbering overlays positioned/formatted from the sidebar settings, and `Skipped` badges for unselected pages.
- Added the floating `PageNumbersToolbar` topbar matching Merge/Rotate: scope pill (`All N pages numbered` / `N selected · numbered only`), Select all, Deselect all, Undo, Redo, Zoom out, Zoom in.
- Page selection now happens by clicking cards; selected pages use the existing `selected` scope/`selection` payload while no selection numbers all pages. Undo/Redo snapshots selection changes.
- Sidebar keeps Position, Number format, Start at, and Font size controls; added `Output file name` (`.pdf`, default `numbered`) and replaced the old scope inputs with a live page-count summary.
- Backend `ProcessPageNumbersPdfRequest` / `PageNumbersPdfController` / `AddPdfPageNumbers` accept optional `output_name` with safe slug naming; default remains `numbered.pdf`.
- Workflow polish: upload header/title alignment with Merge/Rotate, fresh-capability re-inspection for Keep editing/cancel, reset input clearing, upload/processing busy states, and `tool_started`/`tool_failed` analytics.

Verification on 2026-12-27:

- `pnpm run build` and `pnpm exec tsc --noEmit` passed.
- Laravel Pint passed.
- Focused Pest run passed: 50 tests, 1,490 assertions, including custom output filename `my-numbered-report.pdf`.
- Headless Chrome verified file upload → page card grid + topbar overlays, page selection (`Skipped` on unselected page), custom output name `report pages`, and result `report-pages.pdf` (`2 pages · 1 numbered`).

### Sidebar dropdown refinement (2026-12-27)

- Replaced the Position tile grid (`TL/TC/TR/BL/BC/BR`) with a shadcn `ToolSelectField` dropdown using full labels: Top left, Top center, Top right, Bottom left, Bottom center, Bottom right.
- Removed the `Avoid placing numbers over important content.` helper copy.
- Replaced the Number format tile grid with a `ToolSelectField` dropdown (`1`, `Page 1`, `1 of N`, `Page 1 of N`).
- Build, `tsc --noEmit`, and 23 focused tests (573 assertions) passed.
- Removed duplicate visible field labels under `POSITION` and `NUMBER FORMAT` using `hideLabel`; each section now shows one heading and one dropdown value.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
