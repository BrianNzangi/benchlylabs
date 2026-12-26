# UI-MEGA-MENU-CATEGORIES-001 — Category Mega Menu Panels

## Status

```text
COMPLETE
```

---

# 1. Objective

Replace the PDF-only mega menu layout with one category-aware panel used by both PDF Tools and Documents. The panel follows the structure of the reference multi-column tool directory: a tinted left rail for search and group filters, and grouped tool columns with icon tiles on the right.

The current Documents dropdown incorrectly uses the hardcoded labels "Other PDF tools" and "All PDF tools".

---

# 2. Requirements

## 2.1 Category awareness

- Remove hardcoded PDF labels and the featured-tool column from the mega menu.
- Render each category's name, groups and tools from the shared navigation payload.
- Show the PDF tool guide link only for the PDF category.

## 2.2 Panel layout

- Left rail: category-scoped search, `All tools` count, functional group filters with counts, available-tool total, and a category route button.
- Right area: one column per tool group with icon-tile tool links and active-page highlighting.
- PDF Tools uses a wide panel with a three-column group grid.
- Single-group categories use a compact panel with one column.
- Omit badges and popularity rows because the registry has no supporting data.

## 2.3 Behaviour and accessibility

- Preserve hover intent, click toggle, overlay, Escape handling, arrow-key trigger navigation, focus restoration, `aria-current` and accessible trigger attributes.
- Search filters by tool name, description and group name.
- Group filters narrow the visible columns; an empty state offers a reset action.
- Panel filters reset when the category panel is closed or reopened.
- Support light and dark themes with the existing brand palette.

## 2.4 Scope

- `resources/js/components/navigation/mega-menu.tsx`
- `resources/js/components/navigation/mega-menu-panel.tsx`
- `resources/js/components/navigation/mega-menu-featured-card.tsx` (remove)
- `resources/js/components/layout/header.tsx` (compact navigation at `lg`)
- `tests/Feature/NavigationMenuTest.php`

---

# 3. Acceptance criteria

- Documents menu labels its own tools and links to `/documents`.
- PDF Tools and Documents share the same panel component.
- Search, group filtering, reset and active states work.
- Desktop PDF panel fits at 1024×768 and 1440×900 without horizontal overflow.
- Navigation tests, Pint and the production build pass.
