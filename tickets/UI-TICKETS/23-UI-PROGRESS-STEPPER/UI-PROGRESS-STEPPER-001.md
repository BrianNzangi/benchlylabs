# UI-PROGRESS-STEPPER-001 — Shared Progress and Horizontal Stepper

## Status

```text
COMPLETE
```

---

# 1. Objective

Replace the native `<progress>` upload bars with a shared Base UI `Progress` primitive, and replace the vertical processing stepper with the horizontal ReUI stepper pattern.

---

# 2. Requirements

- Add `components/ui/progress.tsx` exporting `Progress`, `ProgressLabel`, `ProgressValue`.
- Use the Progress component in every upload state:
  - single-file tool stage
  - processing panel upload step
  - Create PDF upload
  - Merge PDF upload
- Convert the processing stepper to a horizontal indicator row:
  - active dot
  - completed check
  - loading spinner
  - error red state
  - completed separators
- Remove all `<progress>` elements.
- No new dependencies.

---

# 3. Scope

- `components/ui/progress.tsx`
- `components/tools/tool-single-file-stage.tsx`
- `components/tools/tool-progress-panel.tsx`
- `pages/tools/pdf/create.tsx`, `merge.tsx`
- Source-contract tests

---

# 4. Acceptance criteria

- Upload states render the labelled Progress bar with a percentage value.
- The processing panel renders a horizontal stepper above the step content.
- No native `<progress>` remains.
- TypeScript, focused tests, the full suite and the build pass.
