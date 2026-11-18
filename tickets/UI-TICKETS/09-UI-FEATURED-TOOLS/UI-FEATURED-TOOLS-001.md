# UI-FEATURED-TOOLS-001 — Homepage Featured Tools Showcase

## Status

```text
COMPLETE
```

Completed prerequisites:

```text
DONE
UI-FOUNDATION-001

DONE
UI-HOMEPAGE-001

DONE
UI-CATEGORIES-001
```

---

# 1. Objective

Add a compact, browsable tool showcase to the public homepage, directly below the “Why Benchly Labs” feature section.

The section adapts the approved visual reference (centred heading, function tabs, white tool cards, horizontal advertisement between card rows, “All tools” CTA) to the PDF-only Benchly Labs registry.

---

# 2. Requirements

```text
All Tools tab shows exactly 12 tools.

First 8 cards.
Horizontal advertisement.
Remaining 4 cards.
“All tools” CTA at the bottom.

Function tabs show a maximum of 8 tools.
The advertisement only appears when a tab has more than 8 tools.
```

- Tabs: `All Tools`, `Organize`, `Optimize`, `Convert`, `Edit`, `Security`, `Intelligence`.
- Tab metadata, tool order, links and labels come from the server-side `ToolRegistry`; no homepage-only tool catalog in React.
- The 12-tool selection is the first 12 tools in registry order, exposed as `featured` metadata.
- Heading must not claim popularity that is not backed by data.
- No new dependencies, no animation, no carousel, no file-workflow changes.

---

# 3. Section structure

```text
Heading block
Tab bar
Grid: up to 8 tool cards
Horizontal advertisement (featured slot)
Grid: remaining tool cards
“All tools” link to /pdf
```

- Cards reuse the existing `ToolCard` primitive and add a small function label.
- Chips reuse the `/pdf` catalog filter chip control.
- Section background uses the brand accent surface token.

---

# 4. Data contract

Homepage Inertia prop `toolGroups`:

```text
[
    {
        id,
        name,
        tools: [ { id, name, route, shortDescription, icon } ]
    }
]
```

Only public discovery fields are exposed.

---

# 5. Acceptance criteria

- Section renders after `SiteFeatures`.
- `All Tools` renders 12 cards split 8 → ad → 4.
- Each function tab renders at most 8 tools and no advertisement unless additional tools exist.
- CTA links to `/pdf`.
- `/pdf` still lists all 15 tools unchanged.
- Advertisement uses a dedicated `homepage-tools` placement.
- No unsubstantiated popularity wording.
- Full test suite, Pint, TypeScript and production build pass.
