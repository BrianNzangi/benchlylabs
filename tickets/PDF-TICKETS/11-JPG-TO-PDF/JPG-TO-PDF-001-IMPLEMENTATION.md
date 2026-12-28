# JPG-TO-PDF-001 - Implementation Record

## Status

Implemented and verified on 2026-10-05. The operational page is `http://benchlylabs.test/pdf/from-jpg`.

## Delivered Architecture

The implementation uses the existing private, expiring `ToolOperation` workflow:

1. `POST /pdf/from-jpg/inspect` validates one or more JPEG uploads, inspects their actual file content and EXIF orientation, stores them under controlled operation-owned names, and returns safe display metadata plus a random processing capability.
2. The React page allows adding, removing, and reordering images and choosing Fit, A4, or Letter output. A4 and Letter support Auto, Portrait, or Landscape orientation.
3. `POST /pdf/from-jpg/process` validates the operation-bound image IDs and options, consumes the capability, re-inspects every stored image, and invokes the PDF creator.
4. `NativeJpegPdfCreator` writes a PDF 1.7 document directly. Each source JPEG is streamed unchanged into a `/DCTDecode` image object, one image per page, while PDF placement matrices apply EXIF orientation and proportional contain scaling.
5. The generated document is inspected with the existing qpdf-backed processor for validity, encryption state, and exact page count before a download capability is issued.
6. The existing secure download route serves `images-to-pdf.pdf` with private, no-store and nosniff headers. Existing operation TTL cleanup applies without a new persistence subsystem.

## Creator Decision

- Chosen creator: a focused native PHP PDF writer owned by this project.
- Why selected: JPEG data can be embedded directly without decoding or recompression, keeping memory use bounded and preserving the source image quality. It avoids a new Composer package and avoids routing untrusted images through a shell command.
- Alternatives considered: ImageMagick and Ghostscript were unnecessary heavyweight external processors; Poppler is a PDF reader/rasterizer rather than a PDF creator; qpdf validates and manipulates PDFs but does not provide this image-layout workflow.
- License: no third-party creator library or source was incorporated. The implementation is project code running on PHP. Existing qpdf 12.4.2 is used only through the project's shared validation boundary; Poppler 26.07.0 is used only by the real round-trip verification test.

## Image and Page Policy

- Accepted type: content-verified JPEG only; extensions alone are not trusted.
- Maximum images: 50.
- Maximum source dimensions: 10,000 pixels per axis.
- Maximum source pixels: 40,000,000 per image and 200,000,000 per operation.
- Maximum generated PDF: 100 MB.
- Fit pages: source pixel dimensions mapped at 96 DPI and capped at 14,400 PDF points per axis.
- A4: 595.276 x 841.89 points.
- Letter: 612 x 792 points.
- Fixed pages: 18-point minimum margins with proportional contain scaling and centering.
- Creation throttle: 10 requests per minute per IP through `pdf-create`.

EXIF orientations 1 through 8 are represented by PDF transformation matrices. Dimensions used for page choice and scaling reflect the intended orientation. The JPEG stream is intentionally preserved byte-for-byte, so embedded JPEG metadata, including EXIF/GPS metadata when present, is not stripped. The UI discloses local processing/expiry behavior but does not claim metadata removal.

## Security and Failure Handling

- Request validation enforces file count, per-file size, aggregate upload size, options, controlled image IDs, exact membership, and uniqueness.
- Inspection checks JPEG SOI/EOI markers, fileinfo MIME, decodable dimensions, channel count, configured dimension/pixel limits, and EXIF orientation.
- Client filenames are display metadata only; storage paths are generated as `image-NNN.jpg` within the private operation.
- Processing capabilities are random, stored only as hashes, bound to the operation, and consumed before creation.
- Output is written only to the operation's controlled PDF path and is bounded by configured size.
- qpdf-backed inspection rejects invalid, encrypted, or wrong-page-count output.
- A creation, validation, or size failure deletes the operation atomically and never exposes a download capability.
- Logs contain operation IDs, counts, safe option values, output size, and failure class; they exclude filenames, image data, EXIF content, capability values, and physical paths.

## Frontend

The Inertia React page provides multi-file picker and drag/drop input, add-more behavior, client-side type/size/count checks, thumbnails with safe object-URL cleanup, remove controls, drag reordering, keyboard-operable move buttons, upload/inspection progress, server-owned item ordering, page size/orientation controls, processing and result states, secure download, and reset/convert-another behavior. It is responsive and uses labelled controls, status/error semantics, visible focus states, and ads outside the tool controls.

Analytics contain only the tool name, image count, page size, and orientation. They do not include filenames, image content, metadata, or storage paths.

## Routes

- `GET /pdf/from-jpg` through the existing named `pdf.tool` route.
- `POST /pdf/from-jpg/inspect` as `pdf.from-jpg.inspect`, throttled by `tools`.
- `POST /pdf/from-jpg/process` as `pdf.from-jpg.process`, throttled by `pdf-create`.
- Downloads use the existing capability-protected `tools.download.output` route.

## Verification

Environment:

