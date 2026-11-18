# JPG-TO-PDF-001 - Convert JPG Images to PDF

## Objective

Implement the operational Benchly Labs JPG to PDF tool at `/pdf/from-jpg`.

Users upload one or more real JPG/JPEG images, arrange them, choose Fit to image, A4, or Letter sizing, optionally choose Auto, Portrait, or Landscape for fixed-size pages, then create and securely download `images-to-pdf.pdf`.

## Required Flow

1. Validate JPEG content, dimensions, EXIF orientation, count, individual size, aggregate size, and aggregate pixels.
2. Store each image under a controlled private operation filename and return controlled item IDs with safe display metadata.
3. Require the operation-bound processing capability and validate that the submitted order contains every operation item exactly once.
4. Preserve the complete image without cropping or stretching.
5. Handle EXIF orientation without unnecessary JPEG recompression.
6. Support Fit to image, A4, and Letter. Orientation applies only to A4/Letter and defaults to Auto per page.
7. Create one PDF page per ordered image, validate the PDF with the existing qpdf-backed inspector, verify page count, enforce output limits, and issue the existing secure download capability.
8. Reuse private `ToolOperation` storage, rate limiting, `ToolDownload`, and `tools:cleanup`.

## Security and Resource Requirements

- Only actual `image/jpeg` content with `.jpg` or `.jpeg` filenames is accepted.
- Reject fake, corrupt, empty, oversized, over-dimension, over-pixel, over-count, and aggregate-limit inputs.
- Physical paths and client paths are never accepted from the processing request.
- Bound maximum image count, width, height, pixels per image, aggregate pixels, aggregate upload bytes, and output bytes through configuration.
- Do not add authentication, database persistence, queues, Redis, R2, OCR, ImageMagick, Ghostscript, or LibreOffice.
- Do not implement Compress PDF.

## Verification

- Cover upload validation, controlled item IDs, ordering and invalid-order cases, sizing/orientation policies, EXIF orientation, output validation, atomic failure, secure download headers, and resource boundaries.
- Perform real one/multiple/reordered/EXIF conversions.
- Round-trip generated PDFs through the existing Poppler renderer and visually inspect representative Fit, A4, Letter, and EXIF outputs.
- Run the full Pest suite under Herd PHP 8.4.25, Pint, TypeScript, production build, cleanup, and route inspection.
- Record browser QA as pending if no browser automation surface is available.

## Completion Record

Document the actual implementation in `JPG-TO-PDF-001-IMPLEMENTATION.md`, including the engine and license decision, JPEG recompression and metadata behavior, resource/page policies, verification results, dependencies, important files, limitations, and deviations.
