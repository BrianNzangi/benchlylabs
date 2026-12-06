# ADMIN-THEME-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

The shared admin layout root changed from `bg-slate-50` to `bg-(--background)`:

```diff
- <div className="min-h-screen bg-slate-50 lg:grid ...">
+ <div className="min-h-screen bg-(--background) lg:grid ...">
```

This applies to every admin page, not only `/admin`.

## Why this matches the homepage

- The public site relies on `--background` from `resources/css/app.css`.
- In light mode, `--background` is `#F8FAFC`, the same value as Tailwind `slate-50`, so light mode is unchanged.
- In dark mode, `--background` is `#0F1015`, while the previous `bg-slate-50` resolved to `#0F172A` through the dark palette override.
- The admin header, sidebar, mobile navigation and cards already use `--surface` / `bg-white`, matching the public header and cards. Only the page background was mismatched.

## Important files

- `resources/js/layouts/admin-layout.tsx`
- `tests/Feature/Admin/LayoutTest.php`

## Verification

- `tests/Feature/Admin/LayoutTest.php`: passed. It asserts `bg-(--background)` is present and `bg-slate-50` is absent from the layout.
- Full suite: 532 passed, 4,492 assertions.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: client and SSR bundles succeeded.

## Notes

- Visual confirmation still requires toggling dark mode on `/admin` and comparing it with `/`. The CSS values are deterministic, but a screenshot check was not automated because the project has no browser-test dependency.
- Inner panels that intentionally use `bg-slate-50` (for example, a table header in the overview) keep that tint for contrast against the new page background.
