# UI-TOOL-ROLLOUT-002 Implementation Record

## Outcome

`/pdf/compress` now renders on `ToolWorkbench` with the reference header, toolbar, white uploader, level cards, live stat and floating interstitial. The compression pipeline, payloads, flash keys, retry behaviour and analytics are preserved.

## Delivered

- Header CTA `Compress PDF` with `Uploading…` / `Compressing…` states, hidden on result.
- Toolbar: `Replace file`, `Compression level` popover with active check, `{pages} pages · {size}` stat.
- Canvas: white drop zone, `ToolSingleFileStage` preview, three `ToolOptionCards` levels with the original copy, live savings explanation.
- No-reduction amber panel with `Try Strong` / `Try Maximum` retry. Retry posts directly with the retry capability instead of clicking a hidden DOM button.
- `ToolProgressDialog`: Upload → Compressing and verifying → Ready. No-reduction closes the dialog and returns to the canvas panel.
- Supporting content, FAQ, limits, privacy and related tools.

## Important files

- `resources/js/pages/tools/pdf/compress.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `compressPdfInspection` / `compressPdfResult` flash keys.
- Inspect → process capability and operation handoff.
- Analytics: `tool_started`, `tool_completed`, `tool_failed`, `compression_retry`, `compression_no_reduction`.
- `CompressPdfLimits` including TTL copy.

## Verification

- `npx tsc --noEmit`: passed
- `pnpm run build`: passed
- Full Pest suite: 486 passed
- Pint: passed

## Limitations and deviations

- No backend or route changes.
- The retry request uses `router.post` with the stored capability so it works from the result panel where the normal process form is no longer mounted.
