# PDF-TO-WORD-001 - Implementation Record

## Status

Completed on 2026-10-05. `/pdf/to-word` converts native, scanned, and mixed PDFs into editable `converted.docx` documents through the established private two-stage tool flow.

## Architecture Decision

The selected implementation uses a custom, bounded reconstruction pipeline instead of `pdf2docx` or PyMuPDF:

- `pdfplumber` 0.11.10 and `pdfminer.six` 20260107 extract positioned characters, font attributes, lines, rectangles, tables, annotations, hyperlinks, images, and page geometry.
- `python-docx` 1.2.0 creates real Word paragraphs, formatted runs, heading styles, lists, tables, sections, page breaks, and embedded images.
- `pikepdf` 10.16.0 safely accesses native PDF image objects.
- The existing OCRmyPDF 17.13.0 and Tesseract 5.5.3 English stack is reused internally for scanned and mixed PDFs. No duplicate OCR command implementation was introduced.
- `DocxValidator` validates the final Open XML ZIP package before it is exposed.

PyMuPDF was not selected because it requires AGPL-3.0 compliance or an Artifex commercial license. `pdf2docx` is no longer actively maintained by Artifex, depends on PyMuPDF, and does not independently resolve that licensing requirement. Poppler provides useful extraction/rendering components but does not reconstruct Word semantics. LibreOffice is used only for final compatibility/render QA, not production conversion.

The converter runs in a dedicated `uv` environment using CPython 3.14.8. Exact resolved packages are:

```text
cffi==2.1.1
charset-normalizer==3.5.2
cryptography==50.0.2
lxml==6.1.3
packaging==26.3
pdfminer-six==20260107
pdfplumber==0.11.10
pikepdf==10.16.0
pillow==12.3.0
pycparser==3.0
pypdfium2==5.14.0
python-docx==1.2.0
typing-extensions==4.16.0
```

Licenses for the selected top-level stack are MIT for pdfplumber, pdfminer.six, and python-docx, and MPL-2.0 for pikepdf. Resolved dependencies and bundled PDFium carry their own notices. Production distribution must retain and review applicable notices. This is not legal advice.

## Conversion Paths

### Native PDFs

The source is parsed directly. The converter preserves page size/orientation, source page boundaries, conservative reading order, heading emphasis, basic run formatting, bullet/numbered lists, recognizable line-based tables, and meaningful embedded images. It uses safe Arial fallback rather than extracting or embedding source fonts.

### Image-only PDFs

The existing `PdfOcrProcessor` produces a private searchable intermediate using English OCR. Positioned OCR text is reconstructed into editable Word paragraphs. Full-page scan images are deliberately not inserted, avoiding duplicate visible page imagery plus text.

### Mixed PDFs

OCRmyPDF page-aware skip mode retains native text and OCRs only pages that need it. The resulting private searchable intermediate is extracted once, preventing double OCR and duplicated text. The intermediate is deleted after conversion.

## Delivered Flow

- `GET /pdf/to-word` renders the accessible Inertia React page.
- `POST /pdf/to-word/inspect` validates one PDF, rejects encryption, stores it privately, classifies it as `native`, `image_only`, or `mixed`, and returns safe capability metadata.
- `POST /pdf/to-word/process` reauthorizes the capability, revalidates the source, performs controlled OCR where needed, reconstructs DOCX, validates the package/content, and exposes `converted.docx` through the existing secure download route.
- The page includes upload progress, classification guidance, conditional OCR language selection, processing/success states, download/reset, expiry/privacy guidance, and honest layout limitations.
- PDF to Word is enabled, featured, searchable, included in category/public discovery, sitemap generation, and related-tool results.

## Security and Resource Controls

- Browser input is limited to operation ID, capability, and an allow-listed OCR language when required.
- Python paths, output paths, XML, OCR flags, parser controls, font paths, and command arguments are server owned.
- Symfony Process receives structured argument arrays with a 180-second timeout.
- Limits: 25 pages, 50 extracted images, 100 MB DOCX, 500 ZIP entries, 250 MB uncompressed package data, and two conversions per minute.
- Source, OCR intermediate, extracted media, candidates, and results remain private and operation-owned.
- Failed operations delete their private directory. Successful OCR intermediates are deleted before finalization.
- DOCX validation requires `[Content_Types].xml`, `_rels/.rels`, `word/document.xml`, and `word/styles.xml`.
- Validation rejects ZIP traversal, excess entries/uncompressed size, macros, embedded/OLE packages, DDE content, external relationships, empty output, and insufficient editable text.
- Safe metadata is set by the converter; local paths, temporary filenames, source metadata, commands, capabilities, and recognized text are not emitted in result metadata or analytics.
- Output is macro-free `.docx` with the correct Office Open XML MIME type and no-store/nosniff headers.

