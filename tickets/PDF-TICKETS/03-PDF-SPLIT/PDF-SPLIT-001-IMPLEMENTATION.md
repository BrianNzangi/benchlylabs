# PDF-SPLIT-001 — Implementation

## Status

Implemented on 2026-10-04.

## Delivered workflow

- `GET /pdf/split` renders a dedicated responsive Inertia interface.
- `POST /pdf/split/inspect` validates and inspects one PDF, stores it privately, and returns safe source metadata plus an opaque processing capability.
- `POST /pdf/split/process` authorizes the inspected operation without re-uploading the source and supports Extract pages, Split by ranges, and Every page.
- Both processing endpoints use the existing `tools` rate limiter.
- The UI includes a single-file dropzone, real upload progress, inspected source metadata, accessible mode controls, extract syntax guidance, add/remove range rows, output-count warnings, processing state, result lists, Download all, individual downloads, source replacement, and full reset.

## Architecture and security

- Reused `ValidPdf`, `PdfInspector`, `ToolOperation`, `ToolOperationManager`, `PdfOutputValidator`, `QpdfProcessor`, cleanup scheduling, private storage, and capability downloads.
- Added an inspected operation state. The active `.processing` marker is removed while awaiting user input and restored only when Stage 2 starts.
- Stage 2 requires a random 64-character capability whose hash alone is stored in operation metadata. UUID knowledge is insufficient.
- Invalid selections do not consume the capability, allowing the user to correct input. Once processing starts, the capability is removed to prevent replay.
- `PdfPageSelection` accepts only positive page numbers, commas, whitespace, and forward ranges. It expands to integers, rejects reversed/out-of-bounds ranges, and deduplicates overlapping Extract selections while preserving first occurrence order.
- Raw page syntax is never passed to qpdf. `QpdfProcessor::extractPages()` accepts only normalized positive integers and uses structured process arguments.
- All physical outputs use server-controlled names. Range outputs may overlap independently.
- Every generated PDF is structurally inspected and must have the expected page count. Any processing or integrity failure removes the complete operation and exposes no partial output.
- Multi-output operations create `split-pdf.zip` with server-controlled flat entry names. The archive is reopened and its entry count is verified.
- The existing download architecture now supports allow-listed operation output IDs. Paths remain server metadata, arbitrary filenames cannot be resolved, and PDF/ZIP downloads preserve `private, no-store` and `nosniff` headers.
- No database persistence, authentication, queues, Redis, R2, PDF.js, OCR, or additional PDF engine was introduced.

## Safe response shapes

Inspection returns only operation ID, processing capability, display filename, file size, page count, and expiration. Processing returns result filenames, sizes, page counts, capability URLs, aggregate size, and expiration. Filesystem paths, hashes, qpdf commands, and raw diagnostics are never returned.

## Configuration

```dotenv
PDF_SPLIT_MAX_OUTPUTS=50
```

Existing upload, TTL, qpdf binary, and process timeout settings remain authoritative. Production requires the PHP ZIP extension.

## Important files

- `app/Actions/Tools/Pdf/InspectPdfForSplit.php`
- `app/Actions/Tools/Pdf/SplitPdf.php`
- `app/Services/Pdf/PdfPageSelection.php`
- `app/Http/Requests/Tools/Pdf/InspectSplitPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/ProcessSplitPdfRequest.php`
- `app/Http/Controllers/Tools/Pdf/SplitPdfInspectionController.php`
- `app/Http/Controllers/Tools/Pdf/SplitPdfController.php`
- `resources/js/pages/tools/pdf/split.tsx`

## Verification

- PHP ZIP extension: enabled.
- qpdf: 12.4.2.
- Real disposable four-page PDF:
  - Extract pages 1 and 3 produced a two-page PDF.
  - Ranges 1–2 and 3–4 each produced two-page PDFs.
  - Every-page mode produced four one-page PDFs.
  - ZIP verification found the expected two entries.
- Focused parser, authorization, endpoint, qpdf argument, ZIP, and download tests passed.
- Full Pest suite: 65 tests, 262 assertions passed.
- Laravel Pint passed and formatted the changed PHP files.
- TypeScript `--noEmit` passed.
- Vite production build passed.
- Automated browser-control surfaces were unavailable, so final interactive desktop/mobile visual verification remains a manual check at `/pdf/split`.

