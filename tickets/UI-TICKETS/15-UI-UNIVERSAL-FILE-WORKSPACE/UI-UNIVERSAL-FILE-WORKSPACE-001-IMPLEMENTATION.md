# UI-UNIVERSAL-FILE-WORKSPACE-001 — Implementation Record

## 1. Final UX changes

**Empty state.** `FileDropZone` now receives a supporting description and a format hint. The
homepage shows “Drop a file to get started”, the upload guidance, the "Choose file" action, the
supported-format hint, and a secondary “Browse all tools” link to `/pdf`. Drag-and-drop, the
hidden file input, keyboard access and the existing responsive size are preserved. Single-file
drops still show an inline `role="alert"` message.

**Uploaded-file state.** The dropdown and single-row layout were replaced with three sections:

1. **File summary** — status heading and pill (`Checking` with a spinner, `Ready`, or
   `Needs attention`), format icon, truncated filename with a `title`, detected format label
   (`PDF document`, `JPG image`, `Word document`), formatted size, Replace file and Remove file.
2. **Action discovery** — “What would you like to do with your PDF?” (format-aware noun) and
   “Choose an action to continue.”, followed by selectable action cards with icon, label,
   description, selected ring, check icon and `aria-pressed`. A full-width
   “View all compatible actions (n)” control reveals the manifest-grouped catalogue.
3. **Continue footer** — a static card with “Select an action to continue.” before selection and
   “<Action> selected” afterwards. The button is disabled until selection and reads
   `Continue to <label>`.

No action is auto-selected. The Continue footer is not sticky, so it cannot obscure the ad rail,
`HowItWorks`, or the footer on mobile; the button is full width on small screens.

## 2. Files modified

- `resources/js/components/tools/universal-file-workspace.tsx` — rebuilt.
- `resources/js/components/tools/file-drop-zone.tsx` — optional `description`/`hint` props; clears
  the input value after a selection so the same file can be chosen again.
- `resources/js/lib/analytics.ts` — added the `universal_action_selected` event name.
- `resources/js/lib/file-action-presentation.ts` — new presentation helpers.
- `tests/JavaScript/file-action-presentation.test.ts` — new tests.

No backend routes, controllers, services, manifest shape, file-router behaviour or dependencies
were changed. `FileToolWorkspace` remains the surrounding workspace.

## 3. Components created or updated

- Updated `UniversalFileWorkspace`.
- Updated `FileDropZone` with two optional, backwards-compatible props.
- New local (non-exported) `FileSummary`, `ActionCard`, `ActionDiscovery` and `ContinueBar`
  components inside `universal-file-workspace.tsx`.
- New `file-action-presentation` module, consumed by the workspace and the Node tests.
- Reused existing `ToolIcon` for card icons.

## 4. Action-card presentation logic

- **Icons** come from the manifest's authoritative `icon` field through the existing central
  `ToolIcon` mapping, so each tool keeps its own Lucide icon. File-summary icons are a small
  format map (`pdf → FileText`, `jpg → FileImage`, `docx → FileType2`).
- **Descriptions** are not present in the manifest. `actionDescription()` resolves a curated
  `toolId` description first, then an `operation` fallback, then `Open this tool`. No description
  is inferred from user-controlled strings and no backend metadata was changed.
- **Selection** uses the existing `actionKey()` helper (`toolId:outputFormat`) as the only
  identifier. Cards are semantic `<button type="button" aria-pressed>` elements inside a labelled
  `<section>`. Selected cards show a ring, a tinted surface, a check icon and visually hidden
  “Selected” text.

## 5. How the six-action initial display is determined

`planInitialActions(groups)` flattens `recommendation.groups` in manifest order and takes the first
`INITIAL_ACTION_LIMIT` (6) actions. Because the server sorts actions by priority within each
group and orders groups as Recommended, Convert to, Optimize, Edit, Security, Intelligence, the
initial grid is deterministic and contains no invented ranking. The helper also returns the total
and `hasMore`.

## 6. How full action expansion works

