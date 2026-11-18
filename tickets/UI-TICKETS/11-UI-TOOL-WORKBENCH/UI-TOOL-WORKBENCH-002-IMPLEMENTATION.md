# UI-TOOL-WORKBENCH-002 Implementation Record

## Outcome

`/pdf/merge` now uses the reference two-row chrome instead of three stacked bands:

```text
[ Benchly Labs logo ]          Merge PDF                  [ Merge PDFs ]

[ Files | Pages ] │ [+ Add files][▾]   ⟳ Rotate   ⇅ Sort      [ 2 files · 11 MB ]

[ tool-top ad ]

[ light canvas ]

  Files view: hint + file cards with a first-page preview + "Add more files"
  Pages view: every page of every selected file, in merge order

[ errors / progress / mobile CTA ]

[ result → Download merged PDF ]

[ tool-result ad ]

[ privacy ] [ how to merge + private by design ] [ related tools ]
```

The global site header is not rendered on this page. Both chrome rows are sticky as a unit. The left/right ad rails are gone, the uploader is white, and Pages renders real page previews.

## Decisions

- **Dedicated header.** `AppLayout` gained `showHeader` (default `true`). Merge passes `showHeader={false}`, and `ToolWorkbench` renders its own `<header>` with the logo, centred title, and CTA. Footer and consent banner remain.
- **Three-column header grid** (`auto / 1fr / auto`) keeps the title centred between the logo and the CTA at every breakpoint. The old back link and description band are gone; the description stays as an `sr-only` line for context.
- **Toolbar matches the reference.** Files/Pages segmented pill, vertical divider, split `Add files` button, Rotate, Sort, and a right-aligned stat pill on a `var(--background)` band.
- **Clear moved** into the split button's dropdown as `Remove all files`, so the toolbar can stay exact without losing the action.
- **Rotate is present but non-interactive.** Merge reorders whole documents; rotation belongs to Rotate PDF. It carries `aria-disabled`, a title, and a screen-reader explanation rather than pretending to work.
- **Stat shows files + size** (`2 files · 11 MB`), per the approved choice. Page counts are not guessed on file cards.
- **Pages are real.** `pdfjs-dist` renders every page of every selected file, in merge order, from the local `File` objects. Nothing is uploaded until the user presses Merge.
- **Files preview their first page.** Each file card renders page 1 through the same PDF.js pipeline, replacing the generic document placeholder. Encrypted or broken PDFs fall back to a document icon with "No preview".
- **Shared document cache.** A `PdfPreviewProvider` caches each file's loading task by `File` reference, so toggling Files ↔ Pages reuses the parsed document instead of parsing it twice. The provider destroys every task when the page unmounts.
- **Lazy rendering.** PDF.js is dynamically imported only when a preview scrolls into view. Each thumbnail renders when it enters a 200–300px viewport margin via `IntersectionObserver`. Renders are serialised through a queue to avoid blocking the UI.
- **Uploader variant.** `PdfDropzone` gained a `white` variant; the white background wins only when not dragging, so the drag-over state still tints brand-soft.
- **Ads.** `AdRailLayout` was removed from the workbench only. `tool-top` remains above the canvas and `tool-result` below the result. Other tool pages still use `ToolPageShell` and its rails.

## Dependency

- Added `pdfjs-dist@6.5.438`.
- Loaded with a dynamic import, so the initial app chunk is unchanged apart from the new UI code.
- The worker is emitted as a separate Vite asset and wired through `GlobalWorkerOptions.workerSrc` using `?url`.
- This supersedes the PDF-MERGE-001 rule against PDF.js for thumbnails, at the user's explicit request. Previews are client-side only, so the privacy story (no upload until Merge) is unchanged.

## Important files

- `resources/js/layouts/app-layout.tsx` — `showHeader` flag.
- `resources/js/components/tools/tool-workbench.tsx` — dedicated sticky header, toolbar band, no ad rails, bottom ad/supporting slots.
- `resources/js/components/tools/tool-toolbar.tsx` — `ToolSegmentedControl`, `ToolToolbarDivider`, stat pill, split-button-compatible trigger.
- `resources/js/components/tools/pdf/pdf-dropzone.tsx` — `variant="white"`.
- `resources/js/lib/pdf-preview.ts` — lazy PDF.js loader, worker setup, document open/destroy wrapper, serialised page renderer.
- `resources/js/components/tools/pdf/pdf-preview-provider.tsx` — shared per-file document cache and cleanup.
- `resources/js/components/tools/pdf/merge-file-preview.tsx` — lazy first-page thumbnail for Files cards.
- `resources/js/components/tools/pdf/merge-pages-view.tsx` — per-file page grids, loading/error states, shared documents.
- `resources/js/components/tools/pdf/merge-page-thumbnail.tsx` — IntersectionObserver lazy canvas-to-JPEG thumbnail.
- `resources/js/components/tools/pdf/merge-file-card.tsx` — card now hosts the first-page preview.
- `resources/js/pages/tools/pdf/merge.tsx` — Files/Pages state, reference toolbar, split Add files menu, disabled Rotate, white uploader, hidden site header.
- `tests/Feature/ToolWorkbenchTest.php` — chrome, no-rails, preview and result-ad contracts.
- `package.json`, `pnpm-lock.yaml` — new dependency.

## Verification

- `ToolWorkbenchTest` + `FileWorkflowMigrationTest` + `PublicPagesTest`: 30 passed, 263 assertions
- `ToolWorkbenchTest` (Files previews and chrome): 3 passed, 35 assertions
- TypeScript (`npx tsc --noEmit`): passed
- Production build: passed
  - `public/build/assets/pdf-B4mapLJn.js` — 444.96 kB (133.70 kB gzip), lazy chunk
  - `public/build/assets/pdf.worker.min-CIqJB0yW.mjs` — 1,271.91 kB worker asset
  - CSS: 78.53 kB (16.01 kB gzip)
  - App JS: 871.28 kB (237.76 kB gzip)
- Pint: passed
- Full Pest suite: 422 tests, 2,991 assertions — passed
- Build note: existing non-fatal large-chunk advisory remains (now also covers the lazy PDF.js chunk).
- No backend, route, config or data-contract changes.

## Limitations and deviations

- **Rotate is visually present but disabled**, because merge does not rotate pages. It is not a hidden or fake action; the accessible description points to Rotate PDF.
- **Pages is read-only.** Whole-document order is changed in the Files view; page-level editing is out of scope for merge.
- **Files cards show page 1 only**, to keep the grid light while still previewing the document. Full page sets are available in the Pages view.
- Encrypted or structurally broken PDFs show a per-file "Preview unavailable" message; the merge request still performs the authoritative server validation.
- Very large documents render lazily but still require one canvas render per page as the user scrolls; there is no server-side thumbnail cache.
- The site navigation, search and theme toggle are not available on `/pdf/merge` while the dedicated header is active. The logo returns home and the footer keeps the full directory.
- Other tool pages are unchanged and keep their current header and ad rails until they migrate.
