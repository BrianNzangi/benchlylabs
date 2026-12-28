# WORD-TO-PDF-001 — Implementation Record

## Status

Complete on 2026-10-05. The public Word-to-PDF tool is enabled at `/pdf/from-word` and accepts one `.docx` file. Legacy `.doc`, macro-enabled `.docm`, templates, RTF, ODT, and extension-only impostors are rejected.

## Delivered architecture

- Two-stage Inertia workflow: `POST /pdf/from-word/inspect`, then capability-authorized `POST /pdf/from-word/process`.
- Private `ToolOperation` storage uses `input/input-001.docx`, a private work directory, and `output/converted.pdf`. Display names never become paths or process arguments.
- `DocxInspector` performs centralized Open XML package validation and is also reused by the existing PDF-to-Word output validator.
- `LibreOfficeWordToPdfConverter` invokes LibreOffice through Laravel's structured Process API. It uses `--headless`, `--nologo`, `--nodefault`, `--nolockcheck`, `--nofirststartwizard`, the explicit `pdf:writer_pdf_Export` filter, a controlled output directory, and a unique `-env:UserInstallation=file:///...` profile.
- The candidate is size-bounded and validated by qpdf through `PdfProcessor`. It must be valid, unencrypted, non-empty, and contain at least one page. Native source text also requires meaningful extractable PDF text before publication.
- `ToolDownload` serves `converted.pdf` as `application/pdf` with private/no-store, no-cache, and `nosniff` headers.
- Processing is synchronous and bounded. No queue, Redis, database document storage, Python renderer, or cloud conversion API was added.

## Security policy

DOCX validation requires a readable ZIP plus `[Content_Types].xml`, `_rels/.rels`, `word/document.xml`, and `word/styles.xml`. XML parsing uses `LIBXML_NONET`, never expands entities, and rejects DTD/entity declarations and malformed XML.

Archive policy:

- maximum 500 entries;
- maximum 250 MiB expanded content;
- maximum 200:1 aggregate compression ratio;
- maximum 20 MiB per XML part;
- maximum 100 media files, 25 MiB each, and 100 MiB aggregate;
- maximum 20,000 pixels on either media dimension and 100 million pixels per image;
- duplicate, absolute, drive-letter, UNC, NUL, and archive-escaping paths are rejected;
- internal relationship targets are resolved against their owning package part and cannot escape the package root;
- macros/VBA, macro-enabled content types, ActiveX, OLE/embedded packages, executable/archive payloads, and DDE fields are rejected;
- external templates, images, local files, FTP, UNC, and other external relationships are rejected.

HTTP(S) and mailto relationships are allowed only when their relationship type is `hyperlink`. They remain link annotations and are not fetched during the verified conversion. Production should additionally deny outbound network access for the LibreOffice worker as defense in depth.

Each conversion uses a separate LibreOffice profile and structured arguments, so document data cannot inject a shell command or share profile state. Failure and timeout paths remove the candidate, profile, and private operation. Logs contain only tool, opaque operation ID, document classification where applicable, and exception class—not document content or physical paths.

## Resource and runtime configuration

| Control | Default |
| --- | ---: |
| Upload | `TOOLS_MAX_UPLOAD_SIZE_MB=50` |
| Expanded DOCX | `DOCX_MAX_EXPANDED_SIZE_MB=250` |
| Archive entries | `DOCX_MAX_ARCHIVE_ENTRIES=500` |
| Compression ratio | `DOCX_MAX_COMPRESSION_RATIO=200` |
| Media | 100 files / 25 MiB each / 100 MiB aggregate |
| Conversion timeout | `WORD_TO_PDF_TIMEOUT=90` seconds |
| Output | `WORD_TO_PDF_MAX_OUTPUT_SIZE_MB=100` |
| Processing limiter | `WORD_TO_PDF_RATE_LIMIT=2` per minute per IP |
| Temporary retention | 60 minutes by default |

Production must set `LIBREOFFICE_BINARY` to an installed executable; no developer-specific path is committed. Recommended deployment is a dedicated low-privilege user or container with no application secrets in accessible paths, restricted outbound networking, OS-level CPU/memory limits, per-operation profiles, cleanup scheduling, and only properly licensed required fonts.

## LibreOffice verification

