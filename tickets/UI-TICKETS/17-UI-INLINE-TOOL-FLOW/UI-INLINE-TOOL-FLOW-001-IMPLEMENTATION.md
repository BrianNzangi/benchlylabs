# UI-INLINE-TOOL-FLOW-001 Implementation Record

## Outcome

Every PDF tool that accepts a file now uses the homepage upload surface. Conversion progress and results render inline in the workbench column instead of a portal modal, so the page stays scrollable and the `tool-top` and `tool-result` advertisement placements remain visible.

The shared drop zone lives in `FileDropZone` as a `hero` variant. `PdfDropzone` and `JpgDropzone` were deleted. `ToolProgressDialog`, `MergeProgressDialog` and `FileResult` were deleted and replaced by `ToolProgressPanel`.

All 16 tool pages now render `ToolProgressPanel` inside `ToolWorkbench`, and none pass `showResultAd={false}`. The workbench therefore renders `tool-result` below the workspace by default.

Decorative shadows were removed from tool surfaces; floating overlays keep their elevation.

## Decisions

### Shared drop zone

`resources/js/components/tools/file-drop-zone.tsx` gained `variant?: 'hero' | 'default'`.

- `hero` renders the `/images/upload-file.png` artwork, `border-brand-secondary`, "Upload your file" with the `Upload` icon, and "drop or paste a file here".
- The existing explicit props still win, so the homepage markup was left intact.
- `ToolSingleFileStage` uses `variant="hero"` and no longer accepts `title`/`actionLabel`.
- `merge`, `from-jpg` and `file-workflow-pdf-intake` render `FileDropZone variant="hero"` directly.
- `from-word` no longer overrides the copy with "Drop your DOCX here"; format limits remain in the note line.
- `data-tool-upload` remains on the wrappers for focus and reset targets.

### Inline panel

`resources/js/components/tools/tool-progress-panel.tsx` reuses the stepper and `ToolResultSummary` from the old dialog but:

- Renders a `<section data-tool-progress aria-live="polite">` in place of the stage.
- Does not use `createPortal`, `role="dialog"`, `aria-modal`, a backdrop, a focus trap, Escape handling, or `document.body.style.overflow`.
- Scrolls itself into view when opened and focuses the result heading when ready.
- Keeps error recovery through a "Back to the file" button that calls the page's existing close/reset handler.

`ToolResultSummary`'s heading now has `tabIndex={-1}` so the panel can focus it.

Each page wraps its workbench children:

```text
{progressOpen ? <ToolProgressPanel … /> : <> …existing stage… </>}
```

`create.tsx` differs because it has no drop zone and already shows upload/processing inline inside the editor form; it renders the panel only when `result` exists.

### Advertising

- Removed `showResultAd={false}` from all 16 tool pages.
- `ToolWorkbench` already defaults `showResultAd` to true and renders `tool-result`, so no change was needed there.
- `tool-top` and `FloatingInterstitial` (`tool-interstitial`) behaviour is unchanged.
- Ads remain outside the primary action and result surfaces.

### Shadows

Removed `shadow-sm`, `shadow-inner`, the modal `shadow-2xl`, and the canvas page's large arbitrary shadow from:

- `tool-single-file-stage`, `tool-settings`, `file-workflow-selected-file`, `file-workflow-pdf-intake`
- `merge-file-card`, `jpg-image-grid`, `create-pdf-page-rail`, `create-pdf-toolbar`, `create-pdf-canvas`
- `tool-toolbar` active pill, `tool-search`
- every tool page submit button and the `page-numbers`/`watermark` previews
- `pages/tools/show.tsx`

Kept elevation on popovers, the floating interstitial, and canvas resize handles.

## Important files

- `resources/js/components/tools/file-drop-zone.tsx` — `hero` variant
- `resources/js/components/tools/tool-single-file-stage.tsx` — hero drop zone, no title overrides
- `resources/js/components/tools/tool-progress-panel.tsx` — new inline progress/result panel
- `resources/js/components/tools/tool-result-summary.tsx` — focusable result heading
- `resources/js/components/tools/file-workflow-pdf-intake.tsx`, `file-workflow-selected-file.tsx` — shared zone, no shadow
- `resources/js/pages/tools/pdf/*.tsx` — 16 pages moved to the inline panel and result ad
- Deleted: `tool-progress-dialog.tsx`, `pdf/merge-progress-dialog.tsx`, `file-result.tsx`, `pdf/pdf-dropzone.tsx`, `pdf/jpg-dropzone.tsx`
- Tests updated: `ToolRolloutTest`, `ToolRolloutFoundationTest`, `ToolWorkbenchTest`, `FileWorkflowMigrationTest`, `CreatePdfTest`
- New test: `tests/Feature/ToolInlineWorkspaceTest.php`

## Verification

- Full Pest suite: **568 passed, 5,009 assertions**
- Focused tool tests: 53 passed, 887 assertions
- Pint (`--dirty`): passed
- Production build (client + SSR): passed
- CSS: 95.57 kB (18.53 kB gzip)
- JavaScript: 1,068.00 kB (286.40 kB gzip) — existing large-chunk advisory remains
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`; no new errors
- Leftover search: zero `ToolProgressDialog`, `PdfDropzone`, `JpgDropzone`, `showResultAd={false}`, or tool-surface `shadow-sm`/`shadow-inner`

## Limitations and deviations

- Browser visual QA was not run. Layout, focus and scroll behaviour were verified through TypeScript, the source-contract tests, and the production build.
- Paste-to-upload exists on the homepage but was not added to individual tool pages in this ticket; the drop zone accepts drag-and-drop and the file picker.
- `create.tsx` has no upload surface, so only its result moved inline; its upload/processing progress already rendered inside the editor.
- `FloatingInterstitial` can still appear when a conversion ends in an error and the page returns to idle. It is dismissible and does not cover the workspace.
- `resources/js/components/tools/tool-workspace.tsx` still contains `shadow-sm`, but it is deprecated, used only by the homepage through `FileToolWorkspace` with an explicit `shadow-none`, and was left untouched.
