# UI-INLINE-TOOL-FLOW-001 — Shared Upload Surface and Inline Tool Processing

## Status

```text
COMPLETE
```

---

# 1. Objective

Unify every file-upload tool on the homepage drop zone, and move processing and results out of the modal into the same workspace section. Inline processing keeps the tool page scrollable and its ad placements viewable while a file is converted, instead of covering them with a full-screen dialog.

---

# 2. Requirements

## 2.1 Shared drop zone

- One drop-zone component used by every tool that accepts a file.
- Match the current homepage appearance exactly: `/images/upload-file.png` artwork, `border-brand-secondary`, "Upload your file" with the upload icon, and "drop or paste a file here".
- Remove the bespoke `PdfDropzone` and `JpgDropzone` implementations.
- Keep per-tool `accept`, `multiple`, disabled state, a `data-tool-upload` focus target, and a small format/limit note.

## 2.2 Inline processing

- No modal, portal, backdrop, focus trap, or body scroll lock for conversion progress or results.
- Progress and the completed result replace the upload/settings stage inside the workbench column.
- Keep the stepper, upload progress, error recovery, download action, "start again" actions, and expiry copy.
- Announce progress politely and move focus to the result heading when it is ready.

## 2.3 Advertising

- Tool pages must let the workbench render the `tool-result` placement. Remove the `showResultAd={false}` opt-out from every tool page.
- Keep the `tool-top` and `tool-interstitial` placements unchanged.
- Do not place ad placements between the primary action and its result.

## 2.4 Visual

- Remove decorative shadows from workspace cards, drop zones, settings panels, file cards and tool buttons. Borders define surfaces.
- Keep elevation only for elements that genuinely float: popovers, the floating interstitial, and canvas resize handles.

---

# 3. Scope

- `resources/js/components/tools/*` and `resources/js/components/tools/pdf/*`
- All 16 PDF tool pages under `resources/js/pages/tools/pdf/`
- Shared workbench result ad behaviour
- Source-contract tests only; no backend, route, ad-config, or dependency changes
- `create.tsx` has no upload drop zone (canvas editor); it receives the inline result change only

---

# 4. Acceptance criteria

- Every upload tool renders the shared homepage drop zone.
- No tool page imports or renders `ToolProgressDialog`; no conversion UI uses `createPortal`.
- Progress and results render inline and the page remains scrollable throughout.
- Every tool page allows the `tool-result` ad placement.
- All decorative `shadow-sm`/`shadow-inner`/modal `shadow-2xl` classes are gone from tool surfaces.
- Full Pest suite, TypeScript check (no new errors), Pint, and the production build pass.
