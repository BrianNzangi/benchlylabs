# UI-TOOL-ROLLOUT-001 Implementation Record

## Outcome

Added the shared single-file workbench primitives without touching Merge PDF or Create PDF:

- `ToolProgressDialog` — generic portaled processing dialog with focus trap, Escape close when idle, body scroll lock, focus restoration, vertical stepper, result metrics and download link.
- `ToolSingleFileStage` — empty drop zone, selected-file card with lazy PDF preview, Replace/Remove actions and inspected summary strip.
- `ToolFilePreview` — reusable lazy first-page renderer with CSS rotation and DOCX/non-PDF fallback.
- `ToolSettingsSection`, `ToolOptionCards`, `ToolField`, `ToolInlineNotice`, `ToolSummaryLine` — accessible settings primitives with brand/emerald/amber/red tones.
- `ToolHowTo`, `ToolWhatItDoes`, `ToolLimits`, `ToolUses`, `ToolFaq` — presentational supporting blocks using native `details`/`summary`.

## Important files

- `resources/js/components/tools/tool-progress-dialog.tsx`
- `resources/js/components/tools/tool-single-file-stage.tsx`
- `resources/js/components/tools/tool-file-preview.tsx`
- `resources/js/components/tools/tool-settings.tsx`
- `resources/js/components/tools/tool-supporting-content.tsx`
- `tests/Feature/ToolRolloutFoundationTest.php`

## Decisions

- The progress dialog accepts arbitrary steps and result metrics so tools are not forced into Merge PDF's shape.
- Merge and Create keep their bespoke dialogs and layout code.
- `ToolFilePreview` reuses the existing `PdfPreviewProvider` and `renderPdfPage` pipeline; PDF.js is not duplicated per tool.
- The preview re-observes when the selected file changes, so Replace updates the thumbnail.

## Verification

- `npx tsc --noEmit`: passed
- `pnpm run build`: passed
- Targeted Pest tests (`FileWorkflowMigrationTest`, `ToolRolloutFoundationTest`, `ToolRolloutTest`, `ToolWorkbenchTest`): 26 passed
- Full Pest suite: 486 passed
- Pint on changed PHP files: passed

## Universal privacy notice

- `ToolWorkbench` now owns the temporary-storage policy through `privacyTtlMinutes` and optional `privacyNote`.
- `PrivacyNotice` renders the single standard line: “Private temporary storage · files are automatically deleted after N minutes.”
- Every tool page passes `privacyTtlMinutes={limits.ttlMinutes}`; none imports `PrivacyNotice` or renders its own privacy banner.
- Canvas bottom lock lines, summary privacy sentences and generic result-card deletion notes were removed. Real result expiry timestamps remain.
- Protect and Unlock fold their password-privacy sentence into the same universal notice.

## Follow-up fix

- The first rollout wired `ToolFilePreview` without a `PdfPreviewProvider` on the migrated pages, so selecting a PDF threw `usePdfPreview must be used within a PdfPreviewProvider` and blanked the page.
- Every previewing tool is now wrapped in `PdfPreviewProvider`.
- `ToolFilePreview` now uses `useOptionalPdfPreview` with a local `openPdfDocument` fallback and cleanup, so a missing provider degrades to a local preview instead of crashing.
- Provider context is memoized to avoid re-running preview effects.
- Regression tests assert the provider wrapper for every previewing tool and the optional hook fallback.

## Limitations and deviations

- No tool page was migrated in this ticket.
- The dialog is a generic three-or-more-step pattern; Merge/Create remain separate by design.
- No backend, route, dependency or storage changes.
