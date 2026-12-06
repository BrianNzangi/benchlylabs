# UI-TOOL-UPLOAD-WORKSPACE-001 Implementation Record

## Outcome

Single-file tools now upload as soon as a file is chosen. The selected-file preview and progress bar are shown while the inspect request runs; on success the page scrolls to the top so the header and toolbar are visible. The Continue button is gone from all 13 tools.

The watermark tool now keeps every control in the toolbar and renders an all-pages preview grid at full workbench width.

## Decisions

### Auto-upload

- `inspect` now takes the chosen `File` directly and forces it into the request:
  ```ts
  upload.transform(data => ({...data, file}));
  upload.post('/pdf/.../inspect', {…, onSuccess: scrollToToolbar, onError});
  ```
  This avoids relying on `setData` timing.
- `choose()` validates the file, sets it for the preview, then calls `inspect(file)`.
- The upload-state form and Continue button were removed. The selected file, preview and progress bar remain.
- `resources/js/lib/scroll-to-toolbar.ts` performs `window.scrollTo({top: 0})` and respects `prefers-reduced-motion`.
- `scrollToToolbar` runs from the inspect request's `onSuccess`, not from a component effect — the stage unmounts when the page switches from the upload branch to the workspace branch, so an effect would not fire reliably.
- `from-word` previously opened its progress panel during inspection; that was removed so it uses the same preview/upload state as the other tools.

### Watermark toolbar

The toolbar now contains:

- Replace file.
- **Text** — popover with the input and character count.
- **Pages: All / N** — popover with All/Selected cards and the range input.
- **Position: Center** — popover with all seven placements.
- **Style: -45° · 48pt · 25%** — popover with rotation, size and opacity.
- `ToolToolbarStat` with "N pages will receive the watermark".

The body settings sections and the `ToolSummaryLine` were removed.

### All-pages preview

- `ToolFilePreview` gained an optional `page` prop (default `1`) and re-renders when it changes. The `PdfPreviewProvider` document cache is reused, and `renderPdfPage` serialises renders through a queue.
- The inspected `ToolSingleFileStage` uses `className="max-w-none"` and the page wrapper drops `max-w-5xl`, so the gallery fills the workbench width.
- Gallery: `grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5`.
- Each card shows the page number, the rendered page, and the watermark overlay when in scope. Out-of-scope pages are dimmed with a "Skipped" badge.
- The overlay reuses the seven placement classes with `p-3` padding and a thumbnail-scaled font size (`font_size * 0.25`, minimum 10px).

## Important files

- `resources/js/lib/scroll-to-toolbar.ts` — new scroll helper
- `resources/js/components/tools/tool-single-file-stage.tsx` — upload status, no Continue button
- `resources/js/components/tools/tool-file-preview.tsx` — `page` prop
- `resources/js/pages/tools/pdf/{compress,split,rotate,delete-pages,extract-pages,protect,unlock,ocr,to-jpg,from-word,to-word,page-numbers,watermark}.tsx` — auto-inspect
- `resources/js/pages/tools/pdf/watermark.tsx` — toolbar popovers, all-pages gallery
- `tests/Feature/ToolRolloutTest.php` — auto-upload and watermark layout contracts
- `tests/Feature/ToolRolloutFoundationTest.php` — preview `page` prop and scroll helper

## Verification

- Full Pest suite: 579 passed, 5,155 assertions
- Focused tool tests: 39 passed, 832 assertions
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`
- `pnpm run build` (client + SSR): passed
- CSS: 94.30 kB (18.32 kB gzip)
- JavaScript: 1,163.28 kB (311.71 kB gzip) — existing large-chunk advisory remains

## Limitations and deviations

- Choosing a file now uploads it immediately. This matches the "Upload your file" action, but there is no cancel affordance while the inspect request is running beyond removing the file afterwards.
- All pages are mounted in the gallery; `ToolFilePreview` lazy-renders through `IntersectionObserver`, but very large PDFs will still take time to populate as they scroll.
- Merge, JPG to PDF and Create keep their existing flows; they have no per-file inspect step.
- Browser visual QA was not run. Check the watermark gallery and toolbar at 1024×768 and 1440×900, plus a multi-page PDF with selected-page mode.
- No PHP or route changes.
