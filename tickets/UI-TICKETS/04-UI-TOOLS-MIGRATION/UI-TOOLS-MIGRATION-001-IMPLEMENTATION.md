# UI-TOOLS-MIGRATION-001 — Implementation Record

Status: COMPLETE
Delivered: unified shell + file workflow migration for all 15 operational PDF tools and all 4 operational Image tools.

## Summary

Every operational PDF and Image tool now renders through `ToolPageShell` (canonical 1280px `SiteContainer` + 2xl sticky rails), composes its workspace through `FileToolWorkspace`, presents one shared result language, supports memory-only handoff from the universal router and from other tools, and offers Start Again (every tool) plus Change Action (eligible single-file tools) using the original browser `File`. All processing engines, validation, private storage, retention, cleanup, rate limits, timeouts, capabilities, routes, SEO, and the sitemap are unchanged. No dependency was added.

The original specification remains recorded separately in `UI-TOOLS-MIGRATION-001.md`.

## Starting baseline (confirmed before changes)

- Laravel: **399 tests / 2,461 assertions** — 398 passed, **1 pre-existing failure**.
  - Failure: `tests/Unit/FileActionResolverTest.php:15` asserted `pdf-to-jpg` `workflowEnabled === false` while `FileActionResolver::WORKFLOW_TOOLS` already contained `pdf-to-jpg`. This stale expectation was fixed as part of this ticket's resolver work.
- Browser logic: **149 / 149 passed** (`node --test "tests/JavaScript/*.test.ts"`)
- TypeScript: passed (`pnpm exec tsc --noEmit`)
- Pint: passed (`vendor/bin/pint --format agent`)
- Production build: passed; 2,594 modules; CSS 60.40 kB (12.95 kB gzip), JS 831.20 kB (223.54 kB gzip); pre-existing chunk-size advisory

## Tool inventory

All tools below are enabled, operational, and registered in `ToolRegistry`. No disabled or incomplete PDF/Image tool was promoted. `PDF Verify` and `Reorder PDF Pages` are not registered and were not created. `Image Metadata Viewer` is not implemented and was not added.

| Tool | Route | Category | Input | Output | Files | Family | Engine | Handoff | Change Action | Result | Status |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Merge PDF | /pdf/merge | PDF | PDF | PDF | Multi | D | qpdf | First-file + add more | Start Again only | Single | Migrated |
| Split PDF | /pdf/split | PDF | PDF | PDF(s)/ZIP | Single | C+G | qpdf | Yes | Yes | Multi | Migrated |
| Compress PDF | /pdf/compress | PDF | PDF | PDF | Single | B | MuPDF | Yes | Yes | Single (size) | Audited |
| PDF to JPG | /pdf/to-jpg | PDF | PDF | JPG/ZIP | Single | C+G | Poppler | Yes | Yes | Single download | Migrated |
| JPG to PDF | /pdf/from-jpg | PDF | JPG | PDF | Multi | D | Native JPEG | First-file + add more | Start Again only | Single | Migrated |
| Rotate PDF | /pdf/rotate | PDF | PDF | PDF | Single | C | qpdf | Yes | Yes | Single | Migrated |
| Extract PDF Pages | /pdf/extract-pages | PDF | PDF | PDF | Single | C | qpdf | Yes | Yes | Single | Migrated |
| Delete PDF Pages | /pdf/delete-pages | PDF | PDF | PDF | Single | C | qpdf | Yes | Yes | Single | Migrated |
| Protect PDF | /pdf/protect | PDF | PDF | PDF (AES-256) | Single | B+F | qpdf | Yes | Yes (no password) | Single | Migrated |
| Unlock PDF | /pdf/unlock | PDF | PDF | PDF | Single | B+F | qpdf | Yes | Yes (no password) | Single | Migrated |
| OCR PDF | /pdf/ocr | PDF | PDF | PDF | Single | A | OCRmyPDF/Tesseract (eng) | Yes | Yes | Single | Migrated |
| PDF to Word | /pdf/to-word | PDF | PDF | DOCX | Single | A | Python (pdfplumber/python-docx/pikepdf) | Yes | Yes | Single | Migrated |
| Word to PDF | /pdf/from-word | PDF | DOCX | PDF | Single | B | LibreOffice | Yes | Yes | Single | Audited |
| Add Page Numbers | /pdf/page-numbers | PDF | PDF | PDF | Single | B+C | Python | Yes | Yes | Single | Migrated |
| Watermark PDF | /pdf/watermark | PDF | PDF | PDF | Single | B+C | Python | Yes | Yes | Single | Migrated |
| Compress Image | /image/compress | Image | JPG/PNG/WebP | Same | Single | B | GD/Imagick | Yes | Yes | Single | Audited |
| Resize Image | /image/resize | Image | JPG/PNG/WebP | Same | Single | B | GD/Imagick | Yes | Yes | Single | Migrated |
| Convert Image | /image/convert | Image | JPG/PNG/WebP | JPG/PNG/WebP | Single | B | GD/Imagick | Yes | Yes | Single | Audited |
| Crop Image | /image/crop | Image | JPG/PNG/WebP | Same | Single | E | GD/Imagick | Yes | Yes | Single | Migrated |

