# UI-TOOL-PERSISTENCE-CLEANUP-001 — Tool Persistence and Workspace Cleanup

## Status

```text
COMPLETE
```

---

# 1. Objective

- Persist uploaded files and tool state so a browser refresh restores the same documents.
- Remove Related tools and remaining supporting content sections from PDF tool pages.
- Keep the bottom result ad as the final page element with comfortable spacing.

---

# 2. Requirements

- Store tool snapshots in IndexedDB with the same deletion TTL as temporary storage.
- Restore files, inspection, settings, source format and results per tool after refresh.
- Do not persist passwords for Protect PDF or Unlock PDF.
- Clear persisted state when a task is reset/removed or expires.
- Remove Related tools and supporting content from all PDF tool pages.
- Place the bottom result ad at the end of the workspace page.

---

# 3. Scope

All 15 sidebar PDF tool pages plus Create PDF; shared ToolWorkbench and persistence utilities.
