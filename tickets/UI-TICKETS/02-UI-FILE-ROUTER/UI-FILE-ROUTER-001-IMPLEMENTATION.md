# UI-FILE-ROUTER-001 — Implementation Record

## Delivered

The homepage now starts with a single-file universal workspace. It performs bounded local detection, uses a server-provided capability manifest derived from operational `ToolRegistry` entries, groups compatible actions, excludes same-format conversions and unsupported tools, and navigates to existing tool routes.

No universal processing or upload endpoint was introduced. Recommendation does not transmit file bytes, names, MIME values, hashes, document content, pixels, or metadata.

## Architecture

- `FileActionResolver` is the canonical compatibility/resolution layer adjacent to `ToolRegistry`.
- The homepage receives a safe, cacheable capability manifest through its initial Inertia props; no resolver network request is needed.
- `UniversalFileWorkspace` owns selection, bounded inspection, recommendation rendering, reset, errors, and handoff initiation.
- `file-router.ts` owns normalization, detection, size buckets, and the module-memory handoff.
- Existing destination tools remain authoritative for validation and processing.

## Supported inputs and resolution

- PDF, JPEG/JPG, PNG, and WebP use a maximum 16-byte header read and recognized magic signatures.
- Strong recognized signatures take precedence over MIME and extension.
- Signature-detectable formats with missing/contradictory signatures are rejected rather than routed from their filename.
- DOCX uses the matching standard MIME plus `.docx` extension as recommendation guidance only; Word-to-PDF performs authoritative validation.
- Legacy `.doc` is not advertised because the current implementation supports DOCX only.
- JPEG is normalized to `jpg`.

## Recommendations

- PDF: PDF to JPG, PDF to Word, Compress, OCR, Split, Rotate, Delete Pages, Extract Pages, Add Page Numbers, Watermark, Protect, and Unlock.
- Merge PDF is excluded because the router is single-file and no add-more-files handoff exists yet.
- Unlock is shown for all PDFs; the destination tool determines whether unlocking applies.
- Images: valid non-identical image conversion targets plus Compress, Resize, and Crop.
- JPG also offers JPG to PDF.
- DOCX offers Word to PDF only.
- Unfinished metadata and other roadmap tools are not exposed.

## Handoff

The selected `File`, normalized type, action, and optional target format are held in module memory only. Nothing is serialized into URLs, Inertia props, localStorage, sessionStorage, IndexedDB, cookies, or server storage. Image Convert consumes the handed-off file and preselects the chosen output format. A hard refresh intentionally loses the handoff and returns the tool to its normal Choose File state.

The store consumes a handoff only on its exact destination route and then clears it. Direct tool URLs continue to work unchanged.

## Privacy and analytics

Events contain only normalized file type/category, operation, selected output, tool id, processing mode, error category, and a coarse size bucket. Filenames, exact byte sizes, raw MIME, content, hashes, metadata, paths, capabilities, and exceptions are excluded.

## UI and accessibility

- The uploader is the first homepage action, ahead of tool discovery.
- It reuses `SiteContainer`, `AdSlot`, `AdRailLayout`, `FileToolWorkspace`, `FileDropZone`, and `SelectedFile`.
- After detection, the workspace collapses into a compact file row instead of rendering every recommendation as a card grid. The row shows the filename and size, a grouped Action selector, a remove control, and one prominent Continue action. Replace File remains directly accessible above the row.
- Recommendation groups remain present as native `optgroup` labels, preserving the resolver's Convert, Optimize, Edit, Security, Other, and Recommended structure without making the page vertically bulky.
- Top advertising remains above the workspace; side rails remain 2xl-only.
- Keyboard file selection, labelled input, live checking status, alert errors, semantic recommendation groups, visible focus, remove/replace recovery, and single-file enforcement are provided.
- Multiple files produce a controlled error and are not silently truncated.

## Verification

