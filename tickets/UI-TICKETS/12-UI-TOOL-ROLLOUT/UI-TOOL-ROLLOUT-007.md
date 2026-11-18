# UI-TOOL-ROLLOUT-007 — Protect PDF Workbench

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

Move `/pdf/protect` onto the reference workbench while keeping the AES-256 pipeline and password-safety rules.

---

# 2. Current state

- Page: `resources/js/pages/tools/pdf/protect.tsx`
- Routes: `POST /pdf/protect/inspect`, `POST /pdf/protect/process`.
- Flow: upload → inspect → password + confirmation → process.

---

# 3. Target UI

## Header

- Title: `Protect PDF`.
- CTA: `Protect PDF`, enabled when both passwords pass client checks.

## Toolbar

- `Replace file`.
- Optional `AES-256` security chip.
- Stat: `{pages} pages · {size}`.

## Canvas

- Empty: white `FileDropZone`.
- Selected: `ToolSingleFileStage`.
- Inspected:
  - Page-1 preview.
  - `ToolSettingsSection` "Password protection" with Password and Confirm password fields, each with a show/hide toggle.
  - Helper copy: minimum 8 characters, password required to open the file.
  - Inline validation for mismatch and length, matching current messages.
  - A privacy note: password is never stored or logged.

## Result

Keep the pages metric and `Download protected PDF`.

## Progress

`ToolProgressDialog`: Upload → Encrypting → Ready.

---

# 4. Preserve

- `protectInspection` / `protectResult` flash keys.
- Password field names (`password`, `password_confirmation`) and clearing after submit.
- Minimum length, mismatch validation and error messages.
- No password in analytics, logs or DOM after success.

---

# 5. Supporting content

How protection works, AES-256, choosing a password, what happens if it is lost, common uses, FAQs (unlock flow, permissions, encrypted inputs, TTL).

---

# 6. Advertising

`tool-top`; interstitial when inspected and idle; `showResultAd={false}`; no rails.

---

# 7. Tests

- Update the migration test for protect.
- Extend the “never sends protection passwords into analytics” test to cover the new layout.
- Source assertions: password reveal toggles, `ToolProgressDialog`, no legacy shell.
- Keep existing protect feature tests untouched.

---

# 8. Acceptance criteria

- Passwords are cleared after success and on reset.
- Validation and payload names are unchanged.
- Password fields have correct `autoComplete` values.
- TypeScript, build, full suite and Pint pass.
- Implementation record written.
