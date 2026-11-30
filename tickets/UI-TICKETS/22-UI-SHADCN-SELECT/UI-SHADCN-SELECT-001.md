# UI-SHADCN-SELECT-001 — Shadcn Select Primitives for Tool Dropdowns

## Status

```text
COMPLETE
```

---

# 1. Objective

Replace every tool dropdown that used the custom native `<select>` wrapper with the shadcn/Radix `Select` primitives already present in `components/ui/select.tsx`.

---

# 2. Requirements

- Watermark Rotation, Size and Opacity use the shadcn Select.
- Page Numbers font size, OCR language, PDF-to-Word language and JPG orientation use the shadcn Select.
- Create editor page size and font size use the shadcn Select.
- Numeric values are converted between string select values and the form's numeric state.
- Remove the `NativeSelect` wrapper once unused.
- Preserve existing labels, option text and disabled states.

---

# 3. Scope

- `components/tools/tool-settings.tsx` — new `ToolSelectField`
- `components/ui/select.tsx` — remove `NativeSelect`
- `pages/tools/pdf/{watermark,page-numbers,ocr,to-word,from-jpg}.tsx`
- `components/tools/pdf/create-pdf-inspector.tsx`
- Source-contract tests

---

# 4. Acceptance criteria

- Every tool dropdown opens the shadcn Select popup.
- The selected values render correctly (`-45°`, `36 pt`, `15%`, language names, orientation).
- No `NativeSelect` references remain.
- TypeScript, focused tests, the full suite and the build pass.
