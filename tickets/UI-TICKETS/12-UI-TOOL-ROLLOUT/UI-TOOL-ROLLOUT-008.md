# UI-TOOL-ROLLOUT-008 — Unlock PDF Workbench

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

Move `/pdf/unlock` onto the reference workbench with a focused password step.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/unlock.tsx`
- Routes: `POST /pdf/unlock/inspect`, `POST /pdf/unlock/process`.
- Flow: upload → inspect → current password → process.

---

# 3. Target UI

## Header

- Title: `Unlock PDF`.
- CTA: `Unlock PDF`, enabled when a password is entered.

## Toolbar

- `Replace file`.
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page-1 preview.
  - `ToolSettingsSection` "Password" with reveal toggle and `autoComplete="current-password"`.
  - Privacy note: password is used only for processing and never stored or logged.

## Result

Keep the pages metric and `Download unlocked PDF`.

## Progress

`ToolProgressDialog`: Upload → Removing protection → Ready.

---

# 4. Preserve

- `unlockInspection` / `unlockResult` flash keys.
- Password field name and clearing after success/reset.
- Error messages from the backend.
- No password in analytics or logs.

---

# 5. Supporting content

How unlocking works, using only a password you own, common cases, FAQs (forgotten password, permissions, protection after unlock, TTL).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for unlock.
- Reuse the password-analytics guard.
- Source assertions: reveal toggle, `autoComplete`, `ToolProgressDialog`, no legacy shell.
- Keep existing unlock feature tests untouched.

---

# 8. Acceptance criteria

- Password is cleared after success and reset.
- Requests and validation are unchanged.
- The CTA and Enter key submit correctly.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
