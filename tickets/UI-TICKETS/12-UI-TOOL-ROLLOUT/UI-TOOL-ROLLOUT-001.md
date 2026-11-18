# UI-TOOL-ROLLOUT-001 — Shared Single-File Workbench Primitives

## Status

```text
COMPLETE
```

Prerequisites:

```text
UI-TOOL-ROLLOUT-000
```

---

# 1. Objective

Add the shared building blocks that the fourteen remaining tool pages need, without touching Merge PDF or Create PDF.

This ticket ships **components and tests only**. No tool page is migrated here.

---

# 2. Components to add

## 2.1 `ToolProgressDialog`

`resources/js/components/tools/tool-progress-dialog.tsx`

A generic version of the merge progress dialog:

- Portaled modal, focus trap, Escape-close only when not processing, body scroll lock, focus restoration.
- Props:

```text
open
label                 // e.g. "Compressing PDF"
steps: [{title}]      // 3 steps: upload, process, ready
stage: 'idle' | 'uploading' | 'processing'
progress: number | null
summary               // e.g. "2 pages · 4.2 MB"
result                // filename, size, metrics, downloadUrl, expiresAt
errors: string[]
ttlMinutes
onClose
onDownload
```

- Uses the existing `reui/stepper` primitives and merge dialog styling.
- Accepts arbitrary result metrics so tools are not forced into merge's shape.
- Does not replace `MergeProgressDialog`; merge keeps its bespoke dialog.

## 2.2 `ToolSingleFileStage`

`resources/js/components/tools/tool-single-file-stage.tsx`

The upload → selected file → inspected summary pattern used by most single-file tools.

- Props: `file`, `format`, `accept`, `disabled`, `inspection` (filename, pages, size), `onChoose`, `onReplace`, `onRemove`, `children`.
- Empty state wraps `FileDropZone` with a white surface.
- Selected state shows:
  - first-page preview from `PdfPreviewProvider` / `renderPdfPage`,
  - filename, format, page count and size,
  - Replace and Remove actions.
- Inspected state adds a compact summary strip above `children`.
- Handles `document` formats (DOCX) without a PDF preview by falling back to a file icon.
- No form state or request logic; the page keeps ownership.

## 2.3 `ToolSettings` primitives

`resources/js/components/tools/tool-settings.tsx`

- `ToolSettingsSection` — title, optional description, content.
- `ToolOptionCards` — accessible radio-card group (single or multi-column) used for levels, rotation, page size, split mode, quality.
- `ToolField` — label + help text + control slot.
- `ToolInlineNotice` — brand/emerald/amber/red tones matching merge.
- `ToolSummaryLine` — live count / validation summary pill.

All use the existing brand tokens and focus rings.

## 2.4 `ToolSupportingContent`

`resources/js/components/tools/tool-supporting-content.tsx`

Presentational blocks matching `merge-supporting-content.tsx`:

- `ToolHowTo` (ordered steps)
- `ToolWhatItDoes` (bullets)
- `ToolLimits` (definition grid)
- `ToolUses` (chips)
- `ToolFaq` (`details`/`summary`, optional `defaultOpen`)

Pages supply their own copy; no content is centralized.

## 2.5 Optional `ToolFilePreview`

If `MergeFilePreview` is not reusable as-is, add a generic `ToolFilePreview` with the same lazy `IntersectionObserver` + `renderPdfPage` behaviour and leave the merge component untouched.

---

# 3. Do not change

- `merge.tsx`, `create.tsx`, their components, `ToolWorkbench`, `ToolToolbar`, `pdf-preview-provider.tsx`, `pdf-preview.ts`.
- `ToolPageShell` and `FileToolWorkspace`; they stay until UI-TOOL-ROLLOUT-016.
- Backend code, routes, config, dependencies.

---

# 4. Tests

Add `tests/Feature/ToolRolloutFoundationTest.php`:

- `ToolProgressDialog` contains focus-trap, Escape handling, stepper and download hooks.
- `ToolSingleFileStage` uses `FileDropZone`, preview provider and inspect summary.
- supporting-content primitives expose `details`/`summary`.
- merge/create sources are unchanged by this ticket (assert the existing shared test still passes).

---

# 5. Acceptance criteria

- New components compile and are documented by their props.
- Merge PDF and Create PDF render unchanged.
- A migrated tool can be built without copying merge/create layout code.
- TypeScript, production build, Pint and the full Pest suite pass.
- Implementation record added next to this ticket.

---

# 6. Verification

```bash
npx tsc --noEmit
pnpm run build
php artisan test --compact
```
