# UI-FOUNDATION-001 — Implementation Record

## Delivery summary

Benchly Labs now has a reusable public UI foundation with a single canonical content width, shared responsive gutters, a compact accessible navigation shell, standardized workspace families, and provider-independent desktop advertising rails. The work is presentation-only: processing engines, routes, storage, retention, capabilities, rate limits, analytics payloads, SEO data, and sitemap behavior were not changed.

The implementation uses the ticket's required incremental approach. Shared primitives were established first; the homepage and every category page were aligned immediately. JSON Formatter and UUID Generator prove the complete `ToolPageShell` composition, while Compress Image proves the canonical file-tool alignment. Existing file-tool processors and their state machines remain unchanged and can adopt the same primitives during `UI-TOOLS-MIGRATION-001`.

## Canonical starting baseline

- Laravel: **390 tests / 2,378 assertions**
- Browser processing: **142 tests**
- Source: the confirmed `TEXT-REMOVE-DUPLICATE-LINES-001` baseline.

## Design decisions

- Canonical `SiteContainer` width: **1280px** (`max-w-7xl`)
- Mobile gutter: **16px** (`px-4`)
- Tablet gutter: **24px** (`sm:px-6`)
- Desktop gutter: **32px** (`lg:px-8`)
- Narrow variant: **768px** (`max-w-3xl`), limited to long-form content use
- Header: sticky, 64px high, compact desktop category navigation
- Mobile navigation: 44px trigger, labelled expanded state, controlled menu relationship, closes on link selection, and Escape restores trigger focus
- Workspace width: constrained by the canonical container; tool internals remain responsive and may define narrower content within it
- Side-ad breakpoint: **2xl**; rails are absent below that breakpoint
- Mobile/tablet ads: banner placements only; no side rails
- Top ad: after breadcrumb/title/description and before the workspace
- Primary action: solid brand blue, semibold, visible focus, clear disabled state
- Secondary action: bordered neutral surface
- Workspace radius: `rounded-xl`; supporting cards generally use `rounded-lg`
- Border strategy: neutral borders and background contrast
- Shadow strategy: one restrained `shadow-sm` on primary workspace surfaces; cards and layout containers avoid elevation
- Typography: tool titles `text-3xl sm:text-4xl`, homepage title up to `text-5xl`, section headings `text-2xl`, body copy uses readable `leading-7`
- Motion: no new animation system; global reduced-motion handling remains active
- Dependency: **none added**

## Components created

- `components/layout/site-container.tsx`: canonical width, gutters, centering, and narrow variant
- `components/navigation/breadcrumbs.tsx`: compact semantic breadcrumb navigation
- `components/ads/ad-rail-layout.tsx`: 2xl-only left/right rail composition without shrinking the central workspace
- `components/tools/tool-page-shell.tsx`: title, description, breadcrumb, top ad, rail layout, privacy, related, and supporting-content composition
- `components/tools/tool-workspace.tsx`: common workspace surface and file/text/generator family wrappers with explicit visual states
- `components/tools/file-drop-zone.tsx`: accessible browser file input with dominant Choose File action and drag/drop behavior
- `components/tools/selected-file.tsx`: consistent selected-file summary and optional remove action
- `components/tools/privacy-notice.tsx`: consistent privacy treatment

## Components refactored

- `AppLayout`: reusable flex-based public shell with header, content, and footer
- `Header`: canonical container alignment and accessible mobile menu behavior
- `Footer`: canonical container alignment and only real category routes
- `AdSlot`: disabled placements render no empty gap; banner and rail variants share the provider-independent abstraction
- `ToolCard`: restrained radius, no decorative movement, visible focus, and consistent interaction
- Homepage: canonical alignment, controlled hero width, shared discovery grid, and no premature universal uploader
- Category page: one shared width and typography hierarchy across PDF, Image, Text, Developer, and Generators

No component was removed. Existing PDF-specific drop zones remain available because their multi-file and PDF-specific behavior is not equivalent to the new generic single-file primitive.

## Advertising architecture

`config/advertising.php` retains all existing placement names and adds:

- `tool-left` with a 600px reserved rail height
- `tool-right` with a 600px reserved rail height

`AdRailLayout` renders these only at `2xl` and only when advertising is enabled. `AdSlot` returns `null` for disabled or undefined placements, so `ADS_ENABLED=false` leaves no empty banners or rail columns. Provider markup remains outside page components.

## Representative migration

