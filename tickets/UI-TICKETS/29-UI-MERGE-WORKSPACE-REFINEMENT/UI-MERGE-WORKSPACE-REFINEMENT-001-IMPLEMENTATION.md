# UI-MERGE-WORKSPACE-REFINEMENT-001 Implementation Record

## Outcome

Merge PDF now includes a floating toolbar, selectable document cards, five-step zoom, and a custom output filename.

### Floating toolbar

New `resources/js/components/tools/pdf/merge-toolbar.tsx`:

- Centered white rounded toolbar above the document cards with a subtle shadow.
- Shows a `N selected` badge when documents are selected.
- Selection actions: Duplicate, Delete, Deselect all (disabled with no selection).
- View controls: Files and Pages buttons with active pressed state.
- File order popover with the four existing sort options and active checkmark.
- Zoom out/in buttons; zoom out disabled at level 0 and zoom in disabled at level 5.

### Selection and zoom

- Document cards are selectable via their preview button with `aria-pressed` and a selection ring.
- Duplicate inserts cloned files immediately after each selected document, respecting the max file limit.
- Delete removes all selected files and clears selection.
- Deselect clears all selected documents.
- Zoom levels scale card widths: `148, 188, 236, 296, 368, 456px`. Default is 148px; five zoom-in clicks reach 456px.
- PDF previews render at a higher source width when zoomed so larger cards stay sharp.
- Pages view scales its auto-fill grid column width with the same zoom level.
- Selection clears on add, reorder, sort, view change, duplicate and delete.

### Sidebar and workspace cleanup

- Removed the "Press and move your files to rearrange them in the order they need." statement.
- Removed the loaded-workspace `PDF only · up to…` note; it remains only in the empty drop zone.
- Removed View and File order sections from the sidebar; they now live in the toolbar.
- Added an Output file name field with a `.pdf` suffix in the sidebar.
- Sidebar header now renders only `Merge PDF` with no description.
- Workspace header and sidebar summaries remain unchanged.

### Output filename

- `MergePdfRequest` accepts optional `output_name` (`nullable|string|max:100`).
- `MergePdfController` passes it to `MergePdf::handle`.
- `MergePdf` uses `ToolOperationManager::safeDownloadName()` and returns the sanitized filename in `MergePdfResult`.
- Default remains `merged.pdf`. Example: `annual-report` produces `annual-report.pdf`.
- Output name and zoom level are included in IndexedDB persistence.

## Verification

- Backend + affected frontend Pest files: **65 passed, 1,262 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: passed (client + SSR).
- `pnpm exec tsc --noEmit`: only pre-existing `Referral.path` errors in admin AI visibility.
- Headless Chrome checks:
  - Default cards 148px, toolbar visible, no prompt or loaded note, output filename field present, sidebar description removed.
  - Selecting a document shows `1 selected`; Duplicate increases cards from 2 to 3 (plus Add tile); selecting and deleting returns to 2 files.
  - Five Zoom in clicks produce 456px cards.
  - Pages view renders page thumbnails with zoom scaling.
  - Submitting with `annual-report` returns `annual-report.pdf`.
  - No console errors.

## Follow-up: heavy icons and undo/redo

- All Merge toolbar icons use `strokeWidth={2}` and a darker slate-600 default for a heavier appearance.
- Added Undo and Redo toolbar actions with `Undo2`/`Redo2` icons.
- Added a 50-step file-list history stack covering add, reorder, sort, remove, duplicate and delete-selected actions; both stacks clear on New task.
- Undo/redo restore the previous file list, clear selection and sort mode, and update the announcement for screen readers.
- Headless check: duplicate 2 → 3 files, Undo 3 → 2, Redo 2 → 3; no console errors.

## Limitations and deviations

- Rotate/undo/redo/scissors icons from the reference toolbar were not added because Merge PDF does not implement those operations.
- Full Pest suite was not run in this turn; only affected merge/tool tests were run.
