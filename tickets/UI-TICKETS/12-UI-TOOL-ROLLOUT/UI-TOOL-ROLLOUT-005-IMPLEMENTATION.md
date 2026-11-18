# UI-TOOL-ROLLOUT-005 Implementation Record

## Outcome

`/pdf/delete-pages` now uses `ToolWorkbench` with a live deleted/remaining summary, preview badge and shared progress dialog.

## Delivered

- Toolbar: `Replace file` and page/size stat.
- Canvas: `ToolSingleFileStage` with `3 of 12 pages will be removed` overlay badge.
- `ToolSettingsSection` “Pages to delete” with the existing `2,4-6` placeholder and range helper.
- `ToolSummaryLine`: `N pages will be deleted, leaving M`; red and an inline notice when every page would be removed.
- CTA enabled only when a valid selection leaves at least one page.
- `ToolProgressDialog`: Upload → Removing pages → Ready.

## Important files

- `resources/js/pages/tools/pdf/delete-pages.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `deletePagesInspection` / `deletePagesResult` flash keys.
- `parsePageRange` handling and both validation messages.
- Analytics and download tracking.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- No backend or payload changes.