- PDF — Compress PDF: processing behavior, route, temporary private storage, capability download, retention, analytics, and SEO remain unchanged; it inherits the unified public header/footer and action conventions. Its deeper workspace conversion remains intentionally presentation-only work for `UI-TOOLS-MIGRATION-001`.
- Image — Compress Image: moved to canonical `SiteContainer`; processing behavior, route, private storage, preview lifecycle, analytics, and SEO are unchanged.
- Text — Remove Duplicate Lines: processing engine and browser privacy boundary are unchanged; it inherits the unified public layout and standardized text workspace conventions.
- Developer — JSON Formatter: migrated to `ToolPageShell` and `TextToolWorkspace`; parsing, copying, downloading, keyboard behavior, analytics, and browser-only privacy are unchanged.
- Generator — UUID Generator: migrated to `ToolPageShell` and `GeneratorToolWorkspace`; Web Crypto generation, version logic, copying, analytics, and browser-only privacy are unchanged.

This ticket does not implement the universal file router, MIME recommendations, file handoff, authentication, pricing, or full remaining-tool migration.

## Security and privacy

- No processing endpoint was added or changed.
- No upload, capability, private-storage, cleanup, retention, or rate-limit behavior changed.
- Browser-only text, developer, and generator values remain in browser state.
- Analytics event names and structural payloads were not expanded with user content.
- Ads remain isolated from inputs, results, and primary actions.
- Mobile navigation introduces no account or placeholder actions.

## Verification

- New canonical Laravel baseline: **391 tests / 2,396 assertions**, all passing in 139.058 seconds
- Focused UI and representative regressions: **50 tests / 397 assertions**
- Browser processing: **142 / 142 passed**
- TypeScript: `pnpm exec tsc --noEmit` passed
- Production build: passed; Vite transformed 2,517 modules
- Production bundle: CSS 55.32 kB (12.17 kB gzip), JS 723.85 kB (187.59 kB gzip)
- Build advisory: the pre-existing non-fatal chunk-size warning remains
- Pint: passed with `--format agent`
- Routes: unchanged
- ToolRegistry: unchanged
- Sitemap: existing registry-backed coverage passed
- SEO: existing server-provided metadata and canonical behavior remain unchanged
- Ads disabled: covered by configuration and `AdSlot` null-render behavior
- Top/left/right ads: covered by the focused UI contract test
- Responsive rails: `hidden 2xl:block`; mobile and tablet never render rail slots visibly

Representative regression coverage passed for Compress PDF, Compress Image, Remove Duplicate Lines, JSON Formatter, and UUID Generator.

## Responsive and browser QA

The implementation encodes the following responsive contracts:

- 375px / 390px: 16px gutters, compact menu, no side rails, wrapping actions
- 768px: 24px gutters and tablet layouts without side rails
- 1024px / 1280px / 1440px: 32px gutters, centered controlled workspaces
- 1920px: 1280px canonical content with 2xl side rails using otherwise available space

No browser surface was available from the computer-use runtime (`apps: []`, `browsers: []`). Therefore:

- Browser interaction QA: **pending**
- Browser visual QA: **pending**
- Screenshot comparison: **not captured**

These are not claimed as passed. Automated TypeScript, build, source-contract, feature, and processing regression verification is green.

## Deviations and limitations

- The incremental scope intentionally does not migrate every tool. Full PDF/Image workspace adoption belongs to `UI-TOOLS-MIGRATION-001`; full Text/Developer/Generator adoption belongs to `UI-NONFILE-TOOLS-001`.
- The generic `FileDropZone` is currently a foundation primitive; existing specialized PDF multi-file drop zones remain in place where they carry distinct behavior.
- No live third-party ad rendering was attempted. Tests cover Benchly's placement and responsive layout contract.
- `UI-FILE-ROUTER-001` was not started.

### Branded footer and typography refinement

- Replaced the compact footer row with a responsive Benchly directory footer using the existing canonical `SiteContainer`.
- Footer columns expose only enabled, operational PDF, Image, Text, Developer, and Generator destinations; unsupported reference-site links were not copied.
- Added a secondary category directory plus Benchly Labs branding, dynamic copyright year, product statement, and language indicator.
- Adopted Hanken Grotesk globally through the requested Google Fonts preconnect and stylesheet tags, with system sans-serif fallbacks and Tailwind's `--font-sans` token aligned to the same family.
- TypeScript: passed.
- Production build: passed; 2,589 modules transformed.
- Updated output: CSS 60.29 kB (12.93 kB gzip), JS 825.74 kB (221.75 kB gzip).
- Route inventory: all footer destinations resolve through existing public category/tool routes.
- Existing non-fatal bundle-size advisory remains.
