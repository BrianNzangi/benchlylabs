# UI-TOOL-WORKBENCH-002 — Reference-Exact Merge Chrome and Page Previews

## Status

```text
COMPLETE
```

---

# 1. Objective

Bring `/pdf/merge` into exact alignment with the approved reference chrome:

```text
Row 1: logo | centered tool title | primary CTA
Row 2: Files | Pages · Add files ▾ · Rotate · Sort | file total
```

and make the Pages view show every page of every selected file.

This supersedes the earlier workbench chrome from UI-TOOL-WORKBENCH-001.

---

# 2. Requirements

- Remove the left and right advertisement rails on `/pdf/merge`.
- Replace the global site header on `/pdf/merge` with a dedicated two-row tool header:
  - logo linking home,
  - centered tool title,
  - primary CTA as a rounded brand pill.
- Toolbar must match the reference:
  - `Files | Pages` segmented control,
  - `+ Add files` split button with a dropdown,
  - `Rotate`,
  - `Sort`,
  - right-aligned `N files · SIZE` stat.
- `Pages` must render every page of the selected files.
- `Rotate` must be visible but disabled; merge does not rotate.
- Remove the standalone Clear control; move it into the Add files dropdown.
- File uploader must have a white background.
- Keep `tool-top` and `tool-result` placements.
- Keep existing merge rules, ordering, validation, progress, result and reset behaviour.
- No fake page counts on file cards.

---

# 3. Acceptance criteria

- `/pdf/merge` renders two chrome rows only (no site nav above them).
- Files/Pages toggles between the file cards and a page-thumbnail view.
- Every page of every selected file is listed in merge order.
- Page thumbnails are rendered lazily from the local files; nothing is uploaded before merging.
- Rotate is non-interactive with an accessible explanation.
- Add files dropdown contains `From your device` and `Remove all files`.
- Uploader is white.
- No left/right ad rails on the page.
- TypeScript, production build, Pint and the full Pest suite pass.
