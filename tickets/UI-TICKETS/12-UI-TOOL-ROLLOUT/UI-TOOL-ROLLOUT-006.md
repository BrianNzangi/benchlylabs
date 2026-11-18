# UI-TOOL-ROLLOUT-006 — Extract PDF Pages Workbench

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

Move `/pdf/extract-pages` onto the reference workbench with a live extracted-page summary.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/extract-pages.tsx`
- Routes: `POST /pdf/extract-pages/inspect`, `POST /pdf/extract-pages/process`.
- Flow: upload → inspect → page selection → process.

---

# 3. Target UI

## Header

- Title: `Extract PDF Pages`.
- CTA: `Extract Pages`, enabled only with a valid selection.

## Toolbar

- `Replace file`.
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page-1 preview with the selected count badge.
  - `ToolSettingsSection` "Pages to extract" with the range input (`1,3-5`).
  - `ToolSummaryLine`: `N pages will be extracted into a new PDF`.
  - Existing “enter at least one valid page” validation.

## Result

Keep the extracted PDF metrics and `Download PDF`.

## Progress

`ToolProgressDialog`: Upload → Extracting → Ready.

---

# 4. Preserve

- `extractPagesInspection` / `extractPagesResult` flash keys.
- `parsePageRange` syntax and validation.
- Analytics and download tracking.

---

# 5. Supporting content

How extraction works, keeping the original intact, range syntax, common uses (chapters, single pages, splitting by topic), FAQs (order preservation, quality, encrypted files, TTL).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for extract-pages.
- Source assertions: live count, range input, `ToolProgressDialog`, no legacy shell.
- Keep existing extract-pages feature tests untouched.

---

# 8. Acceptance criteria

- Count and submit payload match the old behaviour.
- Empty selection blocks submission with the current message.
- Result and reset unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
