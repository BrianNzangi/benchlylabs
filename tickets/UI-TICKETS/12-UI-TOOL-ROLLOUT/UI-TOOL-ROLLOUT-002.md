# UI-TOOL-ROLLOUT-002 — Compress PDF Workbench

## Status

```text
COMPLETE
```

Prerequisites:

```text
UI-TOOL-ROLLOUT-000
UI-TOOL-ROLLOUT-001
```

---

# 1. Objective

Move `/pdf/compress` onto the reference workbench while keeping the existing compression pipeline, retry behaviour and analytics untouched.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/compress.tsx`
- Shell: `ToolPageShell` + `FileToolWorkspace`.
- Routes: `POST /pdf/compress/inspect`, `POST /pdf/compress/process`.
- Flow: upload → inspect → choose Balanced / Strong / Maximum → process → result, with a no-reduction retry state.

---

# 3. Target UI

## Header

- Title: `Compress PDF`.
- CTA: `Compress PDF`, disabled until a file is inspected; label switches to `Uploading…` / `Compressing…`.

## Toolbar

- `Replace file` (opens the picker; only meaningful once a file exists).
- `Compression level` popover with the three levels and a check on the active one.
- Stat: `{pages} pages · {size}` after inspection; `No file` before.

## Canvas

- Empty: white `FileDropZone` + limits line.
- Selected / inspecting: `ToolSingleFileStage` with page-1 preview, filename, pages, size and Replace.
- Inspected: `ToolSettingsSection` with three `ToolOptionCards` for the levels; keep the exact level copy and the savings/quality explanation.
- No-reduction result: keep the amber panel and the `Try Strong/Maximum` retry action in the canvas.
- Success: `FileResult` with original/compressed/saved metrics and `Download PDF`.

## Progress

`ToolProgressDialog` with steps Upload → Compressing and verifying → Ready. Keep the real upload progress and the existing phase copy.

---

# 4. Preserve

- `compressPdfInspection` / `compressPdfResult` flash keys.
- Capability + operation handoff between inspect and process.
- Retry logic and analytics (`tool_started`, `tool_completed`, `tool_failed`, `compression_retry`, `compression_no_reduction`).
- Limits from `CompressPdfLimits`, including the TTL copy.

---

# 5. Supporting content

Use `ToolSupportingContent` with:

- How to compress a PDF.
- What compression does and what quality changes.
- Limits (format, max pages, per-file size, TTL).
- Common uses (email attachments, uploads, portals).
- FAQs: quality loss, multiple passes, encrypted PDFs, file deletion.

---

# 6. Advertising

- `tool-top` above the canvas.
- `FloatingInterstitial placement="tool-interstitial"` when inspected and idle.
- `showResultAd={false}`.
- No rails.

---

# 7. Tests

- Update `tests/Feature/FileWorkflowMigrationTest.php` so compress expects `ToolWorkbench` and the new stage component.
- Add source assertions for: toolbar level popover, `ToolProgressDialog`, `showHeader={false}`, no `ToolPageShell`, no `FileToolWorkspace`, no rails.
- Keep the existing compression feature tests untouched.

---

# 8. Acceptance criteria

- The full compress flow works with identical requests and results.
- No-reduction retry works from the new layout.
- Keyboard: picker, level radios, CTA and dialog are usable; focus returns after the dialog.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.

---

# 9. Guardrails

Follow UI-TOOL-ROLLOUT-000. Do not modify merge/create or backend behaviour.
