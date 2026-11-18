# UI-TOOL-ROLLOUT-003 Implementation Record

## Outcome

`/pdf/split` now uses `ToolWorkbench` with all three split modes, mode-aware CTA, output preview counts, multi-file results and the shared progress dialog.

## Delivered

- Header CTA label follows the mode (`Extract pages`, `Split every page`, `Split PDF`) and is disabled without a valid selection.
- Toolbar: `Replace file`, `Split mode` popover with active check, page/size stat.
- Canvas: `ToolSingleFileStage`, three `ToolOptionCards`, extract page input with live count, range rows with add/remove bounded by `limits.maxOutputs`, every-page warning when over the cap.
- `ToolSummaryLine`: `N output file(s) will be created`, red when over the cap.
- `FileMultiResult` with per-file page counts and `Download all`.
- `ToolProgressDialog`: Upload → Splitting → Ready with output count in the summary.

## Important files

- `resources/js/pages/tools/pdf/split.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `splitInspection` / `splitResult` flash keys.
- Mode values `extract`, `ranges`, `every` and payload shapes.
- Validation messages and output cap.
- Analytics including `download_started`.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- Range validity is evaluated client-side to enable/disable the CTA; the server remains authoritative for validation messages.
