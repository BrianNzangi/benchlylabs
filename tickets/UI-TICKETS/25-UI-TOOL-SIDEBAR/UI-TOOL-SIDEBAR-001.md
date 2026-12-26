# UI-TOOL-SIDEBAR-001 — Sticky Tool Sidebar

## Status

```text
COMPLETE
```

---

# 1. Objective

Replace the horizontal tool toolbar on the standard PDF tool pages with a real left sidebar that stays fixed while the workspace and supporting content scroll.

The layout follows the supplied reference: a full-height white control rail attached below the top bar, with the workspace on a muted background to its right. Benchly branding and theme tokens are retained.

---

# 2. Requirements

## 2.1 Layout

- Full-height left rail from the top bar to the bottom of the viewport on desktop.
- Sticky at `top-16` (`lg` and above) while the right column scrolls.
- White sidebar separated by a right border; muted background behind the workspace.
- Internal scrolling for long settings, with the primary action and footer staying visible.
- Below `lg`, the sidebar stacks above the workspace without sticky positioning.

## 2.2 Controls

- Move primary actions, file replace/remove actions, file summaries and all tool settings into the sidebar.
- Remove the horizontal `ToolToolbar` from the 15 standard PDF tool pages.
- Remove duplicate toolbar popovers and controls for compression level, rotation, split mode, page scope, quality, OCR language, page numbers and watermark settings.
- Keep mobile submit buttons inside the workspace.

## 2.3 Scope

Apply to: compress, delete pages, extract pages, JPG to PDF, Word to PDF, merge, OCR, page numbers, protect, rotate, split, PDF to JPG, PDF to Word, unlock and watermark.

Exclude: Create PDF (canvas editor with its own toolbar) and the document generators.

---

# 3. Acceptance criteria

- `/pdf/merge` and the other 14 standard PDF tools render the full-height sticky sidebar.
- No `toolbar=` prop, `ToolToolbar*` import or `ToolSettingsSection` remains on those pages.
- Sidebar actions submit the same form and existing inspection/processing flows continue to work.
- Sidebar remains at the viewport top while scrolling.
- Existing affected tests, Pint, TypeScript and the production build pass.
