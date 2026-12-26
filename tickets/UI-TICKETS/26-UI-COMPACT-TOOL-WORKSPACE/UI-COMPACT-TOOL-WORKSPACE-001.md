# UI-COMPACT-TOOL-WORKSPACE-001 — Compact Persistent Tool Workspace

## Status

```text
COMPLETE
```

---

# 1. Objective

Bring the tool workspace in line with the reference: compact document rendering, a workspace header with task actions, a New task CTA in the sidebar, and processing/results shown inside the same workspace while the sidebar stays visible.

---

# 2. Requirements

- Compact workspace header with tool icon, name, summary, New task and primary action.
- Processing header with spinner, active filename, elapsed time, Cancel and progress line.
- Sidebar remains mounted for idle, configured, processing, result and error states.
- Sidebar New task CTA whenever a task is active; settings are disabled while processing or showing a result.
- Processing and results render as compact file rows inside the workspace instead of replacing the page.
- Merge and JPG cards and single-file stages use compact document rows/thumbnails.
- Primary action moved out of the top app bar for sidebar-driven tools.

---

# 3. Scope

All 15 sidebar-driven PDF tool pages. Create PDF and document generators remain unchanged.
