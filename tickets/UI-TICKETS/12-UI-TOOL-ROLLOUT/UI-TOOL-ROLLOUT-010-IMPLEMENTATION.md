# UI-TOOL-ROLLOUT-010 Implementation Record

## Outcome

`/pdf/to-jpg` now uses `ToolWorkbench` with segmented page scope, quality popover, live image counts and shared progress dialog.

## Delivered

- Toolbar: `Replace file`, `All pages | Selected` segmented control (All disabled over `maxRenderPages`), `Quality` popover (Standard/High), page/size stat.
- Canvas: `ToolSingleFileStage`, scope cards plus range input, quality cards, over-limit inline notice.
- `ToolSummaryLine`: `N image(s) will be created`, red when over the limit.
- CTA disabled with an empty selection or over the render limit.
- `ToolProgressDialog`: Upload → Rendering pages → Ready.

## Important files

- `resources/js/pages/tools/pdf/to-jpg.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `pdfToJpgInspection` / `pdfToJpgResult` flash keys.
- `page_mode`, `selected_pages`, `quality` payload values.
- `parsePageRange`, `maxRenderPages` guidance and analytics including output type.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- No backend or payload changes.
