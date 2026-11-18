# UI-TOOL-ROLLOUT-012 — PDF to Word Workbench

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

Move `/pdf/to-word` onto the reference workbench with its document-type and OCR-language guidance.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/to-word.tsx`
- Routes: `POST /pdf/to-word/inspect`, `POST /pdf/to-word/process`.
- Flow: upload PDF → inspect (native / image_only / mixed, OCR required, languages) → optional language → process.

---

# 3. Target UI

## Header

- Title: `PDF to Word`.
- CTA: `Convert to Word`.

## Toolbar

- `Replace file`.
- `Language` popover only when OCR is required and multiple languages exist.
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page-1 preview.
  - `ToolInlineNotice` with the existing `descriptions[documentType]` copy.
  - OCR language selector only when `ocrRequired`.
  - `ToolSummaryLine`: `{pages} page(s) → DOCX`.

## Result

Keep pages / paragraphs / tables metrics and `Download DOCX`.

## Progress

`ToolProgressDialog`: Upload → Rebuilding editable document → Ready.

---

# 4. Preserve

- `pdfToWordInspection` / `pdfToWordResult` flash keys.
- `language` default from the inspection languages.
- Document-type descriptions and OCR-required logic.
- Analytics.

---

# 5. Supporting content

What “editable” means, native vs scanned vs mixed PDFs, OCR limitations, complex layouts, common uses (editing reports, reusing text), FAQs (fonts, tables, images, accuracy).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for to-word.
- Source assertions: document-type notice, conditional language selector, `ToolProgressDialog`, no legacy shell.
- Keep existing to-word feature tests untouched.

---

# 8. Acceptance criteria

- Language selector appears only when required.
- Payload values and validation unchanged.
- Result metrics unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
