# PDF-ROTATE-001 — Implementation

## Status

Implemented on 2026-10-05.

## Delivered

- Added a dedicated `/pdf/rotate` Inertia page with single-file drag/drop and picker upload.
- Added real upload/inspection progress, source filename/page-count/size state, all-pages vs selected-pages scope, 90° left, 90° right, and 180° controls.
- Reused the Split PDF inspection and capability workflow; the source is uploaded once and never re-uploaded for processing.
- Added `POST /pdf/rotate/inspect` and `POST /pdf/rotate/process`, both protected by the existing `tools` rate limiter.
- Added safe encrypted-PDF messaging specific to Rotate PDF.
- Reused `PdfPageSelection` for server-authoritative selected-page parsing, bounds checking, forward-range validation, and deduplication.
- Added `QpdfProcessor::rotatePages()` with a closed semantic rotation map: `clockwise` → `+90`, `counterclockwise` → `-90`, and `half-turn` → `+180`.
- Rotation arguments are structured process arguments; raw client angles and raw page strings never reach qpdf.
- Added output validation, unchanged page-count integrity checks, failure cleanup, safe operation logging, hashed capability authorization, and the existing secure `rotated.pdf` download.
- Preserved the existing ad placements and privacy/TTL messaging.

## Routes

```text
GET  /pdf/rotate
POST /pdf/rotate/inspect
POST /pdf/rotate/process
GET  /tools/download/{operation}/{token}
```

## Important files

- `app/Actions/Tools/Pdf/RotatePdf.php`
- `app/Actions/Tools/Pdf/RotatePdfResult.php`
- `app/Http/Requests/Tools/Pdf/InspectRotatePdfRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessRotatePdfRequest.php`
- `app/Http/Controllers/Tools/Pdf/RotatePdfInspectionController.php`
- `app/Http/Controllers/Tools/Pdf/RotatePdfController.php`
- `resources/js/pages/tools/pdf/rotate.tsx`
- `app/Services/Pdf/QpdfProcessor.php`
- `app/Services/Pdf/PdfPageSelection.php`

## Security and lifecycle

The operation UUID alone cannot authorize Stage 2. The processing capability is random, stored only as a hash, expiration-bound, excluded from logs/analytics, and consumed when processing begins. Invalid page selections are rejected before consuming the capability so a user can correct the form. Outputs remain in controlled private operation paths and are deleted on failure or cleanup expiry.

## Verification

- qpdf 12.4.2 verified locally.
- Real disposable four-page PDF verification:
  - clockwise: four pages, each with `/Rotate 90`.
  - selected counterclockwise pages 2 and 4: four pages, two `/Rotate 270` entries.
  - selected half-turn pages 1 and 3: four pages, two `/Rotate 180` entries.
- Focused Rotate coverage was added for routes, inspection, capability authorization, page normalization, output integrity, and qpdf argument mapping.
- Full Pest suite: 71 tests, 295 assertions passed.
- TypeScript `--noEmit` passed.
- Vite production build passed.
- Laravel Pint passed.

## Scope limitations

No thumbnails, PDF.js, graphical page selection, page editing, arbitrary angles, authentication, database persistence, queues, Redis, R2, or new PDF engine were introduced. Automated browser-control surfaces were unavailable, so final interactive desktop/mobile visual verification remains a manual check at `/pdf/rotate`.

## Merge-style workspace and top toolbar refactor (2026-12-27)

- Replaced the single centered preview card with a Merge-style page workspace (`RotatePagesView`): lazy-rendered PDF.js page thumbnails with page numbers, selection checkboxes, selected rings, and live per-page degree badges.
- Added the floating `RotateToolbar` topbar matching the Merge toolbar: scope pill (`All N pages` / `N selected`), Rotate left 90°, Rotate right 90°, Rotate 180°, Select all, Deselect all, Undo, Redo, Zoom out, Zoom in.
- Toolbar rotation applies to selected pages, or all pages when nothing is selected. Rotation changes update previews immediately via PDF.js rotated viewports; Undo/Redo snapshots per-page degree maps.
- Added sidebar `Output file name` (`.pdf`, default `rotated`) with custom filename support; removed old sidebar page-scope/rotation option cards and file summary.
- Backend `ProcessRotatePdfRequest` / `RotatePdfController` / `RotatePdf` now accept a per-page `rotations` map and optional `output_name`. Rotations are normalized, grouped by direction, and applied through sequential validated qpdf passes; legacy `scope`/`rotation`/`selection` payloads remain supported.
- Updated persistence, fresh-capability re-inspection for Keep editing/cancel, reset input clearing, upload/processing busy states, analytics, and workspace header summary (`N pages · M rotated`).
- Updated docs/tests and verified in headless Chrome: file upload → page card grid + topbar, page selection, rotate right, degree badge/landscape preview, undo/redo, custom output name `turned report`, and result `turned-report.pdf` (`1 of 2 pages rotated · 90° right`).

Verification on 2026-12-27:

- `pnpm run build` and `pnpm exec tsc --noEmit` passed.
- Laravel Pint passed.
- Focused Pest run passed: 48 tests, 1,474 assertions, including per-page rotation map/qpdf grouping and custom output name.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
