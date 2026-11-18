# UI-TOOL-ROLLOUT-009 Implementation Record

## Outcome

`/pdf/ocr` now uses `ToolWorkbench` with OCR status copy, toolbar/canvas language sync and the shared progress dialog.

## Delivered

- Header CTA `Run OCR`.
- Toolbar: `Replace file`, `Language` popover only when more than one language exists, page/needing-OCR stat.
- Canvas: `ToolSingleFileStage`, `ToolInlineNotice` with the existing `image_only` / `mixed` / `searchable` copy.
- Language selector kept in sync with the toolbar popover.
- `ToolSummaryLine`: `{needing} page(s) will receive a text layer`.
- `ToolProgressDialog`: Upload → Running OCR → Ready.

## Important files

- `resources/js/pages/tools/pdf/ocr.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `ocrPdfInspection` / `ocrPdfResult` flash keys.
- Default language from the inspection languages.
- Status copy strings and analytics.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- No backend or payload changes.
