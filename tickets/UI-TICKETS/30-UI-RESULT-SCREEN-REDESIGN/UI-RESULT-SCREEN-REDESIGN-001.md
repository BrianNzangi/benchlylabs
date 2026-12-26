# UI-RESULT-SCREEN-REDESIGN-001 — Tool Success Screen Redesign

## Status

```text
COMPLETE
```

---

# 1. Objective

Redesign the tool success/download screen to match the reference style and introduce a dedicated result sidebar with download actions and relevant next-app suggestions for almost all PDF tools.

---

# 2. Requirements

- Success bar with filename/size, Keep editing, New task, Delete my files and Download.
- Result card with Select All, search, sort, type label, list/grid views, file rows, download buttons and file actions.
- Result sidebar with success title, Download, Keep editing, New task, Delete my files, relevant "Use the PDF in another app" suggestions, All apps and retention footer.
- Remove the old share card from the result workspace.
- Apply shared result UI to all sidebar-driven PDF tools using each tool's own related tools.

---

# 3. Acceptance criteria

- Merge PDF success screen matches the compact reference layout.
- Result sidebar replaces the disabled settings sidebar while a result is present.
- Keep editing returns to the editable workspace with files/settings intact; New task and Delete my files reset the task.
- All affected tests, Pint, TypeScript and production build pass.
