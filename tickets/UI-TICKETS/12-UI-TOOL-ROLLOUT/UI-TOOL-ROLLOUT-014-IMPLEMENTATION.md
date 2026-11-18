# UI-TOOL-ROLLOUT-014 Implementation Record

## Outcome

`/pdf/page-numbers` now uses `ToolWorkbench` with a two-column settings/preview layout, toolbar position shortcuts and a live number overlay.

## Delivered

- Header CTA `Add Page Numbers`, disabled when no pages would be numbered.
- Toolbar: `Replace file`, `All pages | Selected`, `Position` popover with TL/TC/TR/BL/BC/BR, `{pages} pages · {numbered} numbered` stat.
- Canvas: settings left, preview right on `lg`; scope and range input, 3×2 position grid, four format cards, starting number and font size.
- Preview uses `ToolFilePreview` with a number overlay positioned and formatted from the current settings.
- `ToolSummaryLine`: `N page(s) will be numbered, starting at X`.
- `ToolProgressDialog`: Upload → Adding numbers → Ready.

## Important files

- `resources/js/pages/tools/pdf/page-numbers.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `pageNumbersInspection` / `pageNumbersResult` flash keys.
- `scope`, `selection`, `starting_number`, `format`, `position`, `font_size` values.
- Validation and selected-page count semantics.
- Analytics.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- The preview is an approximation; final placement is calculated per page by the backend.
