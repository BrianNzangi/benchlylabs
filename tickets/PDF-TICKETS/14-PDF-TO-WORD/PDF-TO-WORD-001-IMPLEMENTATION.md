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
