# UI-MEGA-MENU-CATEGORIES-001 Implementation Record

## Outcome

Both desktop mega menus now use a shared category-aware panel:

- **Left rail** — search field, `All tools` row with count, functional group filters with counts, available-tool total, a `View all {category.name}` link, and the PDF guide link only for PDF Tools.
- **Right area** — grouped icon-tile links. PDF Tools displays its 16 tools across six groups in a three-column, two-row grid. Documents displays its three generators in one column inside a compact panel.
- The old featured-tool column and the hardcoded `Other PDF tools` / `All PDF tools` labels are gone.
- The header navigation now compacts at `lg` and hides the Blog link until `xl`, so the logo, navigation and actions fit at 1024px.

## Architecture and decisions

### Panel split

`MegaMenu` still owns open state, hover delay, overlay, trigger keyboard handling and focus restoration. It mounts `MegaMenuPanel` only while a category is open, so local search and group-filter state reset when the menu closes or switches categories.

Panel width is chosen from the category shape:

```tsx
const panelWidth = category.groups.length > 1 ? 'max-w-7xl' : 'max-w-2xl';
```

This keeps the six-group PDF menu expansive while preventing the three-item Documents menu from opening a mostly empty panel.

### Search and group filters

- Search matches tool name, short description and group name, case-insensitively.
- `All tools` clears the group filter.
- Clicking an active group filter clears it.
- A live region announces the visible tool count.
- Empty results show a reset action that clears both search and group state.

### Styling

- The inspiration's red and pink palette was intentionally not copied. The panel uses the existing Benchly blue brand tokens, slate neutrals and the existing light/dark theme variables.
- Tool icon tiles use `bg-brand-secondary text-white`; group headings and active links use `text-brand-ink` for accessible contrast.
- Search, filter and link focus states use the existing brand outline/ring conventions.
- `max-w-7xl` and responsive padding align the wide panel with `SiteContainer`.

### Removed code

- `mega-menu-featured-card.tsx` was deleted after its only consumer was replaced.
- `FEATURED_TOOL_IDS` and the featured-tool splitting logic were removed from `mega-menu.tsx`.
- No backend, route, registry or type changes were needed.

### Header fit at 1024px

Headless visual QA showed the expanded two-category navigation overlapping the logo at 1024px. Trigger/link text and padding are now smaller at `lg` and scale up at `xl`, the header uses a smaller gap at `lg`, and the Blog link is shown from `xl`. The mobile header is unchanged.

## Important files

- `resources/js/components/navigation/mega-menu.tsx` — trigger, overlay, focus/keyboard handling, mount/unmount and width selection
- `resources/js/components/navigation/mega-menu-panel.tsx` — search, filters, tool columns, empty state, footer links
- `resources/js/components/layout/header.tsx` — responsive `lg`/`xl` navigation sizing
- `tests/Feature/NavigationMenuTest.php` — updated payload and source assertions

## Verification

- `php artisan test --compact tests/Feature/NavigationMenuTest.php`: 8 passed, 139 assertions
- `vendor/bin/pint --dirty --format agent`: passed
- `pnpm run build`: passed (client and SSR)
  - CSS: 96.26 kB (18.62 kB gzip)
  - JavaScript: 1,223.66 kB (327.59 kB gzip); existing large-chunk advisory remains
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`
- Headless Chrome QA against `http://benchlylabs.test`:
  - PDF panel: 1280×519 at 1440×900 and 960×519 at 1024×768; no horizontal overflow or viewport clipping.
  - Documents panel: 672×255 at both viewports; no horizontal overflow.
  - Light and dark themes checked for both categories.
  - Search `convert` left only the Convert group; an unmatched search rendered the empty state.

## Limitations and deviations

- No AI/NEW badges or "Most popular" rows were added because the registry has no supporting metadata.
- Search and filtering logic is verified through source assertions plus headless browser interaction; the project has no configured component test runner.
- The full Pest suite was not run in this turn; only the affected feature test was run.
- Existing uncommitted Documents work in the repository was preserved.
