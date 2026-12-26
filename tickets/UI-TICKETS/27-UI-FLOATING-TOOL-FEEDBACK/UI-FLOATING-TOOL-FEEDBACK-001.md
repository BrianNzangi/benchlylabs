# UI-FLOATING-TOOL-FEEDBACK-001 — Floating Workspace Feedback CTA

## Status

```text
COMPLETE
```

---

# 1. Objective

Move the tool feedback workflow out of the result workspace and into a floating bottom-right CTA, matching the reference feedback widget.

---

# 2. Requirements

- Collapsed circular feedback button fixed at the bottom right of tool workspaces.
- Hover/focus expands it into a `Give feedback` pill with a collapse control.
- Clicking opens a modal with rating stars, optional comment, Send feedback, Privacy policy link and Hide this button.
- Successful submission shows a compact thank-you confirmation.
- Remove the inline feedback card from tool results.
- Keep feedback visible across task states and on all PDF tool pages.

---

# 3. Acceptance criteria

- Inline feedback card is gone from `ToolResultWorkspace`.
- Floating widget opens and closes its modal, supports Escape and backdrop close, and locks page scroll while open.
- Feedback posts to `/tool-feedback` with the same fields and analytics event.
- Existing feedback tests, Pint and production build pass.
