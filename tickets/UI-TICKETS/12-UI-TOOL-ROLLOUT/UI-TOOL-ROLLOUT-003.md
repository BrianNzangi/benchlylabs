# UI-TOOL-ROLLOUT-003 — Split PDF Workbench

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

Move `/pdf/split` onto the reference workbench, keeping the three split modes and multi-file result behaviour.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/split.tsx`
- Routes: `POST /pdf/split/inspect`, `POST /pdf/split/process`.
- Flow: upload → inspect → Extract pages / Split by ranges / Every page → process → one or many output PDFs.

---

# 3. Target UI

## Header

- Title: `Split PDF`.
- CTA: mode-aware label (`Extract pages`, `Split every page`, or `Split PDF`); disabled when the mode has no valid selection.

## Toolbar

- `Replace file`.
- `Split mode` popover with the three modes and a check on the active one (kept in sync with the settings cards).
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - `ToolSettingsSection` "How should this PDF be split?" with three option cards.
  - Extract mode: page input plus live selected-page count.
  - Ranges mode: rows of from/to inputs with add/remove, bounded by `limits.maxOutputs`.
  - Every-page mode: branded summary, red warning when the page count exceeds the output limit.
  - `ToolSummaryLine`: `N output file(s) will be created`.

## Result

- Keep `FileMultiResult` with per-file page counts and `Download all`.
- Keep `FileWorkflowActions` "Split another PDF".

## Progress

`ToolProgressDialog` with Upload → Splitting → Ready; show the number of outputs in the ready summary.

---

# 4. Preserve

- `splitInspection` / `splitResult` flash keys.
- Mode values (`extract`, `ranges`, `every`) and payload shapes.
- Validation: valid selection required; output cap; keep the existing messages.
- Analytics: `tool_viewed`, `tool_started`, `tool_completed`, `tool_failed`, `download_started`.

---

# 5. Supporting content

How to split, extract vs ranges vs every page, output limits, common uses (chapter splitting, separating scans), FAQs (page order, ZIP vs separate files, encrypted PDFs, deletion).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for split.
- Source assertions: mode popover, range editor, `FileMultiResult`, `ToolProgressDialog`, no legacy shell.
- Keep existing split feature tests untouched.

---

# 8. Acceptance criteria

- All three modes produce identical requests and results.
- Range add/remove and output limits behave exactly as today.
- Multi-result download works from the new layout.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