- Converter: LibreOffice Writer headless export.
- Installed version: LibreOffice `26.8.0.3` x86_64.
- Export filter: `pdf:writer_pdf_Export`.
- Generated PDF: version 1.7, tagged, unencrypted, no JavaScript.
- Profile isolation: separate profiles passed with `-env:UserInstallation=file:///...`.
- Concurrency: two simultaneous conversions with distinct profile/output directories both passed without locking or cross-output.
- Representative isolated conversion: 5,935 ms observed on Windows; the 90-second default leaves material headroom while remaining bounded.
- Windows behavior: the launcher can return before the generated file becomes visible during direct CLI QA; the Laravel Process invocation waits for the actual conversion process and then verifies the expected file.
- Linux production: install the same supported LibreOffice major/minor where possible, configure an absolute executable, install required fonts with redistribution rights, keep the worker headless, and rerun canonical rendering in the production image.

LibreOffice is distributed under MPL 2.0 and includes components under other open-source licenses. The official project states it may be used in business; operators distributing a LibreOffice build must review the exact installed build's included license files and comply with applicable notices. This is engineering documentation, not legal advice. References: [LibreOffice licenses](https://www.libreoffice.org/licenses/) and [LibreOffice FAQ](https://www.libreoffice.org/faq/).

## Rendering verification

The canonical fixture contains title/headings, paragraphs, bold, italic, underline, bullet and numbered lists, a bordered table, a landscape image, an HTTP hyperlink, header/footer/page number fields, an explicit page break, non-default margins, A4 portrait and landscape sections, a Letter portrait section, and a deliberately missing font name.

| Feature | Result |
| --- | --- |
| Paragraphs/headings/bold/italic/underline | Verified visually and by extracted text |
| Bulleted/numbered lists | Verified visually |
| Table rows, columns, borders, and text | Verified visually and by extracted text |
| Image and aspect ratio | Verified visually; no stretching or cropping |
| Hyperlink | Verified as a clickable PDF annotation without retrieval |
| Header/footer/page numbers | Verified on rendered pages |
| Explicit page break | Verified: page-two content starts on a new page |
| A4 portrait | Verified at 595.304 × 841.89 points |
| A4 landscape | Verified at 841.89 × 595.304 points |
| Letter portrait | Verified at 612 × 792 points |
| Margins/mixed orientation | Verified visually across four pages |
| Searchability | Verified with MuPDF; `ORCHID RIVER 2048` and table/section text extracted |
| Missing font | Verified conversion succeeds using LibreOffice fallback; layout can change |
| Equations and foot/endnotes | Not verified; LibreOffice behavior is best-effort |
| Comments, tracked changes, hidden text | Not verified; output reflects LibreOffice's visible export state and is not promised to preserve review metadata |
| Macros/ActiveX/embedded packages | Not supported; rejected before conversion |

The final fixture was 50,152 bytes compressed, 859,676 bytes expanded, 20 entries, 507 non-whitespace text characters, and one 25,092-byte image. Output was 107,045 bytes and four pages. qpdf validation, Poppler rendering of every page, text extraction, page-size checks, link inspection, and manual visual inspection all passed. No missing text, overlap, clipping, broken table, distorted image, missing header/footer, or unexpected blank page was observed.

## Backend and frontend

Important backend files include `DocxInspector`, `ValidDocx`, `InspectWordForPdf`, `ConvertWordToPdf`, `WordToPdfConverter`, `LibreOfficeWordToPdfConverter`, the two controllers/requests, document configuration, operation storage extensions, routes, limiter, provider binding, and ToolRegistry entry.

The React page provides DOCX-only selection, client size/extension feedback, upload progress, inspection summary without a fake pre-conversion page count, processing state, resulting authoritative page count, download/reset controls, privacy/expiry copy, limitations, responsive layout, keyboard-accessible native controls, live status, and error alerts. Analytics records only the tool identifier and resulting page count; it receives no filenames or document content. Ad slots remain separate from controls.

## Exact verification results

