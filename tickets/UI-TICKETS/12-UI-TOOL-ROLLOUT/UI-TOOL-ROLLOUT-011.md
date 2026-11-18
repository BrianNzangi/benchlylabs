# UI-TOOL-ROLLOUT-011 — JPG to PDF Workbench

## Status

```text
COMPLETE
```

Prerequisites:

```text
UI-TOOL-ROLLOUT-000
UI-TOOL-ROLLOUT-001
```

---

# 1. Objective

Move `/pdf/from-jpg` onto the reference workbench. This is the multi-file image equivalent of Merge PDF and should feel closest to it.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/from-jpg.tsx`
- Routes: `POST /pdf/from-jpg/inspect`, `POST /pdf/from-jpg/process`.
- Flow: add JPGs → local order + Continue (inspect) → server image order + page size/orientation → process.
- Components: `JpgDropzone`, `SelectedJpgList`, `FileDropZone`, `FileToolWorkspace`, `ToolPageShell`.

---

# 3. Target UI

## Header

- Title: `JPG to PDF` (registry name; keep the route `/pdf/from-jpg`).
- CTA: `Create PDF`, disabled when there are no images.

## Toolbar

- `Add images` split button:
  - main action opens the picker,
  - chevron menu: `From your device`, `Remove all images`.
- `Sort` popover: name A–Z/Z–A, size smallest/largest.
- Stat: `{images} images · {size}`.

## Canvas — local stage

- Empty: white `JpgDropzone`.
- With images: wrapping card grid, each card:
  - order badge + remove,
  - real image preview via `URL.createObjectURL` (revoked on remove/unmount),
  - filename + size + pixel dimensions when available,
  - earlier/later move controls and HTML5 drag reorder,
  - `Add more images` dashed tile.
- Hint: “Press and move your images to set the page order.”
- `Continue` (or the header CTA) triggers the existing inspect request with the current order.

## Canvas — inspected stage

- Server-returned image order, same card grid with drag/move.
- `ToolSettingsSection` “Page size”: Fit to image / A4 / Letter.
- `ToolSettingsSection` “Orientation”: Auto / Portrait / Landscape, only when page size is not `fit`.
- `ToolSummaryLine`: `{n} images → {n} pages`.

## Result

Keep `FileResult`, page count, `Download images-to-pdf.pdf`, and the deliberate Start Again action.

## Progress

`ToolProgressDialog` twice at most: Uploading and inspecting → Ready, then Creating PDF → Ready. Keep the current stage copy.

---

# 4. Preserve

- `jpgToPdfInspection` / `jpgToPdfResult` flash keys.
- `order` array of server image ids.
- JPEG-only validation, per-file size, max images, aggregate size.
- `FileWorkflowHandoff` with `acceptedFormats: ['jpg']` and `acceptedTargets: ['pdf']`.
- Analytics and payloads.

---

# 5. Supporting content

How to combine images, ordering, page size/orientation, quality (JPEG is passed through), common uses (scans, receipts, photo packs), FAQs (PNG support, mixed sizes, EXIF rotation, deletion).

---

# 6. Advertising

`tool-top`; interstitial when configured and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update `FileWorkflowMigrationTest` for from-jpg (already expects `addFiles`, `FileWorkflowHandoff`, `file={null}`).
- Source assertions: split add-images menu, sort, image previews, `ToolProgressDialog`, no legacy shell.
- Keep existing from-jpg feature tests and real-image tests untouched.

---

# 8. Acceptance criteria

- Local order, inspected order and submitted `order` stay consistent.
- Object URLs are revoked; no leaks across add/remove/reset.
- Page size/orientation payloads unchanged.
- Drag and button reorder both work; drop of non-JPEG is rejected client-side.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
