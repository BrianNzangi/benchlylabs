# PDF-WATERMARK-001 — Implementation Record

## Status

Complete on 2026-10-06. The public Watermark PDF tool is enabled at `/pdf/watermark`. It accepts exactly one valid, unencrypted PDF and produces `watermarked.pdf` with a controlled, native text watermark on all pages or an authoritative page selection.

## Delivered architecture

- Two-stage Inertia workflow: `POST /pdf/watermark/inspect`, followed by capability-authorized `POST /pdf/watermark/process`.
- Existing private `ToolOperation`, `ValidPdf`, qpdf inspection, `PdfPageSelection`, `PdfTextAnalyzer`, and `ToolDownload` infrastructure is reused.
- Common pikepdf text-overlay primitives now live in `resources/scripts/pdf_text_overlay.py`. Page Numbers was refactored to reuse the same Helvetica metrics, visible CropBox geometry, PDF-number formatting, safe literal encoding, and resource setup.
- `PythonPdfWatermarker` invokes the shared pikepdf runtime through Laravel's structured Process API. It adds a native text content stream above existing content and never rasterizes, resizes, or shifts a source page.
- `AddPdfWatermark` performs two-stage capability authorization, source reinspection, authoritative page selection, controlled candidate creation, size validation, qpdf validation, unchanged-page-count validation, and per-page watermark text extraction before publication.
- Output is atomically promoted from `watermarked-candidate.pdf` to `watermarked.pdf` only after verification.

## Overlay policy

| Concern | Delivered policy |
| --- | --- |
| Overlay engine | Shared pikepdf native text overlay |
| pikepdf version | 10.16.0 |
| Font | Built-in Type 1 Helvetica with WinAnsi encoding |
| Text characters | Printable ASCII (`0x20`–`0x7E`), including letters, numbers, spaces, and punctuation |
| Maximum text | 100 characters |
| Positions | center plus top/bottom × left/center/right |
| Watermark rotations | -45°, 0°, 45° |
| Requested sizes | 24, 36, 48, 60, 72pt |
| Fitting | Decrease one point at a time to a 12pt minimum; fail safely if it still cannot fit |
| Opacity | 0.15, 0.25, 0.40, 0.60, 0.80 |
| Transparency | Genuine `/ExtGState` with both non-stroking `/ca` and stroking `/CA` |
| Color | Controlled neutral gray (`0.35 g`) plus selected opacity |
| Layering | Appended above existing page content |
| Geometry | Per-page visible CropBox geometry; MediaBox remains unchanged |
| Source rotation | 0/90/180/270 composed with the configured visual watermark rotation |
| Edge margin | 24 points |

Defaults are center, -45°, 48pt, 25% opacity, and all pages. Image/logo watermarks, arbitrary fonts/colors/coordinates/rotations/opacities, tiling, HTML, and multiple watermarks are intentionally outside this ticket.

## Text and injection security

Watermark text is validated independently by Laravel and the Python engine. It must be non-empty after trimming, at most 100 characters, and printable ASCII. The PDF stream encoder escapes backslashes and parentheses before encoding the value as a PDF literal string.

