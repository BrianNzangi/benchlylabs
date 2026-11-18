# UI-NAVIGATION-BRAND-001 — Navigation Menu Overhaul and Brand Color Consolidation

## Status

```text
COMPLETE
```

---

# 1. Objective

Redesign the public mega menu and mobile navigation so the menu hierarchy reads clearly, stop highlighting the current page everywhere except the three featured tools, remove hover background fills from navigation items in favour of brand-colored text, and replace raw Tailwind blue utilities across the project with the official brand palette.

Brand palette:

```text
--brand-primary:   #172554
--brand-secondary: #3B82F6
--brand-accent:    #F59E0B
```

---

# 2. Requirements

## 2.1 Mega menu

- The mega menu currently reads as a flat row of unrelated labels (`All tools | Merge PDF | Compress PDF | Split PDF`).
- Introduce a clear primary trigger that names the category, with the three featured tools as separate, intentionally emphasized links.
- Restyle the panel so groups and tools are easy to scan.
- Keep the dimmed overlay behaviour; it must not be removed.
- Preserve all existing keyboard interactions: click, hover-intent with delay, Escape, ArrowDown to first link, ArrowLeft/ArrowRight between triggers, focus restoration, click-outside close, close on route change.

## 2.2 Active state

- Do not highlight the current page in the navigation, with one exception:
  - `Merge PDF`
  - `Compress PDF`
  - `Split PDF`
- `aria-current="page"` may remain for assistive technology even where no visual highlight is shown.

## 2.3 Hover

- Remove hover background fills from navigation items (mega menu, mobile navigation, header utilities).
- On hover, the text itself must use `brand-secondary`.

## 2.4 Brand colors

- Raw Tailwind blues (`bg-blue-50`, `text-blue-700`, `bg-blue-600`, `outline-blue-600`, and similar) must be replaced with the appropriate brand color across the project.
- Light mode and dark mode must both remain legible.
- Featured tool active state must meet WCAG AA for text.

---

# 3. Scope

- Public header, mega menu, mobile navigation, tool search dialog, footer.
- Shared UI primitives and all public/admin screens that used Tailwind blues.
- No new dependencies.
- No changes to backend behaviour, routes, or data contracts.

---

# 4. Acceptance criteria

- Mega menu has a category trigger labelled from the server-provided category name and shows the three featured tools with a visible active state.
- Tool rows inside the panel and mobile navigation show no active highlight.
- Hovering navigation text changes the text color to `brand-secondary` without adding a background fill.
- Zero `blue-*` utility classes remain in `resources/js`.
- Brand tokens are available as Tailwind utilities and resolve correctly in dark mode.
- Keyboard navigation and accessibility attributes are unchanged.
- Full test suite, Pint, TypeScript, and production build pass.
