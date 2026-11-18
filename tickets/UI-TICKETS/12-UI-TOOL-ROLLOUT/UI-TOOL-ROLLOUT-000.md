# UI-TOOL-ROLLOUT-000 — Tool Workbench Rollout Charter

## Status

```text
COMPLETE
```

---

# 1. Purpose

Merge PDF (`/pdf/merge`) and Create PDF (`/pdf/create`) have been rebuilt on the new app-style tool workbench. The remaining fourteen operational PDF tools still use the legacy `ToolPageShell` + `FileToolWorkspace` layout.

This charter defines the shared rules for migrating the rest of the tools. Every tool ticket in this family inherits these rules.

---

# 2. Reference implementations

Do not rewrite or refactor these while working on another ticket:

```text
resources/js/pages/tools/pdf/merge.tsx
resources/js/pages/tools/pdf/create.tsx
resources/js/components/tools/tool-workbench.tsx
resources/js/components/tools/tool-toolbar.tsx
resources/js/components/tools/pdf/merge-*
resources/js/components/tools/pdf/create-pdf-*
resources/js/components/tools/pdf/pdf-preview-provider.tsx
resources/js/lib/pdf-preview.ts
resources/js/components/ads/floating-interstitial.tsx
resources/js/components/reui/stepper.tsx
```

Any change to a shared component must be additive and must keep merge/create behaviour and `tests/Feature/ToolWorkbenchTest.php` green.

---

# 3. Shared UI conventions

Every migrated tool page uses:

```tsx
<AppLayout showHeader={false}>
    <ToolWorkbench
        title={tool.name}
        description="…"
        ads={ads}
        actions={…}      // rounded-full primary CTA
        toolbar={…}      // hidden on result
        privacy={…}
        supporting={…}
        related={…}
        showResultAd={false}
    >
        …
    </ToolWorkbench>
    <FloatingInterstitial placement="tool-interstitial" config={ads} visible={…}/>
</AppLayout>
```

## Header

- Logo left, tool name centered, primary CTA right.
- CTA uses `rounded-full bg-brand-secondary`, hidden on result.
- A `sm:hidden` duplicate CTA sits at the bottom of the canvas.

## Toolbar

- Sticky under the header, `ToolToolbar` inside `ToolWorkbench`.
- Use `ToolToolbarButton`, `ToolToolbarDivider`, `ToolToolbarStat`, `ToolSegmentedControl`, and `Popover` for choices.
- Destructive actions live inside a split-button or overflow popover, not as a bare toolbar button.
- Stat pill shows real data only (`N pages · size`, `N images · size`, etc.). Never fake counts.

## Canvas

- Light `var(--background)` canvas from `ToolWorkbench`.
- PDF files show a real first-page preview through `PdfPreviewProvider` / `renderPdfPage`; no PDF.js work is duplicated per tool.
- Settings use the shared option cards / section primitives from UI-TOOL-ROLLOUT-001.
- White surfaces for uploader, cards and settings.

## Result and progress

- Processing uses the shared `ToolProgressDialog`: Upload → Process → Ready, with the download inside the dialog.
- Keep the tool's existing result card for success, retry and edge states.
- `showResultAd={false}`; the interstitial fills the idle configuration state.

## Supporting content

Use the merge style: how-to, what the tool does, limits, common uses, 4–6 tool-specific FAQs, privacy. No keyword stuffing.

## Advertising

- `tool-top` above the canvas.
- `FloatingInterstitial placement="tool-interstitial"` when the tool is configured and idle.
- No left/right ad rails.
- `content-inline` may live inside supporting content only.

---

# 4. Behaviour that must not change

- All existing routes, request payloads, validation messages, limits and result shapes.
- File handoff (`FileWorkflowHandoff` or `claimFileHandoff`).
- Analytics events and payloads, including redaction rules.
- SEO props, canonical URLs, related tools.
- No database, queue, storage or dependency changes.

---

# 5. Definition of done

Every tool ticket is complete when:

1. The page renders on `ToolWorkbench` with the reference header and toolbar.
2. The full flow works: empty state → upload → inspect/configure → process → result → reset.
3. Existing backend contracts are untouched.
4. `tests/Feature/FileWorkflowMigrationTest.php` is updated for that tool.
5. A focused source-contract test exists for the new chrome and controls.
6. `npx tsc --noEmit`, `pnpm run build`, `php artisan test --compact`, and Pint (when PHP changed) pass.
7. The implementation record is written next to the ticket.

---

# 6. Rollout order

```text
000  Rollout charter (this file)
001  Shared single-file workbench primitives
002  Compress PDF
003  Split PDF
004  Rotate PDF
005  Delete PDF Pages
006  Extract PDF Pages
007  Protect PDF
008  Unlock PDF
009  OCR PDF
010  PDF to JPG
011  JPG to PDF
012  PDF to Word
013  Word to PDF
014  Add Page Numbers
015  Watermark PDF
016  Closeout and legacy shell retirement
```

---

# 7. Guardrails

- Keep every change the user has already made to Merge PDF and Create PDF.
- Do not delete tests or legacy files without explicit approval.
- Do not migrate a tool and redesign its backend at the same time.
- One tool per ticket. If a migration reveals a shared UI problem, fix it additively in the foundation components and note it in the implementation record.
