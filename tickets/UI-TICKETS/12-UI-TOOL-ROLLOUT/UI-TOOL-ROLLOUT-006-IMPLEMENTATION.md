# UI-TOOL-ROLLOUT-006 Implementation Record

## Outcome

`/pdf/extract-pages` now uses `ToolWorkbench` with a live selected-page badge, range input and shared progress dialog.

## Delivered

- Toolbar: `Replace file` and page/size stat.
- Canvas: `ToolSingleFileStage` with a selected-count overlay badge.
- `ToolSettingsSection` “Pages to extract” using the existing `1,3-5` placeholder.
- `ToolSummaryLine`: `N pages will be extracted into a new PDF`.
- CTA enabled only with a valid selection; empty selection keeps the existing message.
- `ToolProgressDialog`: Upload → Extracting → Ready.

## Important files

- `resources/js/pages/tools/pdf/extract-pages.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `extractPagesInspection` / `extractPagesResult` flash keys.
- `parsePageRange` syntax and validation.
- Analytics and download tracking.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- No backend or payload changes.
