# UI-TOOL-ROLLOUT-010 — PDF to JPG Workbench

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

Move `/pdf/to-jpg` onto the reference workbench with page selection and quality controls in the new toolbar/settings pattern.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/to-jpg.tsx`
- Routes: `POST /pdf/to-jpg/inspect`, `POST /pdf/to-jpg/process`.
- Flow: upload → inspect → all/selected pages + quality → process → JPG or ZIP.

---

# 3. Target UI

## Header

- Title: `Convert PDF to JPG`.
- CTA: `Convert to JPG`, disabled when the page selection is empty or over the render limit.

## Toolbar

- `Replace file`.
- `All pages | Selected` segmented control (All disabled when the document exceeds `maxRenderPages`).
- `Quality` popover: Standard / High.
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page-1 preview.
  - Page selection (segmented + range input) and quality option cards, kept in sync with the toolbar.
  - `ToolSummaryLine`: `N image(s) will be created`, red when over the limit.
  - Existing over-limit warnings for large documents.

## Result

Keep the JPG vs ZIP download label, image count and total size.

## Progress

`ToolProgressDialog`: Upload → Rendering pages → Ready.

---

# 4. Preserve

- `pdfToJpgInspection` / `pdfToJpgResult` flash keys.
- `page_mode`, `selected_pages`, `quality` payload values.
- `parsePageRange`, `maxRenderPages` and the “select specific pages” guidance.
- Analytics including output type.

---

# 5. Supporting content

How PDF-to-JPG works, all vs selected pages, quality trade-offs, JPG vs ZIP output, common uses, FAQs (resolution, transparency, page limits, deletion).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for to-jpg.
- Source assertions: segmented scope, quality popover, live count, `ToolProgressDialog`, no legacy shell.
- Keep existing to-jpg feature tests untouched.

---

# 8. Acceptance criteria

- Toolbar and settings never disagree.
- Over-limit states still block submission with the current messaging.
- Result download type unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
