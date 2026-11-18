# UI-FILE-WORKFLOW-001 — Implementation Record

## Delivered

Benchly now carries one original browser `File` from the homepage into Image Convert, Compress Image, Compress PDF, and Word to PDF without a second selection. Those tools present a compact selected-file state, retain their existing configuration and processor, and provide Start Again and Change Action controls after a result.

The original specification remains separately recorded in `UI-FILE-WORKFLOW-001.md`.

## Starting baseline

The mandatory pre-change baseline was green:

- Laravel: **398 tests / 2,433 assertions**
- Browser logic: **146 / 146 passed**
- TypeScript: passed
- Pint: passed
- Production build: passed; 2,589 modules transformed
- Output: CSS 60.35 kB (12.94 kB gzip), JS 825.52 kB (221.64 kB gzip)
- Existing non-fatal Vite chunk-size advisory remained

## Handoff architecture

`resources/js/lib/file-router.ts` remains the single canonical ephemeral store. Its explicit contract contains:

- the original browser `File`
- normalized source format
- the resolver-produced action, including tool, route, operation, and optional output format
- origin: `homepage` or `tool`

`setFileHandoff` creates a handoff and `claimFileHandoff` is the only claim mechanism. Claiming requires the exact route and a destination-declared source-format allowlist. Conversion destinations can also declare an output-format allowlist. A handoff at another route remains available for its intended destination; a handoff targeted to the current route is consumed once and then either accepted or safely discarded if its source/target is invalid.

Successful claim transfers the `File` reference into the tool's local Inertia form state and clears the shared store. A hard refresh therefore shows the normal uploader by design. Browser Back can restore or reset homepage component state naturally, but cannot recreate a consumed handoff; browser Forward consequently cannot replay it.

No file, filename, content, capability, or exact byte count is placed in localStorage, sessionStorage, IndexedDB, cookies, URLs, query strings, Inertia props, Laravel cache, the database, or server storage for navigation. No pre-upload endpoint was introduced.

## Registry-backed Change Action

`FileActionResolver` adds a safe `workflowEnabled` field to its existing manifest. This marks only destinations that can consume this ticket's canonical handoff. `workflowActionGroups` preserves resolver ordering and grouping, filters to those destinations, and excludes the current tool.

`FileActionRecommendations` renders those server-derived alternatives with the shared Radix/shadcn Select. Choosing an alternative creates a new tool-origin handoff using the retained original `File`, then performs normal Inertia navigation. It never uses or promotes a generated result file.

Image Convert and Compress Image can transition between each other without reselecting the image. PDF and DOCX result pages expose the same Change Action control, but truthfully show no alternative when no other compatible destination has been migrated to this handoff contract. Unmigrated tools are not advertised as seamless destinations.

## Shared workflow components

- `FileWorkflowSelectedFile` composes the existing `SelectedFile` component into a compact filename, normalized format, size, Replace, and Remove state. Its file input has a visible keyboard focus treatment.
- `FileWorkflowActions` owns context-specific Start Again and expandable Change Action behavior.
- `FileActionRecommendations` owns reusable alternative-action selection and tool-to-tool handoff creation.
- `SelectedFile` now announces selected-file changes through a polite status region.

No generic processor, universal processing endpoint, global state library, or tool-specific handoff store was added.

## Representative integrations

### Image Convert

- Accepts handed-off JPG/JPEG, PNG, and WebP files.
- Validates optional targets against JPG, PNG, and WebP and rejects same-format targets.
- Preserves the chosen homepage target through authoritative inspection; JPEG/JPG normalization is explicit.
- Direct visits and refreshes show the uploader.
- Replace and Remove clear stale inspection, result, errors, derived source/target state, and preview URLs.
- Existing quality defaults, image inspection, processing, capability download, storage, expiry, and validation remain unchanged.

### Compress Image

- Accepts handed-off JPG/JPEG, PNG, and WebP files.
- Direct visits retain the normal uploader; handoffs use the compact selected-file state.
- Replace and Remove clear stale inspection, result, errors, source state, and preview URLs.
- Existing compression modes, PNG behavior, image limits, processing, download, and expiry remain unchanged.

### Compress PDF

- Accepts only PDF handoffs.
- Direct visits retain the specialized PDF dropzone.
- Existing MuPDF-backed inspection/compression, compression modes, retry level, no-reduction state, private storage, and capability download remain unchanged.

### Word to PDF

- Accepts only DOCX input targeted to PDF.
- Direct visits retain the normal uploader.
- Existing authoritative DOCX validation, LibreOffice processing, private storage, cleanup, and capability download remain unchanged.

## Workflow behavior

