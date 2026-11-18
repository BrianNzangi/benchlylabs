# UI-FEATURED-TOOLS-001 Implementation Record

## Outcome

The homepage now includes a “Featured PDF tools” showcase after the primary tool workspace. It exposes a tabbed, registry-backed selection of 12 tools rendered as 8 cards, a dedicated horizontal advertisement, then the remaining 4 cards, followed by an “All tools” link to `/pdf`. The existing file workspace, workflow manifest, `/pdf` catalog, header, footer, and advertising shell are unchanged.

Each card uses a horizontal header row — icon on the left with the tool name and function label stacked beside it — and the short description below. The shared `ToolCard` is used by both the homepage showcase and the `/pdf` catalog.

## Decisions

- **Tabs:** function groups rather than tool categories, because the site is PDF-only. Tabs reuse the same deterministic `ToolFunction` order as `/pdf`: Organize, Optimize, Convert, Edit, Security, Intelligence.
- **12-tool selection:** the first 12 tools in registry order. Because the approved heading is “Featured PDF tools”, registry `featured` metadata was aligned to exactly that selection so the wording is backed by server data:
  - added `featured` to Rotate PDF, Extract PDF Pages, Delete PDF Pages, Protect PDF, Unlock PDF;
  - removed `featured` from Word to PDF, Add Page Numbers, Watermark PDF;
  - `ToolRegistry::featured()` remains the single source of truth and now returns 12 tools.
- **Heading:** “Featured PDF tools” with the factual subline “Every tool is free and needs no account or installation.” No popularity, trending, usage, testimonial, or rating claims.
- **Advertisement:** new `homepage-tools` placement in `config/advertising.php` (`min_height: 90`), rendered between the two grids and only when a tab has more than 8 tools. Today this only occurs on the “All Tools” tab.
- **Cap:** every non-“All” tab is sliced to a maximum of 8 tools, so the rule holds automatically if a function group grows.
- **Card layout:** the card header is a horizontal row (icon | name with the function label underneath), with the description spanning below. No shadow or hover lift is applied, matching the current homepage styling.

## Section behaviour

```text
All Tools -> 12 tools in function order -> 8 cards -> ad -> 4 cards
Organize -> 4 tools
Optimize -> 1 tool
Convert -> 3 tools
Edit -> 1 tool
Security -> 2 tools
Intelligence -> 1 tool
```

- Tab switching is local React state; no navigation, no refetch, no scroll jump.
- Cards show icon, name, function label, and short description.
- The “All tools” CTA is a real link to `/pdf` with the accessible name “Browse all PDF tools”.
- Empty groups are never produced by the server, and the component renders nothing if no groups are supplied.

## Data and security

- `PublicPageController::home()` now sends `toolGroups`, built from `ToolRegistry::featuredGroups()` and mapped to `id`, `name`, `route`, `shortDescription`, `icon` only.
- No processing class, binary path, storage path, capability implementation, keywords, or internal flags are exposed.
- `/pdf` continues to use `catalogGroups()` and lists all 15 tools with the same public payload.

## Advertising

- New placement: `homepage-tools` (90px minimum height).
- Existing placements, `homepage-inline`, `tool-top`, category and tool placements are unchanged.
- No popup, interstitial, sticky overlay, or fake-download advertising was introduced.
- The ad sits between two visually identical card grids, clearly separated from the file workspace and the CTA.

## Responsive and accessibility

- One column below `sm`, two at `sm`, four at `lg`; the section uses the canonical `SiteContainer` (1280px).
- The tab bar is horizontally scrollable on narrow screens and wraps/centres from `sm` upward; the wrapper is width-fit so overflow never clips the first chip.
- Chips expose `aria-pressed`; the group has an accessible label. The section is labelled by its `h2`.
- Heading levels remain logical: existing `h1`, section `h2`, card `h3`.
- Existing Lucide icons are reused; no icon package, carousel, animation library, or state library was added.
- The new palette usage relies on existing CSS variables, so dark mode is inherited rather than duplicated.

## Important files

- `resources/js/components/home/featured-tools.tsx` — showcase section, tabs, split layout, ad slot, CTA
- `resources/js/components/tools/filter-chip.tsx` — shared filter chip extracted from `ToolCatalog`, now supports an optional icon
- `resources/js/components/tools/tool-catalog.tsx` — uses the shared chip; `/pdf` output unchanged
- `resources/js/components/tools/tool-card.tsx` — optional function label
- `resources/js/pages/home.tsx` — new section after the primary workspace, `toolGroups` prop
- `app/Http/Controllers/PublicPageController.php` — featured-only homepage groups
- `app/Support/Tools/ToolRegistry.php` — `featuredGroups()`, shared function grouping, aligned `featured` flags
- `config/advertising.php` — `homepage-tools` placement
- `tests/Feature/FeaturedToolsTest.php` — homepage showcase contract and layout regressions
- `tests/Feature/PublicPagesTest.php`, `tests/Feature/FoundationConfigurationTest.php`, `tests/Unit/ToolRegistryTest.php` — updated contracts

## Verification

- Full Laravel suite: 357 passed, 2,416 assertions
- Focused showcase tests: 4 passed, 77 assertions
- Pint: passed
- TypeScript (`tsc --noEmit`): passed
- Production build: passed
- Modules: 2,784
- CSS: 70.27 kB (14.73 kB gzip)
- JavaScript: 799.90 kB (218.80 kB gzip)
- Build note: existing non-fatal large-chunk advisory remains
- New dependencies: none

## Limitations and deviations

- Live browser visual QA was not available in this environment; responsive behaviour was verified by static implementation review (375px, 390px, 768px, 1024px, 1280px, 1440px, 1920px) rather than pixel-level screenshots.
- The featured tools section currently renders above `SiteFeatures` rather than below it. This is the live homepage order after user-directed styling changes; the regression test asserts the section follows the primary workspace rather than a fixed order between the two sections.
- The other deviation from the reference image is intentional: category tabs (Video, Image, Converter, AI) were replaced by PDF function tabs, because those categories do not exist in this application.
- Registry `featured` flags were realigned to the 12 showcased tools; this is documented above and covered by `ToolRegistryTest`.
