# UI-TOOL-ROLLOUT-013 — Word to PDF Workbench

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

Move `/pdf/from-word` onto the reference workbench. DOCX has no browser preview, so the canvas emphasises package inspection and security results.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/from-word.tsx`
- Routes: `POST /pdf/from-word/inspect`, `POST /pdf/from-word/process`.
- Flow: upload DOCX → inspect package (characters, media, tables, images, headers/footers) → process with LibreOffice.
- Handoff uses `claimFileHandoff` directly rather than `FileWorkflowHandoff`.

---

# 3. Target UI

## Header

- Title: `Word to PDF`.
- CTA: `Convert to PDF`.

## Toolbar

- `Replace DOCX`.
- Stat: `{size}` (page count is unknown before rendering).

## Canvas

- Empty: white `FileDropZone` with the DOCX accept string.
- Selected: `ToolSingleFileStage` with a DOCX file icon fallback (no PDF preview), filename, size.
- Inspected:
  - Package summary: characters, embedded images, tables/images/headers flags.
  - `ToolInlineNotice` (emerald): package passed security inspection; page count measured after rendering.
  - `ToolSummaryLine`: `DOCX → PDF`.

## Result

Keep pages + duration metrics and `Download converted.pdf`.

## Progress

`ToolProgressDialog`: Upload → Inspecting package → Converting with LibreOffice → Ready (4-step variant if the dialog supports it; otherwise Upload → Convert → Ready with the inspection summary in the body).

---

# 4. Preserve

- `wordToPdfInspection` / `wordToPdfResult` flash keys.
- `.docx` extension validation, size limit, handoff claim.
- Security inspection messaging.
- Analytics.

---

# 5. Supporting content

DOCX security screening, layout fidelity, font substitution, common uses, FAQs (macros, embedded objects, page counts, deletion).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for from-word.
- Source assertions: DOCX accept, package summary, `ToolProgressDialog`, no legacy shell.
- Keep existing from-word feature tests untouched.

---

# 8. Acceptance criteria

- Handoff still lands the DOCX on the page.
- No PDF preview is attempted for DOCX.
- Payloads, validation and result metrics unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
