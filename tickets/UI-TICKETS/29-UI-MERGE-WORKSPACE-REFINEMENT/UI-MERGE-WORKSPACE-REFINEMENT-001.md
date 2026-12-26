# UI-MERGE-WORKSPACE-REFINEMENT-001 — Merge Workspace Refinement

## Status

```text
COMPLETE
```

---

# 1. Objective

Refine the Merge PDF workspace with a floating document toolbar, selection actions, document zoom, a custom output filename, and cleaner sidebar/workspace content.

---

# 2. Requirements

- Floating toolbar above the uploaded documents.
- Remove the "Press and move your files…" statement.
- Selecting a document activates selection actions and shows `N selected`.
- Move Files/Pages view and File order sorting from the sidebar into the toolbar.
- Add an output filename field in the sidebar.
- Sidebar shows only the Merge PDF title, without its description.
- Show the file-limit note only in the empty workspace.
- Zoom out/in controls scale document cards in five steps, default 100% compact.
- Duplicate selected documents, deselect all, and delete selected documents.

---

# 3. Scope

Merge PDF frontend, merge toolbar/card/grid/pages components, merge request/controller/action output filename support, and affected tests.
