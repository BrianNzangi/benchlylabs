# UI-TOOL-ROLLOUT-014 — Add Page Numbers Workbench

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

Move `/pdf/page-numbers` onto the reference workbench, giving the six placement options and format choices a proper settings surface with a live preview.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/page-numbers.tsx`
- Routes: `POST /pdf/page-numbers/inspect`, `POST /pdf/page-numbers/process`.
- Flow: upload → inspect → scope, position, format, starting number, font size → process.

---

# 3. Target UI

## Header

- Title: `Add Page Numbers`.
- CTA: `Add Page Numbers`, disabled when no pages would be numbered.

## Toolbar

- `Replace file`.
- `All pages | Selected` segmented control.
- `Position` popover with the six shortcuts (TL/TC/TR/BL/BC/BR) and active state.
- Stat: `{pages} pages · {numbered} numbered`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Two-column layout on `lg`: settings left, preview right.
  - Settings: pages scope + range input; 3×2 position grid; four format cards; starting number; font size select.
  - Preview: page-1 preview with a number overlay positioned and formatted exactly like the chosen settings, updating live.
  - `ToolSummaryLine`: `N page(s) will be numbered, starting at X`.
  - Keep the “avoid overlapping content” helper.

## Result

Keep pages / numbered / starts-at metrics and `Download PDF`.

## Progress

`ToolProgressDialog`: Upload → Adding numbers → Ready.

---

# 4. Preserve

- `pageNumbersInspection` / `pageNumbersResult` flash keys.
- `scope`, `selection`, `starting_number`, `format`, `position`, `font_size` values.
- Validation and the selected-page count semantics.
- Analytics.

---

# 5. Supporting content

How page numbering works, position and format choices, “of N” behaviour, ranges, common uses, FAQs (vector text, existing numbers, mixed page sizes, deletion).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for page-numbers.
- Source assertions: position grid, format cards, live preview, `ToolProgressDialog`, no legacy shell.
- Keep existing page-numbers feature tests untouched.

---

# 8. Acceptance criteria

- Toolbar and settings stay in sync.
- Preview matches the submitted position/format closely.
- Payload and validation unchanged.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
