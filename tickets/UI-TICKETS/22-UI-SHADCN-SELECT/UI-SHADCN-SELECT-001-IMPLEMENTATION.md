# UI-SHADCN-SELECT-001 Implementation Record

## Outcome

Every tool dropdown now uses the shadcn/Radix `Select` primitives. The custom `NativeSelect` wrapper was deleted.

A new `ToolSelectField` wraps `ToolField` plus `Select`/`SelectTrigger`/`SelectContent`/`SelectItem`/`SelectValue`, keeping the existing tool label styling.

## Decisions

### ToolSelectField

```tsx
export function ToolSelectField({label, id, value, onValueChange, options, help, disabled, className}) {
    return <ToolField label={label} htmlFor={id} help={help} className={className}>
        <Select value={value} onValueChange={onValueChange} disabled={disabled}>
            <SelectTrigger id={id} aria-label={label}><SelectValue/></SelectTrigger>
            <SelectContent>{options.map(option => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
        </Select>
    </ToolField>;
}
```

Numeric state is converted at the boundary:

- Watermark rotation: `String(rotation)` ↔ `Number(value) as Rotation`.
- Watermark size/opacity and Page Numbers font size: `String(number)` ↔ `Number(value)`.
- Language/orientation: strings passed through, with `as Orientation` where needed.

### Migrated dropdowns

- Watermark: Rotation, Size, Opacity (inside the Style popover).
- Page Numbers: Font size.
- OCR: Language.
- PDF to Word: Language.
- JPG to PDF: Orientation.
- Create editor: Page size and Font size through the existing `SelectField` wrapper.

`NativeSelect` and its `forwardRef`/`SelectHTMLAttributes` imports were removed from `components/ui/select.tsx`.

## Important files

- `resources/js/components/tools/tool-settings.tsx` — `ToolSelectField`
- `resources/js/components/ui/select.tsx` — native wrapper removed
- `resources/js/pages/tools/pdf/watermark.tsx`
- `resources/js/pages/tools/pdf/page-numbers.tsx`
- `resources/js/pages/tools/pdf/ocr.tsx`
- `resources/js/pages/tools/pdf/to-word.tsx`
- `resources/js/pages/tools/pdf/from-jpg.tsx`
- `resources/js/components/tools/pdf/create-pdf-inspector.tsx`
- `tests/Feature/ToolRolloutTest.php`, `tests/Feature/ToolRolloutFoundationTest.php`

## Verification

- Full Pest suite: 581 passed, 5,168 assertions
- Focused tool tests: 53 passed, 768 assertions
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`
- `pnpm run build` (client + SSR): passed
- CSS: 94.23 kB (18.31 kB gzip)
- JavaScript: 1,162.58 kB (311.68 kB gzip)
- `NativeSelect` search in `resources/js`: 0 matches

## Limitations and deviations

- Browser visual QA was not run. The watermark Style popover now nests Radix Select inside Radix Popover; verify the select opens above the popover and does not dismiss it when an option is chosen. If it does, set `modal={false}` on the Select or move those three selects out of the Style popover.
- Removing `NativeSelect` is a code cleanup only; no routes, data or request behavior changed.
- The create editor uses `SelectField` (which uses the shared `Field` component) rather than `ToolSelectField`, matching its existing label markup.