When `total > 6`, a toggle with `aria-expanded` and `aria-controls="universal-action-catalogue"`
offers “View all compatible actions (n)”. Expanded rendering maps the original
`recommendation.groups`, preserving each group label, and renders every action once. The
collapsed flat grid is replaced, not duplicated, so no action appears twice. Selection is stored
independently in `selectedActionKey`, so it survives expanding and collapsing. The control becomes
“Show fewer actions”. Files with six or fewer actions never see the control.

## 7. File detection and race protection

The existing flow is unchanged: select → `detectSupportedFile()` → manifest lookup →
recommendation → action → `setFileHandoff()` → `router.visit()`.

- A `detectionGeneration` ref increments on every choose/replace/remove. After the awaited
  detection, a result is applied only if its generation is still current; stale results return
  without touching state. Removal also invalidates in-flight detection and clears `checking`, so a
  late result cannot resurrect a removed file.
- Read failures (rejected `arrayBuffer`) are caught and surfaced as an inline alert without
  leaving the component stuck in the checking state.
- Replace resets recommendation, selection, catalogue expansion, errors and the handoff guard
  before starting detection.
- `handoffStarted` ref plus `handingOff` state prevent duplicate `go()` calls.
- Detection state is rendered as: idle (no file), checking, ready with recommendation, or inline
  error (no recommendation, no actions, disabled/absent Continue).

## 8. Analytics changes

No existing event or property changed. `universal_file_detected`,
`universal_file_unsupported`, `universal_file_removed` and `universal_handoff_started` keep their
original payloads.

Added `universal_action_selected`, fired only when the selected key actually changes, with
`file_type`, `operation`, `tool_slug` and `output_format` (`same` when null). No filename, size,
contents, hash, path or URL is included. No events are emitted on render.

## 9. Privacy and security confirmation

- File data remains in React state only; the handoff is still the existing module-memory store.
- No `localStorage`, `sessionStorage`, `indexedDB`, cookies, query parameters, Inertia props,
  history or logging of filenames/contents were added.
- No file bytes are sent to analytics.
- Existing temporary processing/download contracts were untouched.

## 10. Automated test results

Command: `node --test tests/JavaScript/*.test.ts`

- **27 tests passed, 0 failed** (23 existing + 4 new).
- New tests cover the six-action limit/order, no expansion at exactly six, full-catalogue ordering
  without duplicates, and curated/operation/generic description fallbacks.

Commands: `php artisan test --compact --filter=HomepageRefinement` and
`php artisan test --compact tests/Feature/PublicPagesTest.php`

- Homepage refinement: **5 passed, 24 assertions**.
- Public pages (includes the homepage route): **25 passed, 161 assertions**.

## 11. TypeScript results

Command: `npx tsc --noEmit`

- No errors in any touched file.
- The repository still reports two **pre-existing, unrelated** errors:
  `resources/js/pages/admin/ai-visibility.tsx(92,89)` and `(93,88)` — `Property 'path' does not
  exist on type 'Referral'`. Both were present before this ticket and were left untouched per the
  scope stop conditions.

## 12. Production build results

Command: `pnpm run build`

- Client and SSR builds succeeded (`✓ built`), including the homepage SSR entry.
- Homepage SSR asset: `bootstrap/ssr/assets/home-DvsCmY3E.js` — 30.56 kB (7.97 kB gzip).

## 13. Visual QA results

Not executed automatically. This repository has no browser automation or screenshot tooling, and
the dev server renders an empty Inertia app shell (client-side rendering), so representative
screenshots of the ten states could not be captured. The user chose to verify interactions and
visual states manually. Layout was reviewed statically against the existing homepage surfaces and
brand tokens; no horizontal-overflow-prone fixed widths were introduced (`max-w-4xl`, responsive
grids, truncation and wrapping are used throughout).

## 14. Known limitations / deviations

- Component interaction (card selection, drag/drop, replacement races) is covered by code review
  and the user's manual testing rather than a DOM test runner; none is installed, and the ticket
  prohibited adding a framework.