- PHP: 8.4.25.
- Laravel: 13.34.0.
- LibreOffice: 26.8.0.3.
- qpdf: 12.4.2.
- Poppler/pdfinfo: 26.07.0.
- Full Pest suite: **165 passed, 866 assertions**.
- Word-to-PDF focused suite: **16 passed, 64 assertions**.
- Existing PDF-to-Word plus DOCX inspection compatibility: **26 passed, 122 assertions** by combining the final Word-to-PDF result with the prior compatibility rerun.
- Pint: passed using `--format agent` (the workspace has no `.git`, so `--dirty` is unavailable).
- TypeScript: passed (`pnpm exec tsc --noEmit`).
- Production build: passed; 2,477 modules transformed.
- Cleanup: passed; 0 expired operations removed.
- Routes: inspect and process routes present with their named endpoints.
- ToolRegistry/public pages/sitemap: enabled and regression-tested; 13 public PDF tools and 8 featured tools.
- Real conversion, qpdf, text extraction, page dimensions, hyperlink annotation, missing-font fallback, concurrent conversion, failure cleanup, private download, and rendered visual QA: passed.
- Browser interaction QA: pending because both Chrome and the in-app browser were unavailable to the computer-use runtime. HTTP/Inertia rendering, forms, validation, routes, TypeScript, and production assets are covered by automated verification.

## Limitations and deviations

- Perfect Microsoft Word pixel identity is not promised; LibreOffice and server fonts determine pagination and line wrapping.
- Fonts unavailable on the conversion server are substituted. Proprietary fonts are not bundled.
- Hyperlinks are the only allowed external relationship type and are limited to HTTP, HTTPS, or mailto. They are retained as links, not fetched resources.
- Page count is deliberately omitted during inspection and reported only after conversion.
- Browser interaction could not be exercised in this environment; this is recorded rather than claimed.

## To-Word parity UI/workflow refactor (2026-12-27)

- Reworked `/pdf/from-word` to match the current Convert to Word workflow:
  - Multi-DOCX upload (up to 5 files, 20 MB each, 50 MB combined) with `FromWordFileTable` and hero `FileDropZone` below for adding files.
  - Dismissible package security notice above the table; per-file character count and `Security checked` status in the table.
  - Progressive-disclosure limit pills: `DOCX only`, `Up to 5 files (50 MB total)`, `Auto-deleted in 60m`, plus hover/focus `Limits` tooltip (`Files: Max 5 per conversion`, `Size: Max 20 MB per file (50 MB total)`, `Output: One searchable PDF per DOCX`).
  - Workspace header copy updated to `Takes DOCX · up to 5 files`; empty title `Add a Word document to start`.
  - Sidebar now exposes `Output file name` (`.pdf` suffix, default `converted`); single output `<name>.pdf`, batch outputs `<name>-1.pdf`, `<name>-2.pdf`, ZIP `<name>.zip`.
  - Removed the old sidebar `Package summary` section and result `FileWorkflowActions` (`Convert another DOCX` / `Change action`), matching To Word/Split cleanup.
  - Added fresh-capability re-inspection for `Keep editing` and processing cancel; reset clears the native file input; added `tool_started`/`tool_failed`/`tool_completed` analytics.
- Backend: `InspectWordToPdfRequest`/`InspectWordForPdf` now accept `files[]` and store per-file metadata; `ProcessWordToPdfRequest`/`WordToPdfController`/`ConvertWordToPdf` support batches, ZIP download, and optional `output_name`; `markWordToPdfInspected` stores `word_to_pdf_files`; legacy single-file metadata remains supported.
- LibreOffice Word-to-PDF converter now also falls back to the standard Windows LibreOffice path when `soffice` is not on PATH (matching the DOCX-to-DOC converter).
- Added `WORD_TO_PDF_MAX_FILES`, `WORD_TO_PDF_MAX_FILE_SIZE_MB`, `WORD_TO_PDF_MAX_TOTAL_SIZE_MB` to `.env.example` and page limits now use the per-tool values.

Verification on 2026-12-27:

- `pnpm run build`, `pnpm exec tsc --noEmit`, and Laravel Pint passed.
- Focused Pest runs passed: 48 tests, 1,342 assertions (word-to-pdf multi conversion + ZIP, inspect batch limits, rollout/workbench/workflow contracts).
- Headless Chrome verified multi-DOCX upload, table rows, security notice, restored drop zone with limit pills/tooltip, output file name input, and inspection state matching To Word.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
