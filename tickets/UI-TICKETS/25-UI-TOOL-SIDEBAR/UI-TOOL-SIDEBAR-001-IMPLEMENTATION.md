# UI-TOOL-SIDEBAR-001 Implementation Record

## Outcome

All 15 standard PDF tool pages now use a full-height sticky sidebar instead of the horizontal tool toolbar.

The desktop layout is a two-column grid below the sticky top bar:

- **Left rail** — full viewport height (`calc(100vh - 4rem)`), white background, right border, sticky at `top-16`. It contains the tool icon/name, primary and secondary actions, selected-file summary, scrollable settings and a pinned footer.
- **Right column** — muted page background with the top ad, workspace, privacy notice, supporting content and related tools. The sidebar stays fixed while this column scrolls.

Below `lg`, the rail stacks above the workspace and is no longer sticky.

## Architecture

### Shared components

- `resources/js/components/tools/tool-sidebar.tsx` — new sidebar primitives:
  - `ToolSidebar`: full-height sticky shell with header, fixed actions, scrollable content and pinned footer.
  - `ToolSidebarPrimaryButton`, `ToolSidebarSecondaryButton`: consistent full-width actions.
  - `ToolSidebarSection`: compact uppercase settings sections.
  - `ToolSidebarFileSummary`: selected-file summary block.
- `resources/js/components/tools/tool-workbench.tsx` — supports a `sidebar` slot plus `formId` and `onSubmit`. When a sidebar is present, the form wraps the sidebar and right column so sidebar inputs and submit buttons belong to the same form. Supporting content moves into the right column so the sticky rail continues while the page scrolls.
- `resources/js/components/tools/tool-single-file-stage.tsx` — added `showActions`; sidebar pages hide the in-card Replace/Remove buttons and render settings in the rail instead.

### Page migrations

Every standard PDF tool now passes `sidebar`, `formId` and `onSubmit` to `ToolWorkbench` and removes its top toolbar:

- **Merge PDF** — Add PDF files / Merge PDFs, Add files, file count/size, Files/Pages view, sorting select, Rotate PDF link and Remove all files.
- **JPG to PDF** — Add JPG images, Continue / Create PDF, Add images, Remove all images, sorting select, Page size and Orientation.
- **Compress, Rotate, Split, PDF to JPG, Page Numbers, Watermark, Delete/Extract Pages** — action, Replace/Remove, file summary and full settings.
- **Protect, Unlock, OCR, PDF to Word, Word to PDF** — action, Replace/Remove, file summary, password/language controls, scan summary and notices.

Watermark settings that previously lived only inside four toolbar popovers are now visible sidebar sections. Toolbar-only duplicate states and popovers were removed.

### Not changed

- Create PDF keeps its canvas toolbar and inspector.
- Invoice, Receipt and Quotation generators keep their existing document workspace.
- Backend routes, request handling and type definitions were not changed.

## Important files

- `resources/js/components/tools/tool-sidebar.tsx` (new)
- `resources/js/components/tools/tool-workbench.tsx`
- `resources/js/components/tools/tool-single-file-stage.tsx`
- Fifteen files under `resources/js/pages/tools/pdf/` except `create.tsx`
- `tests/Feature/ToolWorkbenchTest.php`
- `tests/Feature/ToolRolloutTest.php`

## Verification

- Affected Pest files (`ToolWorkbenchTest`, `ToolInlineWorkspaceTest`, `ToolRolloutTest`, `ToolRolloutFoundationTest`, `FileWorkflowMigrationTest`, `CompressPdfTest`): **52 passed, 1,028 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: passed (client and SSR).
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`.
- Headless Chrome checks at 1440×900, 1024×768 and 390×844:
  - Sidebar sits at `top: 64` after scrolling at 1440×900 and keeps a full `836px` height (viewport 900px).
  - At 1024×768 the sidebar is `704px` tall; no horizontal overflow.
  - Sidebar stacks above the workspace at mobile width.
  - File inspection and sidebar submit were exercised on compress, rotate, protect, split, watermark, page numbers, OCR, PDF to Word and JPG to PDF.
  - Watermark, page numbers and JPG to PDF rendered their settings in the sidebar with no console errors.

## Follow-up changes

- `AppLayout` now accepts `showFooter` (default `true`). All 16 PDF tool pages pass `showFooter={false}`, so tool editor pages no longer render the site footer below the tool content.
- `ToolWorkbench` now renders the shared `ThemeToggle` in the tool top bar beside the primary action, so the theme can be switched without leaving the tool.
- Updated affected tests: 53 passed, 1,048 assertions.
- Rebuilt client and SSR assets; headless check confirmed the theme button appears in the tool header and the footer is gone.

## Limitations and deviations

- No collapse handle was added to the sidebar.
- Full Pest suite was not run in this turn; only the affected tool tests were run.
- Existing uncommitted Documents and navigation work was preserved.