- Action descriptions are presentation-only because the manifest carries labels/icons but no
  descriptions; the authoritative manifest was intentionally not modified.
- The pre-existing working-tree removal of the “Files stay in your browser…” footnote was retained
  rather than restored, since it was unrelated user work already present before this ticket.
- Unrequested polish intentionally not added: action search, multi-file queues, sticky mobile bar,
  backend description fields.

## 15. Follow-up revisions

Approved follow-up requested after the first pass:

### Empty state

- Replaced the Lucide upload cloud with `public/images/upload-file.png` through a new optional
  `media` slot on `FileDropZone` (`alt=""`, decorative).
- Removed the “Drop a file to get started” heading and “Upload a PDF, JPG, or Word document…”
  supporting copy, leaving the illustration as the visual anchor.
- Primary action renamed to “Upload your file” with an upload icon on its left.
- Added the line “or drop or paste a file” below the primary action; removed
  “Supported formats: PDF, JPG, JPEG and DOCX.”
- Implemented clipboard paste of files while the empty state is visible. The listener ignores paste
  events inside inputs, textareas, selects and contenteditable elements, then feeds
  `clipboardData.files` through the existing detector. Unsupported pasted formats still receive the
  normal error.
- Cloud storage providers (Google Drive, OneDrive, Dropbox) were intentionally **not** added in
  this iteration.

### Compact selection and Continue

- Action cards now use a compact horizontal layout (icon tile, label, one-line description) and are
  roughly 60–70 px tall.
- Grid is two columns on mobile/tablet and three on desktop, so the six initial actions occupy two
  rows at desktop widths.
- The Continue footer (selection summary + contextual button) moved **inside** the same white action
  card as a `border-t` footer. The separate `ContinueBar` card was removed.
- Heading and spacing were tightened; the expanded catalogue still uses the manifest group labels.

### Handoff bug fix

Root cause confirmed: `claimFileHandoff()` rejects an action with an output format unless the
destination declares that format in `acceptedTargets`. The two conversion destinations omitted it:

| Action | Destination | Before | Fix |
| --- | --- | --- | --- |
| Convert to JPG | `pages/tools/pdf/to-jpg.tsx` | rejected | added `acceptedTargets={['jpg']}` |
| Convert to DOCX | `pages/tools/pdf/to-word.tsx` | rejected | added `acceptedTargets={['docx']}` |

Same-format actions and JPG/Word→PDF already declared the required formats and were unaffected.
Every page continues to use the existing `FileWorkflowHandoff`/`claimFileHandoff` contract; the
file-router architecture, privacy model and analytics were not changed.

Added `tests/Feature/UniversalFileHandoffTest.php`, which loads the real `FileActionResolver`
manifest and verifies that every selectable action’s destination page declares the matching source
format and, for conversions, output target. This covers all 15 currently selectable tools and will
fail if a future destination forgets its contract.

### Follow-up verification

- `php artisan test --compact tests/Feature/UniversalFileHandoffTest.php` → **1 passed**.
- `node --test tests/JavaScript/*.test.ts` → **27 passed**.
- `php artisan test --compact --filter=HomepageRefinement` → **5 passed, 25 assertions**.
- `php artisan test --compact tests/Feature/PublicPagesTest.php` → **25 passed, 161 assertions**.
- `vendor/bin/pint tests/Feature/UniversalFileHandoffTest.php --format agent` → passed.
- `npx tsc --noEmit` → no errors in touched files; only the two pre-existing unrelated
  `ai-visibility.tsx` errors remain.
- `pnpm run build` → success; homepage SSR asset 31.50 kB (8.30 kB gzip).

### Handoff limitation

The handoff remains memory-only and survives Inertia SPA navigation. A hard reload, a new tab, or a
dev-time Inertia asset-version mismatch reload cannot preserve the `File` without violating the
privacy rules (no localStorage/sessionStorage/IndexedDB). If the file is missing after a hard
reload, reload the homepage and repeat the flow; the tool pages themselves were not at fault for
same-format actions.

