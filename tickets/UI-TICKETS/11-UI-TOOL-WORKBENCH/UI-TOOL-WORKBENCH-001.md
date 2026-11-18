# UI-TOOL-WORKBENCH-001 — Merge PDF Workbench Overhaul

## Status

```text
COMPLETE
```

---

# 1. Objective

Overhaul the Merge PDF tool page into an app-like workbench modelled on the approved reference layout:

- A compact navigation tier directly below the site header with the tool title and the primary action.
- A tool toolbar underneath it containing the actions for that specific tool.
- A full-width canvas where the user arranges their files.
- The tool-specific settings area below the canvas.
- The `tool-result` advertisement guaranteed at the bottom of the page.

Merge PDF is the reference implementation. The other tool pages migrate in follow-up passes.

---

# 2. Reference layout

```text
Top bar: brand | document title | primary action
Toolbar: Files/Pages · Add files · Rotate · Sort | file + page totals
Canvas: instruction text, file thumbnails, add-more tile
```

---

# 3. Requirements

- Keep the existing site header unchanged.
- Add a tool header band with a back link, the tool name, a short description and the primary CTA.
- Add a tool toolbar that sticks under the site header.
- Merge-specific toolbar controls: Add files, Sort, Clear, and a file-count/size stat.
- Show selected files as an ordered, rearrangeable card grid.
- Keep drag-and-drop reordering and accessible move controls.
- Show an explicit empty state when no files are selected.
- Preserve all existing merge rules: 2–20 files, per-file and aggregate size limits, duplicate files allowed, submitted order is authoritative.
- Preserve upload progress, merging state, validation errors, and the result/download/reset flow.
- Render `tool-result` at the bottom, after the workspace/result and before supporting content.
- Keep `tool-top` visually separated from the dropzone.
- No new dependencies.
- No PDF.js or page previews.
- No fake page counts.

---

# 4. Acceptance criteria

- `/pdf/merge` shows the two-tier workbench layout.
- The header CTA submits the merge form and is disabled until the minimum file count is met.
- Add files, Sort and Clear work in every non-result state.
- Cards show order, filename and size only.
- Reordering by drag and by buttons produces the submitted order.
- Empty state remains a keyboard-accessible dropzone.
- `tool-result` renders at the page bottom.
- TypeScript, production build, Pint and the full Pest suite pass.
