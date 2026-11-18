# UI-TOOL-ROLLOUT-015 — Watermark PDF Workbench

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

Move `/pdf/watermark` onto the reference workbench, keeping the live approximate preview and every position/rotation/opacity control.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/watermark.tsx`
- Routes: `POST /pdf/watermark/inspect`, `POST /pdf/watermark/process`.
- Flow: upload → inspect → text, scope, position, rotation, size, opacity → process.

---

# 3. Target UI

## Header

- Title: `Watermark PDF`.
- CTA: `Add Watermark`, disabled with empty text or no pages.

## Toolbar

- `Replace file`.
- Optional quick position popover (Center + corners) synced with the settings grid.
- Stat: `{pages} pages · {watermarked} watermarked`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Two-column layout on `lg`: settings left, preview right.
  - Settings: watermark text with character counter; scope + range input; seven position cards; rotation, size and opacity selects.
  - Preview: the existing approximate watermark preview, restyled on white and kept live.
  - `ToolSummaryLine`: `N page(s) will receive the watermark`.
  - Keep the printable-ASCII and max-length validation messages.

## Result

Keep pages / watermarked / opacity metrics and `Download PDF`.

## Progress

`ToolProgressDialog`: Upload → Adding watermark → Ready.

---

# 4. Preserve

- `watermarkInspection` / `watermarkResult` flash keys.
- `text`, `scope`, `selection`, `position`, `rotation`, `font_size`, `opacity` values.
- ASCII validation, trimming, max text length.
- Analytics.

---

# 5. Supporting content

How watermarking works, native text vs rasterized watermark, position/rotation guidance, opacity choices, common uses, FAQs (confidential drafts, readability, multiple watermarks, deletion).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for watermark.
- Source assertions: live preview, position grid, `ToolProgressDialog`, no legacy shell.
- Keep existing watermark feature tests untouched.

---

# 8. Acceptance criteria

- Preview updates with every control.
- Validation and payloads unchanged.
- Result metrics unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