- PHP: Herd PHP 8.4.25 with EXIF, fileinfo, GD, and ZIP extensions.
- Laravel: 13.34.0; Inertia Laravel 3.5.1; React adapter 3.8.0; Tailwind CSS 4.3.3; Pest 4.7.8.
- qpdf: 12.4.2, executed by shared output validation.
- Poppler: `pdftoppm` 26.07.0, executed by real round-trip verification.

Automated and visual results:

- Focused backend/registry/public-page suite after the EXIF correction: 27 tests passed, 231 assertions.
- Full Pest suite: 122 tests passed, 611 assertions.
- Pint: completed successfully with `vendor/bin/pint --format agent` and formatted four PHP files. `--dirty` was unavailable because this workspace is not a Git worktree.
- TypeScript: `pnpm exec tsc --noEmit` passed with no output.
- Production build: `pnpm run build` passed; 2,473 modules transformed.
- Real qpdf/Poppler integration verified a three-image reordered PDF, byte-preserved embedded JPEG streams, Fit pages, A4 Auto portrait/landscape pages, a forced Letter portrait page, valid unencrypted output, and exact page counts.
- Direct rendered-image inspection passed for the three reordered colored pages, A4 portrait and landscape layouts, forced Letter portrait layout, and EXIF-orientation-6 output. Images were upright, proportionally scaled, centered, correctly ordered, and not cropped or stretched.
- Registered inspect/process routes were inspected after implementation.

Browser verification:

- No controllable browser session was available for live picker, drag/drop, keyboard, responsive-layout, download, or console QA. No browser QA is claimed as passed. Inertia HTTP rendering, TypeScript, production build, and visual inspection of the generated PDF pages passed.

## Tests Added or Updated

Coverage includes page props, one and multiple uploads, content-based JPEG rejection, truncated input, renamed PNG input, dimension and aggregate-pixel bounds, operation storage/capability hashing, exact ordered processing, duplicate/missing/unknown/foreign IDs, option injection, capability authorization, separate throttling, private download headers, page geometry, EXIF orientation, byte-preserved JPEG embedding, real qpdf inspection, real Poppler rendering, ToolRegistry exposure, and public-page behavior.

## Dependencies and Production Requirements

- Composer packages: none added.
- NPM packages: none added.
- PDF creation system dependency: none beyond PHP and the required EXIF/fileinfo runtime extensions.
- Existing production requirement: qpdf must remain installed/configured because generated output uses the application's shared qpdf-backed PDF validator.
- Poppler is test/verification tooling for this ticket and is not invoked by the production JPG-to-PDF request path.
- Configure the `JPG_TO_PDF_*` limits before caching Laravel configuration. Private tools storage and the existing scheduled `tools:cleanup` command must remain operational.

## Important Files Created

- `app/Contracts/Pdf/ImagePdfCreator.php`
- `app/Services/Pdf/JpegInspection.php`
- `app/Services/Pdf/JpegInspector.php`
- `app/Services/Pdf/NativeJpegPdfCreator.php`
- `app/Actions/Tools/Pdf/InspectJpgToPdf.php`
- `app/Actions/Tools/Pdf/JpgToPdfInspectionResult.php`
- `app/Actions/Tools/Pdf/ConvertJpgToPdf.php`
- `app/Actions/Tools/Pdf/ConvertJpgToPdfResult.php`
- `app/Http/Controllers/Tools/Pdf/JpgToPdfInspectionController.php`
- `app/Http/Controllers/Tools/Pdf/JpgToPdfController.php`
- `app/Http/Requests/Tools/Pdf/InspectJpgToPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessJpgToPdfRequest.php`
- `resources/js/components/tools/pdf/jpg-dropzone.tsx`
- `resources/js/components/tools/pdf/selected-jpg-list.tsx`
- `resources/js/pages/tools/pdf/from-jpg.tsx`
- `tests/Feature/JpgToPdfTest.php`
- `tests/Feature/RealJpgToPdfTest.php`
- `tests/Unit/NativeJpegPdfCreatorTest.php`
- `tests/Fixtures/jpg-to-pdf-*.jpg`

## Important Files Modified

- `app/Services/Tools/ToolOperation.php`
- `app/Services/Tools/ToolOperationManager.php`
- `app/Http/Controllers/PublicPageController.php`
- `app/Http/Middleware/HandleInertiaRequests.php`
- `app/Providers/AppServiceProvider.php`
- `app/Support/Tools/ToolRegistry.php`
- `config/pdf.php`, `config/tools.php`, `.env.example`, and `routes/web.php`
- `resources/js/types/index.ts`
- registry and public-page regression tests

## Deviations and Limitations

- The creator embeds original JPEG streams instead of rasterizing them. This is lossless with respect to the JPEG data and more memory-efficient, but metadata is retained rather than stripped.
- Fit uses a fixed 96-DPI pixel-to-point mapping because JPEG files do not provide a consistently reliable physical page size. A4 and Letter are the appropriate choices for print-standard paper.
- Only JPEG input is accepted. HEIC, PNG, WebP, and animated formats are intentionally outside this ticket.
- Browser QA remains pending because the automation environment did not expose a usable browser session.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