Hostile input containing `(`, `)`, `\`, `BT`, `ET`, `q`, `Q`, `stream`, `endstream`, and `/T1` was generated and extracted as literal text. It did not alter graphics state, inject operators, or escape the text object. Watermark text is never included in application logs or analytics properties.

## Security and lifecycle decisions

- Encrypted PDFs are rejected during shared inspection with the requested unlock guidance.
- The operation UUID is insufficient by itself; processing requires the matching 64-character capability.
- Page scope, position, rotation, font size, and opacity are allowlisted server-side. Page ranges use the existing parser and stored page count.
- Process arguments are passed as an array rather than a shell command.
- Source files are never modified in place. Candidate, manifest, failure, and timeout paths are cleaned, and no download capability is published on failure.
- Logs contain only operation ID, page counts, controlled options, duration/failure classification, and no filename, document text, physical path, or watermark text.
- Analytics contains only the safe tool identifier, counts, controlled settings, and duration.
- Processing is synchronous, bounded, private, and rate-limited without Redis, queues, workers, or a new PDF dependency.

## Backend and frontend

Important files include:

- `resources/scripts/pdf_text_overlay.py`, `add_pdf_watermark.py`, and the refactored `add_pdf_page_numbers.py`.
- `PdfWatermarker`, `PythonPdfWatermarker`, and `PdfWatermarkResult`.
- `AddPdfWatermark` and `AddPdfWatermarkResult`.
- The two Watermark form requests and controllers.
- `resources/js/pages/tools/pdf/watermark.tsx`.
- Provider binding, PDF/tool configuration, rate limiter, routes, TypeScript contracts, ToolRegistry entry, and public-page props.

The React page provides PDF upload progress, inspection summary, bounded watermark input, all/selected page modes, seven positions, controlled rotation/size/opacity inputs, an approximate live client preview, authoritative affected-page summary, processing state, result/download/reset flow, privacy/expiry copy, separated ad slots, and accessible labels/status/error regions. It is responsive across stacked mobile and two-column desktop layouts.

## Routes and registration

- Public page: `GET /pdf/watermark` through the existing tool-page route.
- Inspection: `POST /pdf/watermark/inspect`, named `pdf.watermark.inspect`.
- Processing: `POST /pdf/watermark/process`, named `pdf.watermark.process`, with the `pdf-watermark` limiter.
- ToolRegistry: enabled and featured as `Watermark PDF`, slug `watermark`.
- Registry totals after delivery: 15 enabled PDF tools and 10 featured tools.

## Configuration and production requirements

| Control | Value |
| --- | ---: |
| `PDF_WATERMARK_PYTHON` | required production path; falls back to the configured Page Numbers runtime |
| `PDF_WATERMARK_TIMEOUT` | 60 seconds |
| `PDF_WATERMARK_MAX_OUTPUT_SIZE_MB` | 100 MiB |
| `PDF_WATERMARK_MAX_TEXT_LENGTH` | 100 characters |
| `PDF_WATERMARK_MINIMUM_FONT_SIZE` | 12pt |
| `PDF_WATERMARK_MARGIN_POINTS` | 24pt |
| `PDF_WATERMARK_RATE_LIMIT` | 5 operations/minute/IP |

Production must provision the pinned pikepdf runtime, qpdf, and Poppler; set the Python executable path; run normal operation cleanup; and use a low-privilege worker with OS-level resource bounds and no unnecessary network access.

## Preservation verification

| Property | Result |
| --- | --- |
| Page count | Verified unchanged: 4 → 4 on the canonical fixture; 3 → 3 on the image fixture |
| MediaBox and CropBox | Verified unchanged on every canonical page |
| Page rotation | Verified unchanged: 0, 90, 180, 270 |
| Source text/searchability | Verified: ALPHA, BRAVO, CHARLIE, and DELTA remain extractable |
| Watermark text | Verified searchable/selectable on affected pages only |
| Images | Verified: the image-heavy fixture retains its image object and page count |
| Vectors | Verified visually; source rectangles remain vector content and are not rasterized |
| Hyperlinks | Verified annotation survives |
| Forms | Verified AcroForm and widget/value survive |
| Annotations | Verified counts remain `[1, 1, 0, 0]` |
| Outlines | Verified present before and after |
| Metadata | Verified title remains `Benchly Page Numbers Verification` |

The implementation structurally appends a content stream and adds controlled font/ExtGState resources. Digital-signature validity and byte-for-byte identity are not preserved because watermarking modifies the document.

## Real visual verification

Four canonical outputs were generated, qpdf-validated, rendered through Poppler, and visually inspected:

- `CONFIDENTIAL`, center, -45°, 48pt, 25%, on all pages;
- `DRAFT 2026`, top-left, 0°, 36pt, 15%, on all pages;
- `INTERNAL USE ONLY`, bottom-right, 45°, 36pt, 80%, on all pages;
- `SAMPLE`, center, -45°, 60pt, 40%, on selected pages 2 and 4.

The watermarks remain upright relative to the viewed page, centered or edge-aligned with the controlled margin, visually distinct at low/high opacity, unclipped, and correctly absent from unselected pages. The all-page outputs were 4,871–4,929 bytes and the selected output was 3,981 bytes. Poppler reported only fixture font-display warnings for existing Symbol/ArialUnicode references; qpdf reported no PDF syntax or stream errors.

## Exact verification results

- Canonical starting baseline: **180 tests, 968 assertions**.
- PHP: 8.4.25.
- Laravel: 13.34.0.
- pikepdf: 10.16.0.
- qpdf: 12.4.2.
- Poppler/pdfinfo: 26.07.0.
- Watermark-focused Pest suite: **30 passed, 167 assertions**.
- Shared focused suite (Watermark, Page Numbers overlay regression, registry, and public pages): **47 passed, 306 assertions**.
- New full canonical Pest suite: **210 passed, 1,136 assertions**.
- Pint: passed with `--format agent` over the explicitly scoped files.
- TypeScript: passed (`pnpm exec tsc --noEmit`).
- Python compilation: passed for the common overlay module, Page Numbers script, and Watermark script.
- Production build: passed; Vite transformed 2,479 modules.
- Cleanup: passed; `tools:cleanup` removed 50 expired temporary operations.
- Routes: both named POST endpoints are present.
- ToolRegistry/public pages/sitemap: enabled and regression-tested with 15 PDF tools and 10 featured tools.
- All-pages, non-contiguous selected-pages, hostile-text escaping, genuine transparency, all seven positions, all three watermark rotations, all five sizes, all five opacity values, adaptive fitting, unfittable-text failure, mixed geometry, source rotation composition, text extraction, secure download, qpdf validation, and rendered visual QA: passed.
- Browser interaction QA: pending because the computer-control runtime reported no available apps or browsers. HTTP/Inertia rendering, validation, routes, accessible native controls, TypeScript, production assets, and backend behavior are covered automatically.

## Limitations and deviations

- Printable ASCII is the explicit character policy. Arbitrary Unicode is not claimed because the controlled built-in Helvetica/WinAnsi strategy does not provide verified universal glyph coverage.
- The live browser preview is intentionally approximate and uses a representative page shape. Final fitting and geometry remain authoritative on the server for every page.
- A private server-rendered PDF thumbnail subsystem was not present in the Page Numbers baseline, so this ticket did not introduce an additional preview rendering endpoint.
- Watermarks are intentionally placed above existing content. At high opacity, users can obscure important source content; the preview and controlled opacity choices make this visible.
- Signed PDFs can be processed as structurally valid PDFs, but modifying them invalidates their cryptographic signature. Signature preservation is not supported.

## Merge-style page workspace and top toolbar refactor (2026-12-27)

- Replaced the single stage preview grid with a Merge-style page workspace (`WatermarkPagesView`): lazy-rendered PDF.js page cards with checkboxes, selected rings, live watermark text/position/rotation/size/opacity overlays, and `Skipped` badges for unselected pages.
- Added the floating `WatermarkToolbar` topbar matching Merge/Rotate/Page Numbers: scope pill (`All N pages watermarked` / `N selected · watermarked only`), Select all, Deselect all, Undo, Redo, Zoom out, Zoom in.
- Selection now happens via page cards; no selection watermarks all pages, selected pages switch to selected scope. Added the dismissible workspace hint below the toolbar explaining this behavior.
- Sidebar keeps Watermark text, Position (dropdown with hidden duplicate label), Style (Rotation/Size/Opacity), and Pages count summary; added `Output file name` (`.pdf`, default `watermarked`).
- Backend `ProcessWatermarkPdfRequest` / `WatermarkPdfController` / `AddPdfWatermark` accept optional `output_name` with safe slug naming; default remains `watermarked.pdf`.
- Workflow polish: Merge/Rotate-aligned header, fresh-capability re-inspection for Keep editing/cancel, reset input clearing, upload/processing busy states, and `tool_started`/`tool_failed` analytics.

Verification on 2026-12-27:

- `pnpm run build`, `pnpm exec tsc --noEmit`, and Laravel Pint passed.
- Focused Pest run passed: 57 tests, 1,545 assertions, including custom output filename `draft-copy.pdf`.
- Headless Chrome verified upload → page cards with CONFIDENTIAL overlays + topbar + dismissible hint, page selection (`Skipped` on page 2), and result `watermarked.pdf` (`2 pages · 1 watermarked`).


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
