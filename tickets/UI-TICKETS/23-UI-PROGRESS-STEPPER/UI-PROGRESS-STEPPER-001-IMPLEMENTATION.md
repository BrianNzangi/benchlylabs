# UI-PROGRESS-STEPPER-001 Implementation Record

## Outcome

Upload progress now uses a shared Base UI `Progress` component with a label and percentage value. The processing panel uses a compact horizontal stepper with indicators, separators and step content beneath.

All four native `<progress>` elements were removed.

## Decisions

### Progress primitive

`resources/js/components/ui/progress.tsx` wraps `@base-ui/react/progress`:

- `Progress` composes a label/value row above a `Track`/`Indicator`.
- `ProgressLabel` and `ProgressValue` wrap the Base UI label/value parts.
- `ProgressValue` defaults to `Math.round(value)%` when no children are supplied.
- Track: `h-2` rounded slate, indicator: `bg-brand-secondary` with a width transition.

Usage:

```tsx
<Progress value={progress} className="mt-4 w-full">
    <ProgressLabel>Upload progress</ProgressLabel>
    <ProgressValue/>
</Progress>
```

Applied in `ToolSingleFileStage`, the panel's upload step, `create.tsx` and `merge.tsx`.

### Horizontal stepper

`ToolProgressPanel` now renders:

- `Stepper` horizontal (no vertical orientation), controlled by `currentStep`.
- `StepperNav className="mb-4"`.
- `StepperIndicator size-5 border-2`:
  - active: brand border/background + white dot
  - completed: emerald border/background + check
  - loading: spinner
  - inactive: white background + slate border
  - error: red active state
- `StepperSeparator` slate with emerald completed state.
- `StepperPanel` keeps the bordered content card; step 1 renders the new Progress, middle steps render processing/error, the final step renders the completion copy.

Step titles remain as `aria-label`s and in the panel copy; the previous vertical title list is gone, matching the supplied pattern.

## Important files

- `resources/js/components/ui/progress.tsx` — new Base UI progress primitive
- `resources/js/components/tools/tool-single-file-stage.tsx` — labelled upload progress
- `resources/js/components/tools/tool-progress-panel.tsx` — horizontal stepper + progress
- `resources/js/pages/tools/pdf/create.tsx`, `merge.tsx` — upload progress
- `tests/Feature/ToolRolloutFoundationTest.php` — progress/stepper contracts

## Verification

- Full Pest suite: 582 passed, 5,188 assertions
- Focused tool tests: 54 passed, 788 assertions
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`
- `pnpm run build` (client + SSR): passed
- CSS: 94.84 kB (18.36 kB gzip)
- JavaScript: 1,165.91 kB (313.03 kB gzip)
- `<progress` search in `resources/js`: 0 matches

## Limitations and deviations

- Step titles are no longer visible next to the indicators; they remain screen-reader labels and appear in the panel copy. Adding visible titles under each indicator would require a follow-up layout change.
- Browser visual QA was not run. Check the horizontal stepper with a 3-step tool, the error state, and the upload progress in Create and Merge.
- The progress value is rounded to a whole percentage.
- No new dependency, route, or backend change.
