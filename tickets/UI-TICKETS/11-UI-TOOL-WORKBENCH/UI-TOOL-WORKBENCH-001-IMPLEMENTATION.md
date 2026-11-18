# UI-TOOL-WORKBENCH-001 Implementation Record

## Outcome

`/pdf/merge` now uses a two-tier workbench instead of the boxed hero + vertical list:

```text
[ Site header ]

[ Tool header band ]
  ← All PDF tools
  Merge PDF
  Combine PDFs in the exact order you choose…
                                              [ Merge PDFs ]

[ Sticky tool toolbar ]
  [+ Add files] [Sort ▾] [Clear]       2 files · 11 MB

[ tool-top ad ]

[ Light canvas ]
  MERGE ORDER
  Press and move your files to rearrange them in the order you need.
  [ 1 · card ] [ 2 · card ] [ + Add more files ]

[ errors / upload progress ]

[ Result card → Download merged PDF / Merge more PDFs ]

[ tool-result ad ]

[ Privacy note ] [ How to merge + Private by design ] [ Related tools ]
```

The empty state keeps the existing keyboard-accessible `PdfDropzone`. Once at least one file exists, the canvas switches to a wrapping card grid with a dashed "Add more files" tile, mirroring the reference while remaining usable with up to 20 files.

## Decisions

- **No thumbnails.** PDF-MERGE-001 explicitly forbids PDF.js for previews. Each card uses a document placeholder with a PDF badge, the filename in a brand-tinted pill, and the file size.
- **No per-file page counts.** The client cannot know them without parsing or a new inspect endpoint. Page count appears only in the merge result, as the ticket requires.
- **Cards, not rows.** The grid wraps and centres like the reference at 2–3 files and degrades into a stacked list on mobile. Cards are `w-full sm:w-60`; the add tile stretches to the row height.
- **Two reorder paths.** HTML5 drag on the card plus explicit earlier/later buttons with accessible names. A visually hidden `aria-live` region announces adds, moves, removals, clears and sorts.
- **Toolbar scope.** Add files, Sort (name A–Z/Z–A, size smallest/largest), Clear, and `{n} files · {total}`. The reference's `Files | Pages` toggle and `Rotate` were deliberately omitted: merge reorders whole documents and has no page previews, and rotation belongs to Rotate PDF.
- **Sticky toolbar.** The toolbar sticks at `top-16` under the 64px site header. The title band scrolls away.
- **One dominant action.** The header CTA is the only desktop submit button; a `sm:hidden` duplicate sits at the bottom of the canvas for mobile. On success both disappear so the result's download button is the only primary action. The toolbar is hidden in the result state.
- **Drop anywhere.** Files dropped on the canvas are added; card reorder drops are distinguished by an empty `text/plain` payload.
- **Ads.** `tool-result` now renders at the bottom of the workbench, after the canvas/result and before privacy/supporting content. `tool-top` remains above the canvas, separated from the dropzone. `content-inline` moved out of the interactive workspace into the supporting content so it cannot shift the active interaction.

## Data and behaviour

- File limits continue to come from the server (`limits.minFiles`, `maxFiles`, `maxFileSizeBytes`, `maxOperationSizeBytes`, `ttlMinutes`).
- Client validation messages are unchanged.
- Sorting and reordering only mutate `form.data.files`, which is what `form.post('/pdf/merge', {forceFormData: true})` submits, so the displayed order is authoritative.
- Duplicate files remain allowed.
- The homepage handoff still claims one file; the page now clearly prompts for the second file ("Add at least one more PDF to continue.").
- No backend, route, config, or data-contract changes.

## Important files

- `resources/js/pages/tools/pdf/merge.tsx` — rewritten workbench page: toolbar state, sorting, announcements, shared submit button, bottom ad, related tools.
- `resources/js/components/tools/tool-workbench.tsx` — new shared layout: header band, sticky toolbar, canvas band with ad rails, bottom ad/privacy/supporting/related slots.
- `resources/js/components/tools/tool-toolbar.tsx` — new `ToolToolbar`, `ToolToolbarButton` (forwardRef for Radix triggers), `ToolToolbarStat`.
- `resources/js/components/tools/pdf/merge-file-card.tsx` — order badge, document placeholder, filename, size, drag + move/remove controls.
- `resources/js/components/tools/pdf/merge-file-grid.tsx` — wrapping card grid with the add-more tile.
- `tests/Feature/ToolWorkbenchTest.php` — guards the merge workbench controls, shared layout, result ad, and the no-thumbnail/no-fake-count rule.
- `tests/Feature/FileWorkflowMigrationTest.php` — accepts `ToolWorkbench` for Merge while the remaining tools still use `ToolPageShell`.

## Testing and verification

- `ToolWorkbenchTest`: 3 passed, 18 assertions
- `FileWorkflowMigrationTest` + `ToolWorkbenchTest`: 7 passed, 99 assertions
- Layout regression set (`ToolWorkbenchTest`, `PublicPagesTest`, `FoundationConfigurationTest`): 30 passed, 207 assertions
- Full Pest suite: 422 tests, 2,974 assertions — passed
- TypeScript (`npx tsc --noEmit`): passed
- Production build: passed
- CSS: 77.56 kB (15.88 kB gzip)
- JavaScript: 860.63 kB (234.07 kB gzip)
- Pint: passed
- Existing PDF-MERGE behaviour tests untouched and green.
- Build note: existing non-fatal large-chunk advisory remains.
- New dependencies: none.

## Limitations and deviations

- Page thumbnails and pre-merge page counts are intentionally absent (PDF-MERGE-001 restrictions).
- There is no JavaScript test runner in the project, so drag/sort/clear behaviour was verified by static review and TypeScript rather than component tests. PHP feature tests cover source contracts only.
- `resources/js/components/tools/pdf/selected-pdf-list.tsx` is no longer imported by Merge PDF. It was left in place rather than deleted.
- The merge page now renders a "Related tools" section, which the controller already supplied but the page previously ignored. This is additive and does not change tool metadata.
- Other tool pages still use `ToolPageShell`; they migrate in follow-up passes by design.