## Important Files

- `app/Contracts/Pdf/PdfToWordConverter.php`
- `app/Services/Pdf/PythonPdfToWordConverter.php`
- `app/Services/Pdf/PdfToWordResult.php`
- `app/Services/Pdf/DocxValidator.php`
- `resources/scripts/pdf_to_word.py`
- `app/Actions/Tools/Pdf/InspectPdfForWord.php`
- `app/Actions/Tools/Pdf/ConvertPdfToWord.php`
- `app/Http/Controllers/Tools/Pdf/PdfToWordInspectionController.php`
- `app/Http/Controllers/Tools/Pdf/PdfToWordController.php`
- `app/Http/Requests/Tools/Pdf/InspectPdfToWordRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessPdfToWordRequest.php`
- `resources/js/pages/tools/pdf/to-word.tsx`
- `tests/Feature/PdfToWordTest.php`
- `tests/Fixtures/pdf-to-word-native.pdf`

Supporting changes were made to `ToolOperation`, `ToolOperationManager`, `ToolRegistry`, `PublicPageController`, `HandleInertiaRequests`, `AppServiceProvider`, route/configuration files, shared TypeScript types, `.env.example`, and public/registry tests.

## Configuration and Production Requirements

Production must reproduce the pinned isolated Python environment and set `PDF_TO_WORD_PYTHON` to its absolute interpreter path. It must also reproduce the existing qpdf, OCRmyPDF, Tesseract English, and private tool-storage configuration. The local development interpreter is:

```text
C:\Users\Nzzangi\AppData\Local\BenchlyLabs\pdf-to-word\venv\Scripts\python.exe
```

The machine-specific path exists only in local `.env`; `.env.example` provides portable placeholders and all resource controls. LibreOffice 26.8.0.3 was installed for compatibility/render QA but is not invoked by production requests.

## Verification Results

- Native fixture: two pages, 11 extracted paragraphs, one real Word table, one embedded image, 406 editable non-whitespace characters, and a 48,821-byte DOCX.
- Scanned fixture: two pages, six editable paragraphs, 94 editable non-whitespace characters, and a 35,500-byte DOCX. Representative phrases `BENCHLY LABS OCR TEST`, `Invoice Number 48392`, and `Total 127.50` were retained without page screenshots.
- Mixed fixture: two pages, four editable paragraphs, 72 editable non-whitespace characters, and a 35,514-byte DOCX. Native first-page text and OCR second-page text were both retained without duplication.
- Native package inspection confirmed representative text, a real `<w:tbl>` table, media relationships, sections, and Word list styles.
- Secure download verification passed for filename, DOCX MIME, `Cache-Control: private, no-store`, and `X-Content-Type-Options: nosniff`.
- Canonical LibreOffice rendering produced six page PNGs. Every page was inspected at full detail. No clipping, overlap, broken tables, missing text, duplicate list markers, unresolved OCR tokens, stretched images, or malformed page transitions remained.
- Focused PDF-to-Word/OCR/public/registry verification: 27 tests passed, 177 assertions.
- Full regression suite: 149 tests passed, 798 assertions.
- Pint passed.
- `pnpm exec tsc --noEmit` passed.
- Vite 8.3.2 production build passed with 2,476 modules transformed.
- Route inspection confirmed exactly `pdf.to-word.inspect` and `pdf.to-word.process`.
- Cleanup completed and removed eight expired operations before final QA cleanup.

## Limitations and Preservation Matrix

Verified: editable paragraphs/runs, conservative headings, Word bullets and numbering, simple bordered tables, native raster images, image aspect ratio, source page order, page breaks, representative page size/orientation, English OCR, mixed-page OCR policy, valid macro-free DOCX packaging, and Word/LibreOffice compatibility.

Reasonable but not guaranteed: multi-column reading order, paragraph grouping, heading inference, font-weight/style inference, complex table detection, image placement, unusual page geometry, and OCR spatial ordering.

Not reconstructed or not comprehensively verified: exact font identity, embedded fonts, vector drawings, complex merged/nested/shaded tables, floating object coordinates, repeated headers/footers, PDF form controls as Word controls, PDF annotations as Word comments, outlines/bookmarks, equations, footnotes, digital signatures, advanced accessibility metadata, and arbitrary PDF metadata. Hyperlink coordinates are available to the extraction layer, but hyperlink relationship preservation was not shipped because robust text-range association was not verified. Mixed/scanned paths prioritize editable text and intentionally omit full-page raster backgrounds. Producing a new DOCX does not preserve PDF digital signatures.

## Deviations

