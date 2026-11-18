# UI-TOOL-ROLLOUT-004 — Rotate PDF Workbench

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

Move `/pdf/rotate` onto the reference workbench with quick rotation controls in the toolbar and a live preview of the result.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/rotate.tsx`
- Routes: `POST /pdf/rotate/inspect`, `POST /pdf/rotate/process`.
- Flow: upload → inspect → scope (all/selected) + rotation (90° left / 90° right / 180°) → process.

---

# 3. Target UI

## Header

- Title: `Rotate PDF`.
- CTA: `Rotate PDF`, disabled while unconfigured or processing.

## Toolbar

- `Replace file`.
- Quick rotation buttons: `90° left`, `90° right`, `180°` using `RotateCcw` / `RotateCw`, active state on the current choice.
- `All pages | Selected` segmented control.
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page preview that rotates visually with the chosen rotation (CSS transform on the preview image only).
  - Scope selection; when `Selected`, the page-range input with the same placeholder and helper copy.
  - Rotation option cards mirroring the toolbar state.
  - `ToolSummaryLine`: `N page(s) will be rotated N°`.

## Result

Keep the existing metrics (pages, rotated count, rotation label) and `Download rotated PDF`.

## Progress

`ToolProgressDialog`: Upload → Rotating → Ready.

---

# 4. Preserve

- `rotateInspection` / `rotateResult` flash keys.
- `scope` and `rotation` payload values exactly.
- `parsePageRange` behaviour and the “enter at least one valid page” validation.
- Analytics.

---

# 5. Supporting content

How to rotate, all vs selected pages, when to choose 180°, common uses (scans, landscape tables), FAQs (quality preservation, multiple rotations, mixed page sizes, deletion).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for rotate.
- Source assertions: quick-rotate controls, segmented scope, preview rotation, `ToolProgressDialog`, no legacy shell.
- Keep existing rotate feature tests untouched.

---

# 8. Acceptance criteria

- Quick controls and settings stay in sync.
- Submitted scope/rotation match the old values.
- Preview reflects the chosen rotation without altering the source file.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
