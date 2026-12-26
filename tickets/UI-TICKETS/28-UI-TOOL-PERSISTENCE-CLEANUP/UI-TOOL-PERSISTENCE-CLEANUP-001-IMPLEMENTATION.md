# UI-TOOL-PERSISTENCE-CLEANUP-001 Implementation Record

## Persistence

New `resources/js/lib/tool-persistence.ts`:

- Uses IndexedDB database `benchly-tools`, object store `tool-state`, keyed per tool (`tool:merge`, `tool:compress`, etc.).
- Stores the actual `File` objects, inspection result, form settings, source format and result payload.
- Restores state on page load and rehydrates the tool forms, inspection and result panel.
- Uses the server inspection/result `expiresAt` when available; otherwise falls back to the tool's `ttlMinutes`. Expired records are deleted on read and skipped on write.
- Removes persisted state when the snapshot becomes empty (New task, Remove, Replace reset) or when expired.
- Passwords for Protect PDF and Unlock PDF are stripped before saving and restored as empty strings.

Integration:

- 13 single-file tools use `useSingleFileToolPersistence`.
- Merge PDF and JPG to PDF use `useToolPersistence` for multi-file state, view/sort settings, inspection and result.
- Create PDF was not changed because it uses its own editor draft persistence.

## Workspace cleanup

- Removed Related tools blocks from all 16 PDF tool pages.
- Removed `related` from `ToolWorkbench`.
- Removed all supporting content sections from all 16 pages and deleted `tool-supporting-content.tsx` and `merge-supporting-content.tsx`.
- Removed `supporting` from `ToolWorkbench`.
- Bottom `tool-result` ad now sits in a full-height flex workspace column and uses `sticky bottom-0 mt-auto` so it rests at the bottom of the viewport for short pages and stays pinned while a long workspace scrolls.
- Existing sidebar footer deletion notice remains.

## Verification

- Affected Pest files: **58 passed, 1,220 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: passed (client + SSR).
- `pnpm exec tsc --noEmit`: only two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`.
- Headless Chrome checks:
  - `/pdf/merge`: added two PDFs, refreshed the page, both files, previews, count and sidebar state restored; no Related tools or supporting content; bottom ad at page end.
  - `/pdf/compress`: added a PDF, inspected, refreshed, file + preview + Compression level settings restored; no Related tools or supporting content; bottom ad at page end.
  - No console errors.

## Limitations and deviations

- Persistence is per-browser/profile and obeys the existing tool TTL; it does not sync across devices.
- Password fields are never persisted.
- Full Pest suite was not run in this turn; only affected tool tests were run.
