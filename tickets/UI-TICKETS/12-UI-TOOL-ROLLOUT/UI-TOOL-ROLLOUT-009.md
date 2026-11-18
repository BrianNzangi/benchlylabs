# UI-TOOL-ROLLOUT-009 — OCR PDF Workbench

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

Move `/pdf/ocr` onto the reference workbench, surfacing OCR readiness in the toolbar and canvas.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/ocr.tsx`
- Routes: `POST /pdf/ocr/inspect`, `POST /pdf/ocr/process`.
- Flow: upload → inspect (text status, pages needing OCR, languages) → language → process.

---

# 3. Target UI

## Header

- Title: `OCR PDF`.
- CTA: `Run OCR`.

## Toolbar

- `Replace file`.
- `Language` popover when more than one language is available (active check).
- Stat: `{pages} pages · {needing} needing OCR`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page-1 preview.
  - `ToolInlineNotice` with the existing status copy for `image_only`, `mixed`, `searchable`.
  - Language selector kept in sync with the toolbar popover.
  - `ToolSummaryLine`: `{needing} page(s) will receive a text layer`.

## Result

Keep pages / recognized characters / language metrics and `Download searchable PDF`.

## Progress

`ToolProgressDialog`: Upload → Running OCR → Ready.

---

# 4. Preserve

- `ocrPdfInspection` / `ocrPdfResult` flash keys.
- `language` default from the inspection languages.
- Status copy strings.
- Analytics.

---

# 5. Supporting content

What OCR does, searchable vs selectable text, when OCR is needed, language accuracy, common uses (scans, archives), FAQs (existing text, quality of original scan, page limits, deletion).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for ocr.
- Source assertions: status notice, language popover + select sync, `ToolProgressDialog`, no legacy shell.
- Keep existing OCR feature tests untouched.

---

# 8. Acceptance criteria

- Language selection is consistent between toolbar and settings.
- Status copy and page counts match the inspection payload.
- Processing and result behaviour unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