- The final architecture uses permissively licensed pdfplumber/pdfminer rather than the technically richer PyMuPDF path because the latter requires a separate AGPL/commercial licensing decision.
- LibreOffice was added only after explicit approval and is a QA dependency, not part of the synchronous production conversion path.
- Exact visual replication is intentionally secondary to useful editability, especially for scanned PDFs.

## Compress-aligned workflow refactor (2026-12-27)

Refactored `/pdf/to-word` to match the current Compress PDF workflow while retaining PDF-to-Word-specific scan and OCR behavior:

- Visible tool title is now `Convert to Word` (registry name, header, sidebar, result sidebar, apps rail) while the SEO title remains `PDF to Word Online | Benchly Labs`.
- Inspected workspace now uses `UploadedDocumentTable` + hero `FileDropZone` (`Add files` / `drop or paste a file here`) under `PdfPreviewProvider`, replacing the isolated preview card. `ToolSingleFileStage` remains for the initial empty upload state.
- Sidebar actions now follow `hasUpload`: submit/replace/new task states disable correctly during upload and processing, and the duplicate sidebar file summary was removed in favour of the workspace table.
- Workspace header now uses the selected filename, includes upload + processing busy states, and aligns cancel/new-task behavior with Compress.
- `Keep editing` and cancel-while-processing now re-inspect the original local file to issue a fresh operation capability while preserving the chosen OCR language; this fixes the stale processing-session error on a second conversion.
- Reset clears the native file input, errors, progress state, result, inspection, and preserved language refs.
- Added `tool_started` on inspection and `tool_failed` tracking on inspect/process errors; progress copy now uses `Converting to Word` and `Converting and verifying`.
- Removed the `FileWorkflowActions` result block (`Convert another PDF` / `Change action`), matching the compressed/split result cleanup. `FileWorkflowHandoff` remains for upload handoff into DOCX.

Verification on 2026-12-27:

- `pnpm run build` passed.
- Focused Pest runs passed: 52 tests / 1,433 assertions across PDF to Word, rollout, workflow migration, inline workspace, and workbench; plus 45 tests / 398 assertions across PDF to Word, category discovery, featured tools, and public pages.
- Laravel Pint passed.
- Headless Chrome verified upload → inspected table/drop zone → Document scan sidebar → conversion result → Keep editing → second conversion (`converted.docx`) with no session error and no legacy result actions.
- `pnpm exec tsc --noEmit` passed.

### Post-refactor workspace cleanup

- Removed the hero `FileDropZone` below the uploaded workspace once a file has been uploaded/inspected. The inspected state now shows only `UploadedDocumentTable`; replacement remains available through Replace in the table actions and sidebar, while `ToolSingleFileStage` still owns the initial empty upload state.
- Updated `ToolRolloutTest` source contract and re-ran build plus 35 focused tests (869 assertions); all passed.
- Moved the document scan notice (native / scanned / mixed OCR copy) out of the sidebar into a dismissible notice on top of `UploadedDocumentTable`, with a `Dismiss document scan notice` button. Dismissal resets on new inspection and new upload; OCR language controls and page → DOCX summary remain in the Document scan sidebar.
- Rebuilt and reran 30 focused tests (656 assertions); all passed, and `tsc --noEmit` passed.

## Multi-file batch conversion and Word format options (2026-12-27)

- Added an **Output format** selector under `OUTPUT FORMAT` with `Word (.docx)` and `Word (.doc)`, plus helper copy `Choose between modern .docx or legacy .doc format.`
- Restored the hero `FileDropZone` below the uploaded file table with `multiple` support and `Add files` / `drop or paste a file here`; adding, removing, or replacing files re-inspects the current local batch and preserves the selected output format and OCR language.
- Replaced the single uploaded table with `ToWordFileTable`, showing every file's name, pages, size, scan status (`Editable text`, `Scanned · OCR`, `Mixed · OCR`), and per-file remove control.
- Free batch limit chosen and enforced: **up to 5 PDFs per conversion**, **up to 25 pages per PDF**, **up to 50 combined pages**, **up to 100 MB combined**, with the existing rate limiter (`PDF_TO_WORD_RATE_LIMIT`, default 2 conversions/minute). Limits are configurable through `PDF_TO_WORD_MAX_FILES` and `PDF_TO_WORD_MAX_TOTAL_PAGES`.
- Inspection now accepts `files[]`, analyzes every PDF, stores per-file document type / OCR metadata, and returns an aggregate scan notice plus per-file metadata.
- Conversion processes each inspected file independently into its own Word output. Single outputs keep `converted.docx` / `converted.doc`; multiple outputs use unique source-derived names (`report.docx`, `report-2.docx`) and are packaged in `converted-word-files.zip` with a `Download all` result flow.
- Legacy `.doc` conversion uses a new `DocxToDocConverter` contract and `LibreOfficeDocxToDocConverter` (LibreOffice `doc:MS Word 97` filter) with OLE header validation, output-size limits, and cleanup. On Windows the converter falls back to the standard LibreOffice install path when `soffice` is not on PATH; production requires LibreOffice or `LIBREOFFICE_BINARY` configured.
- Result screen now lists all converted files individually with per-file actions, `Download all` for batches, and aggregated page/paragraph/table metrics. Keep editing re-inspects the local batch while preserving language and output format.
- `ToolSingleFileStage` gained optional `multiple` support for the initial upload drop zone.

