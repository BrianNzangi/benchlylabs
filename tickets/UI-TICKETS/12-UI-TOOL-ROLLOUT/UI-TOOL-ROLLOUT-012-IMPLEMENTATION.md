# UI-TOOL-ROLLOUT-012 Implementation Record

## Outcome

`/pdf/to-word` now uses `ToolWorkbench` with document-type guidance, conditional OCR language selection and the shared progress dialog.

## Delivered

- Header CTA `Convert to Word`.
- Toolbar: `Replace file`, conditional `Language` popover when OCR is required and multiple languages exist, page/size stat.
- Canvas: `ToolSingleFileStage`, `ToolInlineNotice` using the existing `descriptions[documentType]` copy, conditional language selector.
- `ToolSummaryLine`: `{pages} page(s) → DOCX`.
- `ToolProgressDialog`: Upload → Rebuilding editable document → Ready.

## Important files

- `resources/js/pages/tools/pdf/to-word.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `pdfToWordInspection` / `pdfToWordResult` flash keys.
- Default language and OCR-required logic.
- Result metrics and analytics.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- No backend or payload changes.
