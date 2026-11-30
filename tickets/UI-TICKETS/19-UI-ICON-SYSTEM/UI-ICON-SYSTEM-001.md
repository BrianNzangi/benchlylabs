# UI-ICON-SYSTEM-001 — Replace Lucide with Hugeicons Free

## Status

```text
COMPLETE
```

---

# 1. Objective

Replace `lucide-react` with Hugeicons Free (`@hugeicons/react` + `@hugeicons/core-free-icons`) across the application without changing the identifiers used in JSX, so the visual icon system changes while call sites stay stable.

---

# 2. Requirements

- Remove `lucide-react` from dependencies and from every import.
- Add `@hugeicons/react` and `@hugeicons/core-free-icons` (MIT).
- Provide one icon module that exports the existing identifiers and renders Hugeicons.
- Use Hugeicons' native 1.5 stroke width.
- Preserve `size`, `className`, `aria-hidden`, `ref`, and Tailwind `fill-*` behaviour.
- Keep `ToolRegistry` icon string keys unchanged; map them through the icon module.
- Keep dynamic icon props (admin navigation, metric cards, editor toolbars, tool icons, error pages, featured groups) typed.
- No PHP or route changes.

---

# 3. Scope

- `resources/js/components/icons.tsx` (new)
- All files importing `lucide-react`
- `package.json`, `pnpm-lock.yaml`

---

# 4. Acceptance criteria

- Zero `lucide-react` references in source or lockfile.
- `tsc --noEmit` reports no new errors.
- Client and SSR builds pass.
- Full Pest suite passes.
- Filled star ratings still render filled.
- The bundle-size delta is recorded.
