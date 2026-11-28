# UI-BRAND-HEADING-001 — Brand-Defined Heading and Strong Text

## Status

```text
COMPLETE
```

---

# 1. Objective

Remove slate-named Tailwind text utilities from foreground text and replace them with theme-adaptive brand tokens. The immediate defect: changing `text-slate-950` to `text-brand-primary` on the homepage section heading (`resources/js/components/home/site-features.tsx`) makes the heading invisible in dark mode, because `--brand-primary` (`#0F1015`) is not retinted under `[data-theme="dark"]` and equals the dark section background.

Slate is not a brand colour. Headings and strong text must resolve from the brand palette in both themes.

---

# 2. Requirements

## 2.1 Brand tokens

- Introduce a foreground token for headings that is derived from brand ink in light mode and from the existing dark foreground in dark mode.
- Introduce a second token for non-heading strong text (form values, data values, hover text).
- `--brand-primary` must remain the dark surface fill used by the footer, primary-button hovers, filter chips, the calendar selected day, and gradients. It must not be repurposed as a foreground colour.

## 2.2 Light mode

- Heading and strong text use brand ink `#0F1015`.

## 2.3 Dark mode

- Heading and strong text use `--dark-foreground` (`#F8FAFC`).
- Headings must never resolve to the dark background colour.

## 2.4 Migration scope

- Zero `text-slate-950` and `text-slate-900` foreground utilities in `resources/js`.
- `<h1>`–`<h6>` use the heading token.
- All other former `text-slate-950` / `text-slate-900` usages (inputs, selects, popovers, hover states, data values, links) use the strong token.
- Slate shades below 900 (`text-slate-800`, `text-slate-700`, etc.) are out of scope and remain on the palette remap.

---

# 3. Scope

- `resources/css/app.css` token layer.
- `resources/js` component and page classNames.
- `tests/Feature/BrandSystemTest.php` and `tests/Feature/EditorialLibraryTest.php`.
- No backend, route, or data-contract changes.
- No new dependencies.

---

# 4. Acceptance criteria

- `--brand-heading` and `--brand-strong` are exposed as Tailwind utilities through `@theme inline`.
- Light mode resolves to `#0F1015`; dark mode resolves to `#F8FAFC` via `--dark-foreground`.
- `--heading` aliases `--brand-heading` so implicit `h1`–`h3` and prose headings share the token.
- Zero `text-slate-950` / `text-slate-900` in `resources/js`.
- Footer, button hovers, gradients, filter chips, and calendar selection keep using `--brand-primary`.
- Brand and editorial tests, Pint, and the production build pass.