Verification on 2026-12-27:

- `pnpm run build` and `pnpm exec tsc --noEmit` passed.
- Focused Pest run: 55 tests, 1,476 assertions passed (including multi-PDF ZIP conversion, legacy `.doc` output with mocked converter, batch-limit validation, and workflow contracts).
- Headless Chrome verified two-file upload, both file rows and per-file OCR/type statuses, restored drop zone, Output format options, conversion to legacy `.doc` with two files (`sample.doc`, `sample2.doc`), Download all result, single-file conversion, and Keep editing → second conversion.
- Laravel Pint passed.

### Blank-page fix for legacy persisted state (2026-12-27)

- Root cause: browsers with an existing IndexedDB snapshot from the earlier single-file `to-word` implementation stored `{file, process, inspection, result}` instead of the new multi-file `{files, ...}` snapshot. Restoring it set `upload.data.files` to `undefined`, crashing the page during render.
- Added snapshot `version: 2` and defensive restore validation in `to-word.tsx`; legacy/invalid snapshots are ignored (and cleaned up by the persistence effect), and `files` falls back to an empty array.
- Rebuilt and verified with a simulated legacy IndexedDB record: `/pdf/to-word` renders normally with no runtime exceptions; focused Pest run passed (28 tests, 559 assertions).

### Output file name input (2026-12-27)

- Added an `Output file name` section to the Convert to Word sidebar with a `.docx` / `.doc` suffix reflecting the selected output format. Default is `converted`.
- Single-file outputs download as `<name>.<format>`; batch outputs use `<name>-1.<format>`, `<name>-2.<format>`, etc., and the ZIP uses `<name>.zip`.
- Added optional `output_name` validation (max 100 chars) to the process endpoint and server-side slug sanitisation. Empty/omitted names preserve legacy `converted`/source-derived naming.
- Persistence restores the output name safely for snapshots created before this field existed.
- Build, `tsc`, Pint, and focused tests passed (46 tests, 1,127 assertions).

### Sidebar cleanup (2026-12-27)

- Removed the `Document scan` sidebar section and its `Review the OCR requirement and choose a language.` / file-count summary block. Per-file scan status remains in `ToWordFileTable`, and the dismissible scan notice remains above the table.
- Rebuilt and reran focused tests (29 tests, 565 assertions); all passed.

### Free-tier limits and copy adjustments (2026-12-27)

- Split free limits by document type: native PDFs keep up to 5 files / 50 combined pages (25 per file), while scanned/OCR pages are capped at 10 pages total per conversion (`PDF_TO_WORD_MAX_OCR_PAGES=10`). Mixed PDFs count only their `pagesNeedingOcr` toward the OCR cap.
- Added explicit per-tool size limits: `PDF_TO_WORD_MAX_FILE_SIZE_MB=20` per PDF and `PDF_TO_WORD_MAX_TOTAL_SIZE_MB=50` combined, enforced in page props, client validation, and inspection request validation.
- Limit pills now display: PDF only · up to 5 files · max 25 pages each · max 50 pages total · OCR max 10 pages · max 20 MB each · max 50 MB total · deleted after 60 min.
- Workspace empty summary now reads `Takes PDF · up to 5 files` instead of `Takes PDF · add one file`.
- Added `.env.example` entries for the new limits and tests for OCR page cap, file size cap, and page props.
- Build, `tsc`, Pint, and focused tests passed (30 tests, 581 assertions).

### Progressive disclosure for dropzone limits (2026-12-27)

- Reduced visible dropzone notes to three baseline items: `PDF only`, `Up to 5 files (50 MB total)`, and `Auto-deleted in 60m`, followed by an info `Limits` trigger with hover/focus tooltip.
- Tooltip breakdown: `Pages: Max 25 per file (50 total)`, `OCR: Max 10 pages`, `Size: Max 20 MB per file (50 MB total)`.
- Extended shared `FileDropZone` and `ToolSingleFileStage` with optional `notesExtra` slot so the compact limits trigger renders inside the shared notes row without changing other tools.
- Updated source-contract tests; build, `tsc`, and focused tests passed (30 tests, 587 assertions).


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
