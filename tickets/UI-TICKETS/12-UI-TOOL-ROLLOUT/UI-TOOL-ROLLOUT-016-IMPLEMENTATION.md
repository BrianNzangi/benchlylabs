# UI-TOOL-ROLLOUT-016 Implementation Record

## Outcome

The rollout is closed. Every operational PDF tool renders on `ToolWorkbench`; no tool page imports `ToolPageShell`, `FileToolWorkspace`, `AdSlot`, `AdRailLayout`, `content-inline` or a `tool-result` ad placement.

## Final route inventory

```text
/pdf/merge
/pdf/create
/pdf/compress
/pdf/split
/pdf/rotate
/pdf/delete-pages
/pdf/extract-pages
/pdf/protect
/pdf/unlock
/pdf/ocr
/pdf/to-jpg
/pdf/from-jpg
/pdf/to-word
/pdf/from-word
/pdf/page-numbers
/pdf/watermark
```

All sixteen use:

- `AppLayout showHeader={false}`,
- `ToolWorkbench`,
- `ToolProgressDialog` or the Merge/Create bespoke dialog,
- `FloatingInterstitial placement="tool-interstitial"`,
- `showResultAd={false}` and no left/right rails.

## Legacy retirement

- `ToolPageShell`, `ToolWorkspace` / `FileToolWorkspace`, `SelectedPdfList` and `SelectedJpgList` remain on disk with `@deprecated` comments; nothing was deleted without approval.
- `tool-left` and `tool-right` remain defined in advertising configuration as instructed; no tool uses them.
- No backend, route, config, storage or dependency changes.

## Tests

- `tests/Feature/FileWorkflowMigrationTest.php` now asserts `ToolWorkbench` for all sixteen tools and the absence of `ToolPageShell` / `FileToolWorkspace`.
- `tests/Feature/ToolRolloutFoundationTest.php` covers the shared primitives and the untouched Merge/Create references.
- `tests/Feature/ToolRolloutTest.php` covers per-tool chrome and tool-specific controls.
- All existing tool feature tests remain untouched.

## Verification

- `npx tsc --noEmit`: passed
- `pnpm run build`: passed
- `php artisan test --compact`: 486 tests, 3,750 assertions passed
- All sixteen routes returned HTTP 200 from the local Herd site

## Universal privacy notice

- The temporary-storage policy is rendered once by `ToolWorkbench` from `privacyTtlMinutes` and an optional `privacyNote`.
- Duplicate canvas lock lines, summary privacy sentences and generic result-card deletion notes were removed from all sixteen tool pages.
- Real result expiry timestamps remain on result cards.
- Protect and Unlock keep their password-privacy sentence inside the same notice.

## Follow-up fix

- Uploading to any migrated single-file tool initially blanked the page because `ToolFilePreview` required `PdfPreviewProvider` but the new pages did not render one.
- All previewing tools are now wrapped in `PdfPreviewProvider`, the provider exposes `useOptionalPdfPreview`, and `ToolFilePreview` falls back to a locally opened/destroyed PDF document when no provider is present.
- Regression coverage asserts the provider wrapper and the optional-hook fallback.
- Pint on changed PHP files: passed

## Limitations and deviations

- Manual browser pass over all sixteen routes was not performed in this environment; the route-level source contracts and the full Pest suite are green.
- The application bundle grows because `app.tsx` imports every page eagerly; this is pre-existing and unchanged by the rollout.