## Scope notes

Visual page previews and thumbnails are intentionally absent because the specification explicitly excludes PDF.js and graphical page selection. Individual results are shown as a compact accessible list for up to the configured 50-output maximum. An inspected operation abandoned through source replacement remains private and is removed by TTL cleanup.

## UI workflow alignment (2026-12-27)

Refactored `resources/js/pages/tools/pdf/split.tsx` to match the shared single-file workflow established by Compress PDF and Merge PDF:

- The inspected workspace now uses the shared `UploadedDocumentTable` plus a hero `FileDropZone` with `Add files` and `drop or paste a file here`, replacing the isolated preview card.
- The workspace header uses the selected filename as its title during the task, matching Compress PDF.
- Split mode cards now use the radio variant and render their option descriptions (Extract pages, Split by ranges, Every page).
- Extract and range inputs use consistent focus styling, labelled From/To columns, a hoverable remove-range action, and a bordered full-width Add range button.
- Sidebar actions follow the shared `hasUpload` flow: Replace and New task become available while inspection is in progress, and upload-processing state disables submission.
- Cancel/close clears stale errors, reset clears the native file input, and inspection emits `tool_started`/`tool_failed` analytics matching the compression tool.
- Added source-contract assertions in `tests/Feature/ToolRolloutTest.php` for the shared workspace and radio mode card surfaces.

Verification on 2026-12-27:

- `pnpm run build` passed.
- `php artisan test --compact tests/Feature/ToolRolloutTest.php tests/Feature/ToolInlineWorkspaceTest.php tests/Feature/ToolWorkbenchTest.php` passed (37 tests, 1087 assertions).
- `tests/Feature/Http/Controllers/Tools/Pdf/SplitPdfTest.php` passed.
- Headless Chrome verified `/pdf/split`: inspected upload state shows the uploaded document table, hero drop zone, radio modes with descriptions, and enabled/disabled submit states; Every page split produced two page PDFs with the multi-file result workspace, Download all, result actions, and continuation links.
- `pnpm exec tsc --noEmit` still reports only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`.

## Merge-style page and cut editor (2026-12-27)

Replaced the inspected split workspace with a Merge-style page editor (superseding the earlier UploadedDocumentTable/FileDropZone inspected layout):

- Each remaining page renders as a real PDF.js thumbnail card with a `Part N` badge, checkbox selection control, per-page delete action, preview modal, and page footer.
- Cuts sit between adjacent cards with a dashed connector when active and a solid brand connector plus filled scissors control when cut. Clicking the scissors splits or merges the adjacent parts.
- Floating `SplitToolbar` provides `Delete selected pages`, `Deselect all pages`, `Put every page on its own file`, `Remove every cut`, Undo, Redo, Zoom out, and Zoom in with a live selected-page badge.
- Deleting pages removes them from all parts, removes empty parts, and refuses to remove the final remaining page. Undo/redo snapshots parts after cuts, splits, merges, and deletions.
- Sidebar now contains an `Output file name` section matching Merge PDF, defaulting to `split`, with helper copy explaining part numbering and ZIP packaging.
- Backend split processing adds an explicit `parts` mode (`list<list<int>>`) and optional `output_name` validation. Single-part output downloads as `<name>.pdf`; multiple parts download as `<name>-part-1.pdf`, `<name>-part-2.pdf`, etc., packaged in `<name>.zip`. Legacy `extract`, `ranges`, and `every` modes remain supported.
- Server rejects empty parts, out-of-range pages, duplicate pages across parts, blank part output names, and output counts above `PDF_SPLIT_MAX_OUTPUTS`.
- `PdfDocumentPreview` accepts an optional `initialPage` so card previews open on the selected page.

Important files added or updated:

- `resources/js/pages/tools/pdf/split.tsx`
- `resources/js/components/tools/pdf/split-toolbar.tsx`
- `resources/js/components/tools/pdf/split-page-editor.tsx`
- `resources/js/components/tools/pdf/split-page-card.tsx`
- `resources/js/components/tools/pdf/pdf-document-preview.tsx`
- `app/Actions/Tools/Pdf/SplitPdf.php`
- `app/Http/Requests/Tools/Pdf/ProcessSplitPdfRequest.php`
- `app/Http/Controllers/Tools/Pdf/SplitPdfController.php`
- `tests/Feature/Http/Controllers/Tools/Pdf/SplitPdfTest.php`
- `tests/Feature/ToolRolloutTest.php`

Verification on 2026-12-27:

- `pnpm run build` passed.
- Focused Pest run: 46 tests, 1177 assertions passed covering split controller/action/request behavior, source contracts, workbench, and inline workspace.
- Laravel Pint passed.
- Headless Chrome verified `/pdf/split`: select/deselect pages, add/remove cuts, split every page, remove every cut, undo/redo, delete selected pages, output name `quarterly report`, and result ZIP-friendly part files `quarterly-report-part-1.pdf` and `quarterly-report-part-2.pdf` with Download all.
- `pnpm exec tsc --noEmit` still reports only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`.

