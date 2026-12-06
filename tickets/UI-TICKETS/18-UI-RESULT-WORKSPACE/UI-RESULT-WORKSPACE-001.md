# UI-RESULT-WORKSPACE-001 — Rich Tool Result Workspace

## Status

```text
COMPLETE
```

---

# 1. Objective

Replace the dull, centered success card with a full-width result workspace modelled on a file-download workspace: a result files card beside a download/action sidebar, plus feedback and share cards. The surface must stay inline in the tool workbench so the page and its ads remain visible.

---

# 2. Requirements

## 2.1 Result files

- Show every output file in a list with a format badge, filename, metadata, size, status and a per-file Download link.
- Single-file tools synthesise one row from the result filename and size.
- Multi-file tools (Split) list every output.
- Show a savings line when the operation reports bytes and percentage saved (Compress).

## 2.2 Download sidebar

- Status line, result title, summary and a primary Download button.
- `Download all` for multi-file results.
- Start again and Change action actions stacked vertically.
- Metrics grid and private-link expiry.
- Warning tone (no reduction) uses amber status and offers retry instead of download.

## 2.3 Feedback and sharing

- "How was your experience?" card with a 5-star rating, optional comment and submit.
- "Want to support us?" card with Facebook, X and LinkedIn share links.

## 2.4 Layout and tokens

- Two columns from `lg`, download sidebar first on mobile.
- Uses the brand tokens in light and dark mode.
- No decorative shadows; borders define surfaces.

---

# 3. Scope

- `ToolProgressPanel` success state
- New `ToolResultWorkspace`, `ToolFeedbackCard`, `ToolShareCard`
- `FileWorkflowActions` stacked layout
- All 16 PDF tool pages pass `toolId` and use the stacked action layout
- No changes to processing, download endpoints or ad configuration

---

# 4. Acceptance criteria

- The success state renders a files card and a download/action sidebar.
- Multi-file results list each output with its own download.
- Feedback and share cards render on success.
- Warning results keep the retry action and do not show a download button.
- All tool pages pass a valid tool id for feedback.
- Tests, TypeScript, Pint and the production build pass.
