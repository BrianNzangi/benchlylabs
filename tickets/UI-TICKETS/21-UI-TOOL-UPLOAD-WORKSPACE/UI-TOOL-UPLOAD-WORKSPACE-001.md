# UI-TOOL-UPLOAD-WORKSPACE-001 — Auto-Upload and Watermark Workspace

## Status

```text
COMPLETE
```

---

# 1. Objective

Make "Upload your file" actually start the upload on single-file tools, show the selected-file preview while the inspection runs, and return the visitor to the toolbar when it completes. Rework the watermark tool so its controls live in the toolbar and every page can be previewed at full width.

---

# 2. Requirements

## 2.1 Upload flow

- Choosing a file immediately starts the inspect/upload request.
- The upload state shows the file preview and progress.
- On success the page returns to the top, where the header and toolbar are visible.
- The intermediate Continue button is removed.
- Invalid files still fail validation without uploading.

## 2.2 Watermark toolbar

- Watermark text, page scope/range, position, rotation, size and opacity move into the workbench toolbar.
- The "N pages will receive the watermark" summary moves into the toolbar stat.
- The body no longer renders a settings column.

## 2.3 Watermark preview

- The preview fills the workbench width.
- Every page is shown in a grid with lazy thumbnails.
- Pages in scope show the watermark overlay; out-of-scope pages are dimmed and marked "Skipped".

---

# 3. Scope

- `ToolSingleFileStage`, `ToolFilePreview`
- 13 single-file PDF tool pages
- `watermark.tsx` toolbar and gallery
- Source-contract tests

---

# 4. Acceptance criteria

- Single-file tools auto-inspect on file selection and scroll to the toolbar.
- The watermark toolbar exposes Text, Pages, Position and Style controls.
- All pages render in the preview grid with the correct overlay/skipped state.
- No Continue button remains in the upload state.
- TypeScript, focused tests, the full suite and the build pass.