- Selected files are shown instead of a redundant large dropzone.
- Replace clears stale file-derived state before validating the new selection.
- Remove and Start Again clear the selected original, inspection, result, errors, and handoff-derived state and restore the uploader.
- Operation-specific processing labels and existing processing locks remain in place; no fake progress was added.
- Existing safe error messages remain recoverable while the original browser `File` remains in tool state.
- Download remains the primary result action and continues using existing capability-authorized routes.
- Existing result metadata and size-saving behavior were preserved; no negative “saved” claim was introduced.
- Change Action always uses the original source file, never the generated result.

## Security and privacy

Client handoff fields remain UX hints only. Every processing path still uses its existing server-side MIME/signature/structure validation, size and dimension/page limits, operation and capability authorization, CSRF protection, rate limits, private temporary storage, retention, and cleanup. No backend validation, processor, storage location, expiry, timeout, rate limit, or download authorization was weakened or replaced.

Workflow analytics add only controlled fields such as normalized source format, destination tool slug, operation, and origin. Files, names, exact sizes, content, paths, metadata, capabilities, raw exceptions, and generated output are excluded. The analytics provider remains deferred/no-op under the existing implementation.

## Homepage regressions

- The homepage remains the existing compact file-first experience.
- The waitlist remains directly after the privacy section, including normalization, validation, idempotent uniqueness, and the existing 5/minute limit.
- The production requirement remains `php artisan migrate` for the existing waitlist migration.
- Desktop ad rails remain **160px**, `top-24`, visible at **2xl** only, with sticky positioning on the rail containers for both empty and filled slots.
- No global header, footer, container, typography, or homepage content redesign was made.

## Important files

- `app/Support/Tools/FileActionResolver.php`
- `app/Http/Controllers/PublicPageController.php`
- `resources/js/lib/file-router.ts`
- `resources/js/lib/analytics.ts`
- `resources/js/components/tools/file-action-recommendations.tsx`
- `resources/js/components/tools/file-workflow-actions.tsx`
- `resources/js/components/tools/file-workflow-selected-file.tsx`
- `resources/js/components/tools/selected-file.tsx`
- `resources/js/components/tools/universal-file-workspace.tsx`
- `resources/js/pages/tools/image/convert.tsx`
- `resources/js/pages/tools/image/compress.tsx`
- `resources/js/pages/tools/pdf/compress.tsx`
- `resources/js/pages/tools/pdf/from-word.tsx`
- `tests/JavaScript/file-router.test.ts`
- `tests/Unit/FileActionResolverTest.php`
- `tests/Feature/PublicPagesTest.php`

## Routes and discovery

The existing public tool GET routes, inspect/process POST routes, capability download routes, waitlist endpoint, robots route, and sitemap route remain registered. Public-page coverage verifies representative props and registry-derived manifests. The full suite keeps SEO, sitemap, ToolRegistry discovery, secure downloads, storage, cleanup, and rate-limit regressions green.

## Final verification

- Focused Laravel workflow/integration coverage: **90 tests / 623 assertions**, passed
- Focused handoff/router browser logic: **7 / 7 passed**
- Full Laravel: **399 tests / 2,461 assertions**, passed in 146.330 seconds
- Full browser logic: **149 / 149 passed**
- TypeScript: passed
- Pint: passed with `--format agent`
- Production build: passed; 2,593 modules transformed
- Output: CSS 60.40 kB (12.95 kB gzip), JS 829.48 kB (223.28 kB gzip)
- Routes: all four representative GET pages and inspect/process endpoints remain registered; 53 non-vendor routes total
- Existing non-fatal Vite chunk-size advisory remains
- New dependencies: none

## Responsive and browser QA

The implementation uses the existing responsive primitives and breakpoints: stacked controls on small screens, expanded layouts from `sm`, and side rails only at `2xl`. Static review covered the ticket viewports' class behavior and confirmed no fixed-width workflow element was introduced.

The Computer Use runtime exposed no browsers or applications, so live interaction, drag/drop, Back/Forward clicking, and screenshot comparison could not be performed in this environment. These remain manual visual-QA items rather than being reported as passed.

## Limitations and deviations

- Memory-only handoff intentionally does not survive a hard refresh.
- Change Action offers only destinations migrated in this ticket. This avoids sending users to tools that would discard the file; broader coverage belongs to `UI-TOOLS-MIGRATION-001`.
- Back/Forward and the listed physical viewport widths are covered by store semantics and responsive code review, not a live browser session, because no browser surface was available.
- Processing retry continues through each tool's existing configuration/action controls; no generic retry state machine was introduced.
- Generic result chaining and “Continue with result” were not implemented.
- `UI-TOOLS-MIGRATION-001` was not started.