Audited: PDF 15 / Image 4. Migrated: PDF 15 / Image 4 (four were already integrated and were aligned to the final shell only).

## Shared components

Added:

- `resources/js/lib/page-range.ts` — single validated page-range parser (bounds, ranges, commas, unique, sorted).
- `resources/js/components/tools/selected-files.tsx` — generic accessible multi-file list (count via index, move up/down, remove, drag); does not know PDF/Image internals.
- `resources/js/components/tools/file-result.tsx` — `FileResult` and `FileMultiResult` shared result surfaces (operation heading, safe filename/size, metrics, primary Download, actions slot, note).

Modified:

- `resources/js/components/tools/file-workflow-handoff.tsx` — added optional `acceptedTargets` so conversion destinations (JPG→PDF) validate the resolver output target.
- `resources/js/components/tools/pdf/selected-pdf-list.tsx` and `selected-jpg-list.tsx` — now thin wrappers over `SelectedFiles` (behavior and aria-labels preserved).
- `resources/js/components/tools/pdf/pdf-dropzone.tsx` — removed the built-in hidden handoff claim; it is now a pure multi-PDF dropzone (used only by Merge). All single-file tools use `FileWorkflowHandoff`/`claimFileHandoff` explicitly.

Reused unchanged: `ToolPageShell`, `FileToolWorkspace`/`ToolWorkspace`, `FileDropZone`, `FileWorkflowSelectedFile`, `FileWorkflowActions`, `FileActionRecommendations`, `SelectedFile`, `PrivacyNotice`, `AdSlot`, `AdRailLayout`, `SiteContainer`, `Breadcrumbs`, `NativeSelect`/`Select`.

`FileWorkflowPdfIntake` remains in the tree but is unused; it was not removed to avoid touching unrelated components.

## Multi-file architecture

- `merge-pdf` and `jpg-to-pdf` use `SelectedFiles` (via the PDF/JPG list wrappers) with add-more, drag + arrow reorder, and accessible remove.
- First-file handoff enabled for both (approved decision): a single compatible file initializes the list; the UI clearly communicates "Add more" and enforces the minimum at submit.
- Multi-file Change Action is deliberately Start Again only (`<FileWorkflowActions file={null} …/>`); generated output is never chained.

## Page-aware architecture

- Inspection remains authoritative; page controls render only after inspection.
- `parsePageRange` is reused by Rotate, Delete Pages, Extract Pages, Add Page Numbers, Watermark, and PDF to JPG (six prior copies removed). Split's extract mode keeps its existing server-validated semantics.

## Multi-output architecture

- Split, Extract Pages, and PDF to JPG keep their actual backend output (ZIP vs individual files); `FileMultiResult`/`FileResult` reflect real output. No packaging was changed.

## Interactive editor architecture

- Crop keeps its internal `react-image-crop` editor, numeric coordinate sync, aspect presets, and validation. The shared workflow wraps it; the destination performs normal inspection before the editor initializes.

## Password-tool handling

- Protect/Unlock keep passwords in local Inertia form state only. Passwords are not placed in handoff, URLs, analytics, or persistent storage, and are cleared after success. Change Action carries only the original `File`.

## Handoff

Eligible single-file destinations: Split, Compress PDF, PDF to JPG, Rotate, Extract, Delete, Protect, Unlock, OCR, PDF to Word, Word to PDF, Add Page Numbers, Watermark, Compress Image, Resize, Convert, Crop, plus (first-file) Merge and JPG to PDF.