Scope note: the original PDF-SPLIT-001 note about visual previews being absent is superseded by this editor revision; pages are now rendered locally with the existing PDF.js provider and no extra dependency.

## Sidebar tabbed split modes (2026-12-27)

Added an accessible tabbed mode chooser to the split sidebar while keeping the merge-style page/cut workspace:

- New `SplitModeTabs` component renders `Extract pages`, `Split by ranges`, and `Every page` as `role="tab"` controls in a `tablist`, with a `tabpanel` below each.
- Extract pages exposes the `Pages to extract` field with range syntax guidance, live selected-page count, and output summary. Editing the selection updates the editor parts and page cards.
- Split by ranges exposes labelled `From`/`To` rows, remove-range actions, `Add range`, bounds validation, overlap validation, and a live output count. Overlapping ranges are blocked before submission.
- Every page shows the every-page notice and output count with the configured `PDF_SPLIT_MAX_OUTPUTS` warning.
- The editor toolbar, cuts, page deletion, undo/redo, and page selection continue to stay in sync with the sidebar mode and fields. Deleting/cutting pages derives the matching extract/ranges/every state where representable.
- `Output file name` remains below the mode section.
- Refined the tab chooser into scannable icon tiles: `Extract pages` (FileOutput), `Split by ranges` (Scissors), and `Every page` (Files), with an active brand check badge, ring/border treatment, and muted inactive tiles. Range rows now show numbered `Range N` cards with segmented `From`/`To` inputs like the reference design, and the Extract input uses a segmented `Pages` prefix.

Verification on 2026-12-27:

- `pnpm run build` passed.
- Focused Pest run: 46 tests, 1197 assertions passed.
- Headless Chrome verified tab switching, `Pages to extract` updates and single-page extraction result (`split.pdf`), range add/edit/overlap validation, and Every page output state.
- `pnpm exec tsc --noEmit` still reports only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`.

## Keep editing re-inspection fix and sidebar copy cleanup (2026-12-27)

- Removed the sidebar subtitle `Choose one page selection method.`
- Fixed `Keep editing` after a completed split: the old one-time processing capability was already consumed by the server, so a second split returned `This processing session is invalid or has expired.` Choosing Keep editing now re-inspects the original local file to obtain a fresh operation capability while preserving the user's split mode, selection/ranges, parts, zoom, undo stack, and output file name via the `preserveOnInspect` ref.
- If the local source file is unavailable, Keep editing safely falls back to the upload screen instead of submitting an expired session.
- Browser verification: first split produced `first-pass.pdf`, Keep editing restored the editor with selection `2` and output name `first pass` preserved, and a second submit produced `second-pass.pdf` with no session error.
- Focused tests pass (24 tests, 504 assertions after this fix); build passed.

## Results screen action cleanup (2026-12-27)

- Removed the `FileWorkflowActions` block from Split PDF's result surface, which removes the `Split another PDF` and `Change action` buttons on the results screen.
- Kept `Keep editing`, `New task`, `Delete my files`, `Download all`/`Download PDF`, and the `Continue to...` app links.
- Updated `FileWorkflowMigrationTest` and `ToolRolloutTest` source contracts for Split PDF (and removed the stale Compress PDF expectation from that single-file workflow assertion).
- Focused Pest run passed: 29 tests, 722 assertions; build passed; `tsc --noEmit` only reports the pre-existing `Referral.path` errors.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
