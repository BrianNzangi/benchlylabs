# UI-COMPACT-TOOL-WORKSPACE-001 Implementation Record

## Outcome

The 15 sidebar-driven PDF tools now keep the sidebar mounted through every task state and render processing, results and errors inside the same workspace.

### Workspace header

New `resources/js/components/tools/tool-workspace-header.tsx`:

- Compact white bar at the top of the right column, sticky under the app bar.
- Shows tool icon, title and a compact real-data summary.
- Shows **New task** and the primary action when a task is configured.
- During processing shows spinner, processing label, active filename, elapsed seconds, **Cancel** and a progress line.
- Primary action removed from the top app bar for standard tool pages; the app bar now carries logo, title and theme switcher.

### Persistent sidebar

- No tool page passes `sidebar={progressOpen ? undefined : sidebar}` or unmounts the sidebar during processing/results.
- `ToolSidebar` accepts `settingsDisabled`, wrapping settings in a disabled fieldset with reduced opacity.
- Replace/Remove controls became **Replace / New task** for single-file tools; Merge and JPG to PDF use **New task** as a full-width sidebar action.
- New task resets files, settings, progress and results. It is disabled while a request is in flight; Cancel is in the workspace header.
- Cancel calls `router.cancelAll()` and returns the workspace to the configured state.

### Processing, results and errors

`ToolProgressPanel` now renders a compact card with file rows instead of the previous stepper card:

- Header with tool label and summary.
- Rows with file icon, filename, metadata, spinner and disabled Download button.
- Upload progress bar while uploading.
- Footer with file count, completion count and status.
- Error state renders an inline alert and Back to the file action.
- Result state continues to use `ToolResultWorkspace`, now expanded to the right column width.
- `ToolFeedbackCard` no longer renders a nested `<form>`; its submit button calls the handler directly, avoiding invalid form nesting inside the workspace form.

### Compact document rendering

- `ToolSingleFileStage` selected state is now a compact 44px-preview file row with filename, metadata, overlay text and optional actions. Removed the duplicated inspection strip.
- `MergeFileCard` and `MergeFileGrid` reduced to ~148px thumbnails with order badge, trash overlay, filename and compact reorder arrows; Add files tile matches the card width.
- `JpgImageGrid` reduced to ~144px cards with the same compact structure.
- Watermark preview grid constrained to `max-w-4xl` and at most four columns.
- Merge/JPG helper copy and spacing tightened.

## Important files

- `resources/js/components/tools/tool-workspace-header.tsx` (new)
- `resources/js/components/tools/tool-progress-panel.tsx`
- `resources/js/components/tools/tool-result-workspace.tsx`
- `resources/js/components/tools/tool-sidebar.tsx`
- `resources/js/components/tools/tool-workbench.tsx`
- `resources/js/components/tools/tool-single-file-stage.tsx`
- `resources/js/components/tools/tool-feedback-card.tsx`
- `resources/js/components/tools/pdf/merge-file-card.tsx`
- `resources/js/components/tools/pdf/merge-file-grid.tsx`
- `resources/js/components/tools/pdf/jpg-image-grid.tsx`
- 15 PDF tool pages under `resources/js/pages/tools/pdf/` except `create.tsx`
- `tests/Feature/ToolWorkbenchTest.php`
- `tests/Feature/ToolRolloutTest.php`
- `tests/Feature/ToolRolloutFoundationTest.php`

## Verification

- Affected Pest files: **54 passed, 1,142 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: passed (client + SSR).
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`.
- Headless Chrome checks:
  - Merge 1440×900: compact cards, sticky sidebar at top 65 before scroll and 64 after scroll, workspace header with New task and Merge PDFs.
  - Merge processing with throttled network: sidebar remained visible, header showed `Merging PDFs…` with filename, elapsed seconds, Cancel and progress line; compact rows showed both source files with disabled Download.
  - Completed merge: sidebar remained visible, workspace switched to Complete + Download, feedback and sharing stayed below.
  - No console errors after fixing nested feedback form.
  - Compress, Rotate, Protect, Split, Watermark, Page Numbers, OCR and PDF to Word rendered compact file rows and sidebar New task actions at 1440×900; compress checked at 1024×768.
  - JPG to PDF rendered compact image cards after inspection.

## Follow-up changes

- Removed the shadow from the sticky workspace header bar.
- Removed the top `tool-top` ad slot from the sidebar workspace layout; the result ad below the workspace remains.
- Removed the duplicate privacy notice line between the result ad and supporting content for sidebar workspaces; the sidebar footer still shows the deletion window.
- Re-ran affected tests (21 passed, 396 assertions), Pint and the production build.
- Tool app bar reduced from 64px to 48px, logo aligned to the left edge, theme switcher moved to the far right after header actions, and sidebar/workspace sticky offsets updated from 64px to 48px. Headless check confirmed sidebar sticks at `top: 48` after scrolling.

## Follow-up: supporting content removed

- Removed How-to, What-it-does, limits, uses and FAQ supporting sections from all 16 PDF tool pages, including Create PDF and Merge PDF.
- Removed `ToolSupportingShell`, `ToolHowTo`, `ToolWhatItDoes`, `ToolLimits`, `ToolUses`, `ToolFaq` and `MergeSupportingContent` components.
- Removed the `supporting` prop from `ToolWorkbench`. Related tools remain below the workspace.
- Long-form guidance will live in blog/help pages instead.

## Limitations and deviations

- Create PDF and document generator pages were not changed.
- Full Pest suite was not run in this turn; only affected tool tests were run.
- Cancel aborts the browser request and returns to the configured workspace; processing already started on the server may finish, but its response is ignored.
- Existing uncommitted work outside this ticket was preserved.
