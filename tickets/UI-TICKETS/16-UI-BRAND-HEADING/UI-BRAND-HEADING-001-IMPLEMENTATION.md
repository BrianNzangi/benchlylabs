# UI-BRAND-HEADING-001 Implementation Record

## Outcome

Foreground text no longer depends on slate-named utilities. Two theme-adaptive brand tokens were added and every `text-slate-950` / `text-slate-900` usage in `resources/js` was migrated.

The homepage heading that originally broke in dark mode now renders `#0F1015` in light mode and `#F8FAFC` in dark mode. `--brand-primary` was left as the dark surface fill, so the footer, primary-button hovers, filter chips, calendar selection, gradients, and mega-menu overlay are unchanged.

67 heading occurrences across 31 files and 57 strong-text occurrences across 31 files (52 unique files) were migrated. No `text-slate-950` or `text-slate-900` remains in `resources/js`.

## Decisions

### Brand tokens

`resources/css/app.css` now exposes:

```text
@theme inline
  --color-brand-heading -> var(--brand-heading)
  --color-brand-strong  -> var(--brand-strong)
```

```text
:root
  --brand-heading: var(--brand-primary)   -> #0F1015
  --brand-strong:  var(--brand-primary)   -> #0F1015
  --heading:       var(--brand-heading)

[data-theme="dark"]
  --brand-heading: var(--dark-foreground) -> #F8FAFC
  --brand-strong:  var(--dark-foreground) -> #F8FAFC
```

The `[data-theme="dark"]` block no longer declares `--heading`; it inherits `:root`'s `var(--brand-heading)` and resolves against the dark value.

`--brand-primary` is deliberately untouched. It is the brand's dark ink and still backs surfaces and hovers in light mode. Promoting it to a foreground token would have turned the footer white and made `hover:bg-brand-primary` buttons white-on-white in dark mode.

### Why two tokens

`--brand-heading` and `--brand-strong` currently share the same values. They are kept separate so headings and body-strong text can diverge later without another sweep. Reusing one name for both would misdescribe input fields and hover text.

### Migration

A one-off codemod scoped the heading replacement to `<h1>`–`<h6>` opening tags, then mapped the remaining occurrences to the strong token. Heading-only replacement was necessary because several lines mix heading and non-heading classes (for example `pages/admin/users/show.tsx:88` and `pages/admin/analytics.tsx:119`, where a heading and a stat value share a line). The codemod lived in the temp directory and was deleted after the run.

- Heading token: 67 occurrences.
- Strong token: 57 occurrences.
- Slate shades below 900 (`text-slate-800`, `text-slate-700`, `text-slate-600`, and so on) were left on the existing dark palette remap.

## Visual impact

- Light mode: headings and strong text move from `#172554` (blue-950) to `#0F1015` (brand ink). Slightly darker and more neutral.
- Dark mode: previously `text-slate-950` resolved to `#FFFFFF`; it now resolves to `--dark-foreground` `#F8FAFC`. One shade dimmer, consistent with `--foreground`.
- Prose headings and `h1`–`h3` without an explicit colour inherit the same token and therefore match.

## Important files

- `resources/css/app.css` — new heading/strong tokens, `--heading` alias, dark overrides
- `resources/js/components/home/site-features.tsx` — original defect: `<h2>` now `text-brand-heading`; `<h3>` now `text-brand-heading`
- 31 heading-bearing files across `pages/` and `components/` — `<h1>`–`<h6>` migrated to `text-brand-heading`
- 40 files — form fields (`input`, `textarea`, `select`, `popover`), data values, table links, and hover states migrated to `text-brand-strong`
- `tests/Feature/BrandSystemTest.php` — asserts the new tokens, `--heading` alias, and dark overrides
- `tests/Feature/EditorialLibraryTest.php` — article-card contract updated from `text-slate-950` to `text-brand-heading`

## Verification

- Focused tests (`BrandSystemTest`, `EditorialLibraryTest`): 13 passed, 515 assertions
- Pint (`--dirty`): passed
- Production build (`pnpm run build`, client + SSR): passed
- CSS: 96.22 kB (18.61 kB gzip)
- JavaScript: 1,072.11 kB (287.35 kB gzip) — existing large-chunk advisory remains
- `text-slate-(950|900)` search in `resources/js`: 0 matches
- Built CSS confirms `.text-brand-heading{color:var(--brand-heading)}` and `.text-brand-strong{color:var(--brand-strong)}`
- `pnpm exec tsc --noEmit`: two pre-existing errors in `resources/js/pages/admin/ai-visibility.tsx` (`Referral.path`), present at `HEAD` and unrelated to this change
- New dependencies: none

## Limitations and deviations

- Browser-based visual QA was not run. Correctness was verified through the token output in the built CSS, the focused tests, and the production build.
- Only `text-slate-950` and `text-slate-900` were migrated, per the approved scope. Slate 800 and below remain slate-named utilities and still rely on the dark palette remap.
- The `@theme` overrides for `--color-slate-900` and `--color-slate-950` were kept. They are now unused by foreground text but remain harmless and preserve behaviour for any class outside `resources/js`.
