# UI-TOOL-ROLLOUT-005 — Delete PDF Pages Workbench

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

Move `/pdf/delete-pages` onto the reference workbench with a live deleted/remaining summary.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/delete-pages.tsx`
- Routes: `POST /pdf/delete-pages/inspect`, `POST /pdf/delete-pages/process`.
- Flow: upload → inspect → page selection → process.

---

# 3. Target UI

## Header

- Title: `Delete PDF Pages`.
- CTA: `Delete Pages`, enabled only when at least one page is selected and one remains.

## Toolbar

- `Replace file`.
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page-1 preview with a small overlay badge such as `3 of 12 pages will be removed`.
  - `ToolSettingsSection` "Pages to delete" with the page input, range helper and the existing placeholder `2,4-6`.
  - `ToolSummaryLine`: `N pages will be deleted, leaving M`.
  - Error state when every page would be removed.

## Result

Keep the pages remaining / pages deleted metrics and `Download PDF`.

## Progress

`ToolProgressDialog`: Upload → Removing pages → Ready.

---

# 4. Preserve

- `deletePagesInspection` / `deletePagesResult` flash keys.
- `parsePageRange` handling and both validation messages.
- Analytics and download tracking.

---

# 5. Supporting content

How to delete pages, the new-file guarantee, range syntax, common uses, FAQs (recover a deleted page, original untouched, encrypted PDFs, deletion window).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for delete-pages.
- Source assertions: live summary, page input, `ToolProgressDialog`, no legacy shell.
- Keep existing delete-pages feature tests untouched.

---

# 8. Acceptance criteria

- Live counts match `parsePageRange` exactly.
- “Keep at least one page” still blocks submission.
- Result and reset behaviour unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
