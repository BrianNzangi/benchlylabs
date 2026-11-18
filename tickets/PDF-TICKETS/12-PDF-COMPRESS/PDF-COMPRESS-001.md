# PDF-COMPRESS-001 - Compress PDF

## Objective

Implement the final tool in the initial Benchly Labs PDF suite at `/pdf/compress`.

The user flow is:

```text
Upload one PDF
-> inspect
-> choose Balanced, Strong, or Maximum
-> compress
-> validate the candidate
-> compare source and result sizes
-> download compressed.pdf when meaningfully smaller
```

The tool must provide meaningful compression for image-heavy, scanned, photo-heavy, and office-generated PDFs where technically possible. qpdf structural rewriting alone must not be marketed as full PDF compression.

## Baseline

- Windows and Laravel Herd PHP 8.4.25.
- Laravel 13, Inertia React, React 19, TypeScript, Tailwind CSS 4, Pest, and PNPM.
- qpdf 12.4.2 and Poppler 26.07.0.
- Canonical suite baseline: 122 tests and 611 assertions.

## Architecture Gate

Before implementing the operational pipeline:

1. Inventory installed PDF tooling.
2. Evaluate qpdf, Ghostscript, MuPDF, and any narrowly justified alternative.
3. Record technical capability, version, deployment, security, and licensing implications.
4. Select an engine capable of real image downsampling/recompression without flattening the whole document.
5. Do not silently install a system dependency.

If the selected engine is unavailable, create the decision record and stop. Do not substitute qpdf-only optimization or claim completion.

## Required Architecture

- Reuse the existing PDF inspection, private `ToolOperation`, capability, secure download, expiration, and cleanup architecture.
- Accept exactly one content-validated, unencrypted PDF within the shared upload and page-count limits.
- Upload the source once and never modify it in place.
- Require an operation-bound processing capability; an operation UUID alone is insufficient.
- Introduce a focused `PdfCompressor` boundary whose implementation owns binary discovery/versioning, controlled preset mapping, structured process arguments, timeout, and engine failure classification.
- Keep HTTP, operation lifecycle, authorization, final candidate acceptance, analytics, and UI outside the engine implementation.
- Validate every candidate with the shared qpdf-backed PDF inspector.
- Require a non-empty, structurally valid, unencrypted output with the original page count and controlled output path.

## Compression Levels

Expose only these product presets:

- `balanced` (default): strong visual quality for everyday documents; target approximately 150 DPI.
- `strong`: greater reduction with acceptable image-quality tradeoff; target approximately 120 DPI.
- `maximum`: smallest practical usable output; target approximately 96 DPI.

The server owns exact DPI, JPEG quality, image-type, color, grayscale, monochrome, and downsampling policies. The browser must not submit raw engine flags, output paths, arbitrary DPI, JPEG quality, or downsampling values.

## Candidate Decision

Calculate source bytes, candidate bytes, bytes saved, and percentage saved on the server.

- Never return an equal-size or larger candidate as successful compression.
- Apply a centrally configured minimum useful savings threshold.
- Delete rejected and partial candidates.
- Issue no download capability for a rejected candidate.
- Return a truthful no-useful-reduction state.
- Balanced may offer a user-initiated retry at Strong.
- Strong may offer a user-initiated retry at Maximum.
- Maximum terminates with an already-optimized state.
- Retry must reuse the inspected source without re-uploading while remaining bounded and capability-protected.

Successful metadata includes the secure download URL, `compressed.pdf`, original/compressed sizes, bytes and percentage saved, page count, compression level, compressor name, and duration.

## Security and Resource Policy

- Treat every PDF as hostile input.
- Use Symfony Process argument arrays with no shell interpolation.
- Use only private controlled source/output paths and server-generated arguments.
- Configure the engine and binary path centrally; commit no local absolute paths.
- Add a dedicated timeout, rate limit, maximum page count, maximum candidate size, and engine-relevant resource ceilings.
- Do not expose engine stderr to users or log document content, filenames, capabilities, physical paths, or command strings.
- Do not add authentication, database persistence, Redis, queues, R2, LibreOffice, browser rasterization, or ImageMagick page-flattening.

## Preservation Requirements

Normal compression must not intentionally rasterize the complete document. Verify and document actual behavior for:

- page count and page dimensions;
- selectable text, images, vectors, color, and fonts;
- links, forms, annotations, outlines/bookmarks, and metadata;
- orientation, clipping, missing content, corruption, and legibility.

Do not claim preservation that was not tested.

## Frontend

Build an accessible responsive Inertia React experience supporting upload, inspection, source metadata, the three labelled levels, indeterminate processing, successful size comparison, no-reduction state, stronger-level retry, secure download, and reset. Keep ads outside the controls and result/download flow. Use only content-free analytics properties.

## Verification

Required verification includes:

- invalid, encrypted, and oversized input rejection;
- strict product-level option validation and server mapping;
- compressible image-heavy, text-heavy, and already-optimized fixtures;
- Balanced, Strong, and Maximum real engine runs;
- larger, equal, and below-threshold candidate rejection;
- capability protection, retry limits, atomic cleanup, private download headers, and rate limiting;
- qpdf structural validation, exact page counts, page dimensions, text extraction/selection behavior, and representative advanced-feature assessment;
- Poppler rendering and visual comparison of source and compressed pages;
- focused and full Pest suites, Pint, TypeScript, production build, cleanup, routes, ToolRegistry, and truthful browser QA status.

## Documentation

Maintain `PDF-COMPRESS-001-IMPLEMENTATION.md` beside this specification. It must record the engine decision, exact policies, resource/savings policies, preservation findings, real fixture metrics, dependencies, verification results, limitations, and deviations.

## Stop Condition

If meaningful compression requires an unavailable system engine, document the evaluation, selected dependency, exact version/range, licensing and security considerations, binary configuration, and production installation requirements, then stop before implementing or claiming completion. Resume only after the dependency and licensing choice are supplied or approved.
