# UI-TOOL-ROLLOUT-016 — Closeout and Legacy Shell Retirement

## Status

```text
COMPLETE
```

Prerequisites:

```text
UI-TOOL-ROLLOUT-002 through UI-TOOL-ROLLOUT-015
```

---

# 1. Objective

Close the rollout: every operational PDF tool renders on `ToolWorkbench`, the legacy single-file shell is no longer used, and the tests document the final state.

---

# 2. Scope

- Confirm all 16 tools use:
  - `AppLayout showHeader={false}`,
  - `ToolWorkbench`,
  - `ToolProgressDialog` (or the merge/create bespoke equivalent),
  - the interstitial ad pattern,
  - no left/right rails.
- Remove remaining imports of:
  - `ToolPageShell`,
  - `FileToolWorkspace` / `ToolWorkspace` where unused,
  - `AdSlot placement="tool-result"` inside tool workspaces,
  - inline `content-inline` outside supporting content.
- Keep Merge PDF and Create PDF exactly as they are.

---

# 3. Tests

- Rewrite `tests/Feature/FileWorkflowMigrationTest.php` so the per-tool exceptions disappear:

```text
every tool source contains ToolWorkbench
no tool source contains ToolPageShell
no tool source contains FileToolWorkspace
```

- Update `tests/Feature/FoundationConfigurationTest.php` only if the shared shell contract moved.
- Keep all tool-specific feature tests untouched.
- Add a final source assertion that no page imports `ToolPageShell`.

---

# 4. Cleanup rules

- Do **not** delete `ToolPageShell`, `FileToolWorkspace`, `SelectedPdfList`, `SelectedJpgList` or any test without explicit approval. Mark them deprecated in code comments if they become unused.
- Do not remove ad placements from `config/advertising.php`; `tool-left` / `tool-right` stay defined even if no tool uses them.
- No backend changes.

---

# 5. Verification

- `npx tsc --noEmit`
- `pnpm run build`
- `php artisan test --compact`
- `vendor/bin/pint --dirty --format agent`
- Manual pass over all 16 routes: empty state, upload, configure, process, result, reset, ads, mobile toolbar, light/dark.

---

# 6. Acceptance criteria

- All tool pages share the reference chrome.
- No regressions in merge or create.
- No legacy shell usage remains in tool pages.
- Full suite green.
- Implementation record written with the final route inventory and test counts.
