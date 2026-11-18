# UI-NAVIGATION-BRAND-001 Implementation Record

## Outcome

The public navigation now has a clear hierarchy. The mega menu trigger is labelled from the server-provided category name ("PDF Tools"), the panel is a three-column grouped browser of all PDF tools with icons, and the three featured tools remain separate top-level links. The dimmed overlay is retained and tinted with the brand navy.

Only `Merge PDF`, `Compress PDF`, and `Split PDF` keep a visible current-page state: AA-safe brand ink plus a short brand-accent underline. Every other navigation item keeps `aria-current="page"` for assistive technology but renders no active styling.

Navigation hover states no longer draw a background fill. Hovering a trigger, a tool row, a mobile row, a header utility button, or a footer link changes only the text colour.

Raw Tailwind blues are gone from `resources/js` (0 matches). The brand palette is now available as Tailwind utilities backed by the runtime CSS variables, with derived tints for soft surfaces, accessible text, and on-dark text.

## Decisions

### Brand tokens

`resources/css/app.css` now exposes:

```text
@theme inline
  --color-brand-primary           -> var(--brand-primary)      #172554
  --color-brand-secondary         -> var(--brand-secondary)    #3B82F6
  --color-brand-secondary-light   -> var(--brand-secondary-light) #93C5FD
  --color-brand-accent            -> var(--brand-accent)       #F59E0B
  --color-brand-soft              -> var(--brand-soft)
  --color-brand-ink               -> var(--brand-ink)
```

`@theme inline` is required because these tokens are backed by runtime variables that change under `[data-theme="dark"]`. Utilities therefore emit `var(--brand-*)` directly instead of a frozen value.

Derived tints, approved during planning, are needed because the three base colours cannot cover every role accessibly:

- `--brand-soft` — `#EFF6FF` light / `#172554` dark. Soft chrome that used to be `bg-blue-50`.
- `--brand-ink` — `#1D4ED8` light / `#93C5FD` dark. Link and active text; 6.5:1 on white, unlike `#3B82F6` at 3.7:1.
- `--brand-secondary-light` — `#93C5FD`. On-dark accent for the footer, which always sits on brand navy (contrast ~8:1 instead of ~4:1).

`--primary`, `--primary-hover`, `--accent`, and `--link` now alias the brand tokens, so the light palette has one source of truth. Dark-mode `--color-blue-*` overrides were deleted with the last blue class.

### Mega menu

- Trigger label is `category.name` from `MainNavigation`/`ToolRegistry`; no hardcoded "All tools".
- Panel: full-width centred `max-w-5xl` surface, 3 columns from `lg`, 2 from `sm`, each group with an uppercase label and icon-backed tool rows. Tool rows have no horizontal inset, so each icon aligns flush with its group label.
- Overlay kept, recoloured to `bg-brand-primary/25` with a light blur.
- Featured links are derived from the registry (`merge-pdf`, `compress-pdf`, `split-pdf`) rather than from the first group.
- All keyboard behaviour is unchanged: hover intent with a 200ms close delay, click toggle, Escape restores focus to the trigger, ArrowDown focus the first link, ArrowLeft/ArrowRight move between triggers, panel close on route change, and overlay click closes.
- `hidden={!isOpen}` still marks closed panels, which Tailwind Preflight enforces with `display: none !important`.

### Sweep mapping

| Tailwind blue | Brand replacement |
| --- | --- |
| `bg-blue-50` | `bg-brand-soft` |
| `bg-blue-100` | `bg-brand-secondary/15` |
| `bg-blue-600` | `bg-brand-secondary` |
| `bg-blue-700` / `bg-blue-800` | `bg-brand-primary` (`hover:` variants included) |
| `text-blue-600` | `text-brand-secondary` |
| `text-blue-700/800/900` | `text-brand-ink` |
| `text-blue-300` (footer) | `text-brand-secondary-light` |
| `border-blue-600/500` | `border-brand-secondary` |
| `border-blue-200` | `border-brand-secondary/30` |
| `ring-blue-100/200/600` | `ring-brand-secondary/20`, `/30`, `ring-brand-secondary` |
| `outline-blue-600/700` | `outline-brand-secondary` |
| `accent-blue-600` | `accent-brand-secondary` |

53 files were rewritten mechanically; the navigation, header, footer, and shared primitives were adjusted by hand. Light mode is visually almost unchanged because `bg-blue-600`/`text-blue-700` map to the same hex values; the visible changes are the navy button hover, the simplified navigation states, and the corrected dark-mode link contrast.

## Important files

- `resources/css/app.css` — brand utility bridge, derived tints, palette aliasing, removed blue palette overrides
- `resources/js/components/navigation/mega-menu.tsx` — grouped panel, icons, overlay, active-state scope, colour-only hover
- `resources/js/components/navigation/mobile-navigation.tsx` — category label, neutral chips, no active rows, colour-only hover
- `resources/js/components/layout/header.tsx` — Blog/search/menu hover treatment
- `resources/js/components/layout/footer.tsx` — on-dark hover tint
- `resources/js/components/theme-toggle.tsx`, `resources/js/components/navigation/tool-search-dialog.tsx` — colour-only hover
- `resources/js/components/ui/button.tsx`, `input.tsx`, `textarea.tsx`, `select.tsx`, `checkbox-field.tsx`, `calendar.tsx` — shared control accents
- 53 swept `.tsx` files across public pages, tool workspaces, admin screens, ads, and content
- `tests/Feature/NavigationMenuTest.php` — updated mega-menu source contract plus a regression guard against raw Tailwind blues in header navigation
- `tests/Feature/BrandSystemTest.php` — asserts the palette is now aliased to brand tokens

## Verification

- Full Laravel suite: 419 tests passed, 2,956 assertions
- Focused navigation/brand tests: 8 passed, 124 assertions
- TypeScript (`tsc --noEmit`): passed
- Pint (`tests/Feature/NavigationMenuTest.php`, `tests/Feature/BrandSystemTest.php`): passed
- Production build: passed
- CSS: 75.09 kB (15.41 kB gzip)
- JavaScript: 850.00 kB (231.42 kB gzip)
- `blue-|sky-|indigo-` search in `resources/js`: 0 matches
- Brand utilities confirmed present in the built CSS (`bg-brand-soft`, `text-brand-ink`, `text-brand-secondary-light`, `outline-brand-secondary`, `ring-brand-secondary/20`, `border-brand-secondary/30`, `group-hover:text-brand-secondary`, `after:bg-brand-accent`, `aria-expanded` variants)
- Build note: existing non-fatal large-chunk advisory remains
- New dependencies: none

## Limitations and deviations

- The mega menu panel's summary header and "Browse all PDF tools" footer were removed from `mega-menu.tsx` by an edit outside this session while the work was in progress. That version was preserved, and the test contract was aligned to it. The panel now renders only the grouped tool grid.
- Live browser visual QA was not available. Desktop and mobile behaviour was verified through static review, TypeScript, the production build, and the suite.
- `text-brand-secondary` hover is ~3.7:1 on white. It is a transient decorative cue; persistent text uses `brand-ink`, and the three active featured links use `brand-ink`.
- `resources/views/welcome.blade.php` is the untouched Laravel default stub (not routed) and still contains its own inline compiled blue utilities. It is not part of the application UI and was left alone.