Excluded: none of the operational tools. Reorder and PDF Verify do not exist; Image Metadata Viewer is not operational.

- Page-aware handoff behavior: the received PDF is shown as the selected file, then inspected; Change Action reuses the original PDF.
- Interactive editor handoff: Crop receives the image and performs its own inspection before editor initialization.
- Password handoff: only the original file crosses tools.

## ToolRegistry and FileActionResolver changes

- `ToolRegistry`: **no change** — all 30 tools (15 PDF, 4 Image, 4 Developer, 4 Text, 3 Generator) remain registered/enabled/featured as before.
- `FileActionResolver`:
  - Added `merge-pdf` to the PDF capabilities (group `edit`, priority 10) so single PDFs recommend first-file merge.
  - Added `merge-pdf` and `jpg-to-pdf` to `WORKFLOW_TOOLS` (`workflowEnabled = true`).
  - Deterministic group ordering (`convert`, `optimize`, `edit`, `security`) preserved; no empty groups; same-format image outputs still excluded.
- Tests updated to match the approved behavior: PDF manifest now contains `merge-pdf`; `pdf-to-jpg` and `jpg-to-pdf` are workflow-enabled.

## Processing integrity (per tool)

For every tool: processor, validation, storage, retention, cleanup, rate limit, timeout, and download security are **unchanged**. The migration changed only client-side presentation and workflow wiring. Processing POST endpoints, inspect endpoints, capability-authorized downloads, private temporary storage, TTL, and middleware throttles are untouched.

## Verification

Starting:
- Starting Laravel: **399 tests / 2,461 assertions** (398 passed, 1 pre-existing failure)
- Starting browser logic: **149 / 149**
- Starting TypeScript/Pint/build: passed

Final:
- Final Laravel: **404 tests / 2,575 assertions**, all passing (138.4s)
- Final browser logic: **154 / 154 passed** (149 + 4 `page-range` + 1 multi-file handoff)
- TypeScript: passed
- Pint: passed (`--format agent`)
- Production build: passed; 2,597 modules; CSS 60.22 kB (12.93 kB gzip), JS 820.27 kB (222.15 kB gzip); pre-existing chunk-size advisory
- Routes: unchanged (`routes/web.php` untouched)
- Sitemap/SEO: unchanged; registry-backed sitemap test passes
- ToolRegistry/FileActionResolver verification: `ToolRegistryTest`, `FileActionResolverTest`, `PublicPagesTest`, `FoundationConfigurationTest` pass

Focused migration coverage:
- `tests/Feature/FileWorkflowMigrationTest.php`: 4 tests / 97 assertions — shell adoption across all 19 pages, handoff + result control wiring, multi-file Start Again only, password analytics privacy.
- `tests/JavaScript/page-range.test.ts`: 4 tests — valid/invalid/out-of-range/empty/single/last/overlap.
- `tests/JavaScript/file-router.test.ts`: added first-file handoff test for JPG→PDF (with and without target) and Merge.
- `tests/Feature/PublicPagesTest.php`: added all-image-tool direct-visit loop and migrated-destination manifest assertions.

Secure downloads, private storage, cleanup, retention, rate limits, waitlist, homepage router, and ad-rail contracts continue to pass via existing regressions.

## Responsive verification (static, code-level)

- 375px / 390px: 16px gutters, compact menu, no side rails, wrapping action buttons, single-column config; multi-file lists and crop editor stack.
- 768px: 24px gutters; tablet layouts without side rails.
- 1024px / 1280px / 1440px: 32px gutters; workspace inside the 2xl rail grid where applicable.
- 1920px: 1280px canonical content with 160px sticky `2xl` rails.

## Browser visual QA

The environment exposes no browser surface. Live interaction, drag/drop, Back/Forward, and screenshot comparison were not performed.

- Browser interaction QA: **pending**
- Browser visual QA: **pending**
- Screenshots: **not captured**

These are not claimed as passed; automated TypeScript, build, PHP feature, and browser-logic verification is green.

## Limitations and deviations

- Multi-file first-file handoff is enabled (approved) and deliberately limited to Start Again for action changes.
- Split's extract-mode page selection keeps its existing server-validated semantics rather than adopting `parsePageRange`, preserving behavior.
- `FileWorkflowPdfIntake` is retained but unused.
- No new dependency, no generic processor, no universal processing endpoint.
- UI-NONFILE-TOOLS-001 was not started.
