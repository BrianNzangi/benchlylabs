# UI-TOOL-ROLLOUT-015 Implementation Record

## Outcome

`/pdf/watermark` now uses `ToolWorkbench` with a two-column settings/preview layout, quick position popover and the live approximate watermark preview.

## Delivered

- Header CTA `Add Watermark`, disabled with empty text or no pages.
- Toolbar: `Replace file`, quick `Position` popover (centre and corners), `{pages} pages · {watermarked} watermarked` stat.
- Canvas: settings left, preview right on `lg`; text with character counter, scope and range input, seven position cards, rotation/size/opacity selects.
- Preview uses `ToolFilePreview` with the existing live approximate watermark styling on white.
- `ToolSummaryLine`: `N page(s) will receive the watermark`.
- `ToolProgressDialog`: Upload → Adding watermark → Ready.

## Important files

- `resources/js/pages/tools/pdf/watermark.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `watermarkInspection` / `watermarkResult` flash keys.
- `text`, `scope`, `selection`, `position`, `rotation`, `font_size`, `opacity` values.
- ASCII validation, trimming and max text length.
- Analytics.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- The preview is approximate; the backend reduces long text safely per page.
