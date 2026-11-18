# UI-TOOL-ROLLOUT-008 Implementation Record

## Outcome

`/pdf/unlock` now uses `ToolWorkbench` with a focused password step, reveal toggle, privacy note and shared progress dialog.

## Delivered

- Toolbar: `Replace file` and page/size stat.
- Canvas: `ToolSingleFileStage`, “Password” section with `autoComplete="current-password"` and reveal toggle.
- Emerald privacy note.
- CTA enabled once a password is entered; Enter submits the form.
- `ToolProgressDialog`: Upload → Removing protection → Ready.

## Important files

- `resources/js/pages/tools/pdf/unlock.tsx`
- `tests/Feature/ToolRolloutTest.php`
- `tests/Feature/FileWorkflowMigrationTest.php` (password analytics guard)

## Preserved

- `unlockInspection` / `unlockResult` flash keys.
- Password field name and clearing after success/reset.
- Backend error messages.
- No password in analytics or logs.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- No backend or payload changes.
