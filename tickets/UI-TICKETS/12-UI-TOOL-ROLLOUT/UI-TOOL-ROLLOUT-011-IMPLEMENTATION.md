# UI-TOOL-ROLLOUT-011 Implementation Record

## Outcome

`/pdf/from-jpg` now uses `ToolWorkbench` with an image card grid, object-URL previews, drag/move ordering, sorting, page size and orientation settings.

## Delivered

- Header CTA `Create PDF`.
- Toolbar: split `Add images` button with `From your device` and `Remove all images`, `Sort` popover, `{images} images · {size}` stat.
- Local stage: white JPG drop zone, wrapping card grid with order badges, remove, real image previews, filename/size/dimensions, move controls, HTML5 drag reorder and an `Add more images` tile.
- Inspected stage: server image order in the same grid, `Fit to image / A4 / Letter`, conditional orientation, `{n} images → {n} pages`.
- `FileResult` with `images-to-pdf.pdf` and deliberate Start Again.
- `ToolProgressDialog` for uploading/inspecting and creating.

## Important files

- `resources/js/pages/tools/pdf/from-jpg.tsx`
- `resources/js/components/tools/pdf/jpg-image-grid.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Decisions

- Object URLs are stored per `File`, reused across reorders and revoked when an image is removed or the page unmounts.
- Sorting maps `File.size` into the shared name/size comparator.
- Server inspection images reuse a local preview when the name and size match.

## Preserved

- `jpgToPdfInspection` / `jpgToPdfResult` flash keys.
- Server `order` array of image ids.
- JPEG-only validation, per-file size, max images and aggregate size.
- `FileWorkflowHandoff` with `acceptedFormats: ['jpg']` and `acceptedTargets: ['pdf']`.
- Analytics and payloads.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- Server-returned images without a matching local `File` show the placeholder card, because the browser no longer holds the uploaded bytes.
- No backend changes.
