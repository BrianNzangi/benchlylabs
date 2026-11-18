# UI-TOOL-ROLLOUT-004 Implementation Record

## Outcome

`/pdf/rotate` now uses `ToolWorkbench` with toolbar quick-rotation controls, All/Selected segmentation, live preview rotation and the shared progress dialog.

## Delivered

- Toolbar: `Replace file`, `90° left` / `90° right` / `180°` buttons with pressed state, `All pages | Selected` segmented control, page/size stat.
- Canvas: `ToolSingleFileStage` with CSS-rotated preview, scope cards, range input and rotation cards kept in sync with the toolbar.
- `ToolSummaryLine`: `N page(s) will be rotated 90° left / 90° right / 180°`.
- Result metrics unchanged: pages, rotated count, rotation label.
- `ToolProgressDialog`: Upload → Rotating → Ready.

## Important files

- `resources/js/pages/tools/pdf/rotate.tsx`
- `tests/Feature/ToolRolloutTest.php`

## Preserved

- `rotateInspection` / `rotateResult` flash keys.
- `scope` and `rotation` payload values.
- `parsePageRange` and the “enter at least one valid page” message.
- Analytics.

## Verification

- TypeScript, production build, full Pest suite and Pint passed.

## Limitations and deviations

- Preview rotation is a CSS transform on the rendered thumbnail only; the source file is not modified.