- Canonical starting baseline: **391 Laravel tests / 2,396 assertions; 142 browser tests**
- New baseline: **393 Laravel tests / 2,414 assertions**, all passing in 135.115 seconds
- Focused Laravel: **8 tests / 84 assertions**
- Browser logic: **146 / 146 passed**
- Universal router browser logic: **4 / 4 passed**
- TypeScript: passed
- Production build: passed; 2,520 modules transformed
- Output: CSS 55.48 kB (12.18 kB gzip), JS 728.37 kB (188.81 kB gzip)
- Pint: passed with `--format agent`
- Existing non-fatal bundle-size advisory remains
- Routes, direct tool pages, ToolRegistry discovery, sitemap, SEO, processing endpoints, private storage, cleanup, capabilities, and rate limits remain green
- Dependency: none added

### Compact post-upload refinement

Following visual feedback, the post-upload layout was refined and reverified:

- TypeScript: passed
- Universal router browser logic: **4 / 4 passed**
- Production build: passed; 2,519 modules transformed
- Updated output: CSS 55.93 kB (12.26 kB gzip), JS 729.41 kB (189.02 kB gzip)

### Shared shadcn dropdown refinement

Following approval, `@radix-ui/react-select` 2.3.8 was added and a reusable shadcn-style Select primitive was introduced at `resources/js/components/ui/select.tsx`.

- The universal action selector uses the full Radix-backed Select with accessible grouped recommendations.
- Existing tool dropdowns now pass through the shared `NativeSelect` fallback, preserving their existing native form event contracts while standardizing sizing, typography, borders, focus rings, disabled states, and visual treatment.
- Raw native selects remain isolated to the shared primitive; individual pages no longer style dropdowns independently.
- TypeScript: passed
- Production build: passed; 2,587 modules transformed
- Updated output: CSS 58.00 kB (12.60 kB gzip), JS 818.28 kB (219.17 kB gzip)
- The existing non-fatal chunk-size advisory remains.

### Homepage copy and advertisement visibility refinement

- The three-part hero copy was reduced to `Start with a file` and one short supporting sentence so the uploader reaches the viewport sooner.
- Configured advertisement placements now retain a clearly labelled neutral placeholder when the provider is disabled. This makes the intended top and 2xl side-rail layout visible during development without injecting provider markup or resembling a tool action.
- The `data-ad-enabled` attribute distinguishes reserved placeholders from active-provider placements.
- TypeScript: passed
- Production build: passed; 2,587 modules transformed

## Browser QA

The computer-use runtime exposed no browser or application surface during the preceding foundation verification. No live viewport or drag/drop session was available for this delivery.

- Browser interaction QA: **pending**
- Browser visual QA: **pending**
- Screenshot comparison: **not captured**

## Limitations

- Ephemeral handoff cannot survive a hard refresh by design.
- The handoff consumer currently initializes Image Convert, including target-format selection. The module-memory foundation supports the remaining file tools; their full unified workflow adoption belongs to `UI-FILE-WORKFLOW-001`.
- No universal processing endpoint, generic converter, MIME recommendation request, account, pricing gate, or file persistence was added.
- `UI-FILE-WORKFLOW-001` was not started.

### Homepage waitlist and sticky rail refinement

- Empty and provider-filled desktop rail placements now share the same sticky behavior. Sticky positioning lives on each 160px grid rail rather than inside a height-constrained ad wrapper.
- A responsive waitlist signup appears immediately after the file-control/privacy content.
- Waitlist submissions use a dedicated rate-limited POST endpoint, normalize email casing and surrounding whitespace, validate email input, and store one unique row per address.
- Repeat submissions are intentionally idempotent and receive the same success experience.
- No external email provider, tracking integration, authentication requirement, or new package was introduced.
- Focused waitlist verification covers valid, duplicate, invalid, missing, and unexpected input.
- TypeScript: passed.
- Production build: passed; 2,589 modules transformed.
- Updated output: CSS 59.83 kB (12.85 kB gzip), JS 823.04 kB (220.99 kB gzip).
