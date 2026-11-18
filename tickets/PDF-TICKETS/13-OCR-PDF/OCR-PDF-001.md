# OCR-PDF-001 - Make Scanned PDFs Searchable and Selectable

## Objective

Implement OCR PDF at `/pdf/ocr`. The tool accepts one scanned or image-based PDF and produces `searchable.pdf` containing the original visual page content plus a positioned invisible text layer that can be searched, selected, and copied.

This ticket does not create DOCX, reconstruct page layouts as newly typeset text, translate, summarize, or edit native PDF text.

## Required User Flow

```text
Upload PDF
-> inspect and classify text status
-> choose an installed language
-> OCR eligible pages
-> validate PDF/page count/output size
-> verify meaningful extractable text
-> download searchable.pdf
```

## Architecture Gate

Before implementation:

1. Evaluate OCRmyPDF and a direct Tesseract render/hOCR/overlay pipeline.
2. Inventory Python, Tesseract, language packs, OCRmyPDF, Ghostscript, qpdf, Poppler, and MuPDF.
3. Record exact runtime/binary versions, dependency chain, security, licensing, Windows/Linux deployment, and resource implications.
4. Select an architecture that generates a correctly positioned searchable layer without replacing the original page appearance.
5. Do not silently install OCR engines, Python packages, Ghostscript, or language data.

If the selected architecture requires unavailable dependencies, document the evaluation and exact installation requirements, then stop. Existing qpdf, Poppler, and MuPDF must not be presented as OCR engines.

## Input and Inspection

- Accept exactly one content-validated PDF within the shared upload limit.
- Reuse `ValidPdf`, `PdfInspector`, private `ToolOperation`, capability authorization, secure downloads, expiration, and cleanup.
- Reject encrypted input with: `This PDF is password protected. Unlock it before running OCR.`
- Analyze text page-by-page and classify the source as `image_only`, `mixed`, or `searchable`.
- Use a documented meaningful heuristic rather than treating one extracted character as a searchable document.
- Return safe metadata: filename, size, page count, status, count of pages needing OCR, configured language choices, operation/capability, and expiry.
- A document with meaningful usable text throughout returns `This PDF already contains searchable text.` and is not unnecessarily rewritten.

## OCR Policy

- English is the guaranteed MVP language.
- Server configuration is the language source of truth and must support adding verified language packs later.
- The browser submits only allow-listed product options; it cannot control language identifiers outside the configured set, OCR engine flags, PSM/OEM, DPI, thresholds, binaries, or paths.
- Preserve source appearance over aggressive cleanup.
- Mixed PDFs should preserve existing usable text and OCR only pages that require it when the engine safely supports that policy.
- Auto-rotation and deskew may be exposed only after real testing demonstrates reliable behavior without crop/distortion.
- Never modify the original source or rebuild every page as newly typeset content.

## Processing Architecture

Use the existing two-stage private operation flow:

- `POST /pdf/ocr/inspect`
- `POST /pdf/ocr/process`

Introduce a focused `PdfOcrProcessor` boundary if appropriate. The engine adapter owns availability/version diagnostics, configured language discovery, server-generated arguments, structured process execution, timeout, engine failures, and candidate creation. HTTP, operation lifecycle, capability authorization, validation, download, analytics, and UI remain outside it.

`OcrPdf` must reauthorize the operation, revalidate the original, enforce limits, run OCR into a controlled private candidate, validate it with qpdf, preserve page count and dimensions, require unencrypted bounded output, and prove that the final PDF itself contains meaningful extractable text before exposing it.

## Security and Resource Requirements

- Treat PDFs and recognized text as hostile input.
- Use Laravel/Symfony Process argument arrays with no shell interpolation.
- Use only controlled private input/output/temp paths and server-owned flags.
- Add dedicated timeout, page limit, output/temp bounds, raster pixel protection, and rate limiting.
- Clean candidates/intermediates on success, failure, and timeout.
- Do not expose engine stderr, recognized document text, filenames, physical paths, capabilities, or command lines in logs or analytics.
- Keep the MVP synchronous and bounded; do not add Redis, queues, workers, R2, authentication, or database persistence.

## Candidate Acceptance

The private candidate must exist, be non-empty, structurally valid, unencrypted, within bounds, and have the exact source page count. Verify meaningful extractable text from the final PDF, not merely a sidecar or process log. An image-only fixture containing representative invoice phrases must allow those phrases to be extracted/searched after processing.

## Frontend

Build an accessible responsive Inertia React page with upload/inspection, source metadata, OCR suitability state, installed language selection, indeterminate processing, successful searchable result/download, already-searchable state, reset, privacy/expiry guidance, and accurate limitations. Keep ads outside controls/results and analytics content-free.

## Verification

Create representative image-only, mixed, already-searchable, rotated, skewed, blank-page, and multi-page fixtures where applicable. Verify real OCR text accuracy, selectable/searchable output, page count/order/dimensions, visual preservation with Poppler, source-vs-result image similarity, encrypted/invalid input, language allow-listing, capability boundaries, engine failure/timeout/cleanup, output headers, ToolRegistry/public discovery, and the full regression suite.

Document actual behavior for text accuracy, spatial selection, images, vectors/native text on mixed pages, color, fonts used for the invisible layer, links/forms/annotations/outlines/metadata, rotation, deskew, blank pages, and digital signatures. Do not claim untested preservation.

## Documentation and Stop Condition

Maintain `OCR-PDF-001-IMPLEMENTATION.md` beside this specification. If the selected OCR stack is unavailable, it must remain a blocker record—not a false completion record—and `/pdf/ocr` must remain disabled until the trusted dependencies and English language data are explicitly approved and installed.
