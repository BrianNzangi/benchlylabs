# UI-MEGA-MENU-LAYOUT-001 — Two-Column Mega Menu

## Status

```text
COMPLETE
```

---

# 1. Objective

Restructure the PDF mega menu so featured tools sit in a left column and the remaining tool groups occupy the right columns. The panel must fit without an internal scrollbar.

The current panel places three large featured cards above a three-column group grid, which exceeds the viewport height and forces the entire panel to scroll.

---

# 2. Requirements

## 2.1 Layout

- Two-column panel from `lg`: a fixed featured column and a flexible tools column.
- Featured tools stacked in the left column as compact rows.
- Remaining groups in a three-column grid on the right.
- Footer links for "All PDF tools" and the tool-choice guide.
- No internal vertical scroll (`max-h` / `overflow-y-auto` removed).

## 2.2 Featured rows

- Keep the per-tool colour tone, icon tile, tool name, short description and arrow.
- Preserve `aria-current="page"` and keyboard focus styling.
- Descriptions clamp to two lines.

## 2.3 Behaviour

- Hover intent, click toggle, Escape, arrow-key trigger navigation, focus restoration, overlay and `aria-current` stay unchanged.
- Categories without featured tools fall back to a full-width group grid.
- Mobile accordion navigation is untouched.

---

# 3. Scope

- `resources/js/components/navigation/mega-menu.tsx`
- `resources/js/components/navigation/mega-menu-featured-card.tsx`
- `tests/Feature/NavigationMenuTest.php`

---

# 4. Acceptance criteria

- The panel renders featured tools on the left and other tools on the right at `lg`.
- The panel contains no `max-h-[calc(100vh-7rem)]` or `overflow-y-auto`.
- The group grid shows Organize, Optimize, Convert, Edit and Security without the featured tools repeated.
- All navigation accessibility attributes remain.
- TypeScript, navigation tests, the full suite and the production build pass.
