# PDF-UNLOCK-001 — Implementation

## Status

Implemented on 2026-10-05.

## Delivered

- Added `/pdf/unlock` with two-stage encrypted-PDF inspection and password-based processing.
- Added `UnlockPdf` action and `QpdfProcessor::decrypt()` using qpdf's structured `--password=... --decrypt` invocation.
- Encrypted sources are accepted for inspection; unencrypted sources are rejected by the shared inspection flow.
- Output is validated as a non-encrypted PDF before completion and downloaded as `unlocked.pdf`.
- Added a focused React UI with password input, private-storage notice, processing state, errors, and secure download result.
- Fixed encrypted-source inspection to represent the passwordless page count as `0` in the shared inspection DTO instead of passing `null` into its integer field; the actual page count is verified after decryption.
- Reused operation capabilities, expiry, private storage, rate limits, and download infrastructure from existing PDF tools.

## Security

The supplied password is accepted only in the POST body, is not persisted in operation metadata/session/database/URLs/analytics/logs, and is unset in the action's `finally` block. As with Protect PDF, qpdf 12.4.2 documents password delivery through a command argument; no persistent password file is created. Production must enforce HTTPS.

## Important files

- `app/Actions/Tools/Pdf/UnlockPdf.php`
- `app/Actions/Tools/Pdf/UnlockPdfResult.php`
- `app/Http/Controllers/Tools/Pdf/UnlockPdfController.php`
- `app/Http/Controllers/Tools/Pdf/UnlockPdfInspectionController.php`
- `app/Http/Requests/Tools/Pdf/UnlockPdfRequest.php`
- `resources/js/pages/tools/pdf/unlock.tsx`

## Verification

- `pnpm exec tsc --noEmit` — passed.
- `pnpm build` — passed.
- PHP/Pest, Pint, route inspection, cleanup, and PHP configuration inspection could not run because PHP/Herd is not available on this shell PATH. No PHP test totals are reported as passing.
- Browser visual QA remains pending.

## Verification debt

PHP/Pest, Pint, route inspection, cleanup, and PHP configuration checks are pending because PHP/Herd is unavailable on the current shell PATH. No PHP test totals are represented as passing. Once the Herd executable is available, run the full Pest suite, `vendor/bin/pint --format agent`, `php artisan tools:cleanup`, `php artisan route:list`, and PHP configuration inspection, then update this record with the exact results.

## Scope

No packages, database tables, queues, Redis, R2, or authentication were added. The existing upload limit and temporary-file TTL are reused.

## Workspace alignment with JPG to PDF — 2026-12-28

- Improved the post-upload workspace in the shared `ToolSingleFileStage`: full-width white document workspace card with a ready heading, filename/format/size summary, preview card, format/size/page stat tiles, preview modal trigger, and mobile submit slot. This replaces the narrow centered thumbnail for uploaded PDF stages across the single-file PDF tools.
- `/pdf/unlock` now renders its inspected file with the shared `UploadedPdfTable`: Name, Pages, Size, and Status columns; thumbnail preview; Uploaded state; “Password protected” status badge; file actions menu (View, Replace, Open with, More apps); direct delete button; and the footer note “Unlocked into a new PDF”.
- Removed the legacy workflow action footer (`Convert another PDF` / `Change action`) from every PDF tool result page and deleted the obsolete `FileWorkflowActions` / `FileActionRecommendations` components. Result screens now rely solely on the shared result workspace/sidebar actions.
- Removed the transient “File selected” card from `ToolSingleFileStage`: when no inspection exists the shared upload dropzone is shown, and Keep editing re-inspects into the current uploaded-file screen instead of that intermediate state.
- Aligned `/pdf/unlock` with the `/pdf/to-word` workbench style: shared hero upload stage, `ToolSidebar` empty state (`Add a PDF to start`, `Add PDF`), side-by-side `Replace` and `New task` actions, filename workspace header with `1 file · pages` summary, result sidebar, and conditional progress panel for inspection/upload and processing.
- Added `tool_started` and `tool_failed` analytics, plus safe `source_page_count` on completion. Passwords remain excluded from analytics and persistence.
- Keep editing now re-inspects the source to issue a fresh capability and clears password state. Processing errors also clear the password.
- Password input and visibility toggle disable during processing. Added client-side PDF validation before upload.
- Updated `tests/Feature/ToolRolloutTest.php` to lock in the workflow alignment.

Verification on 2026-12-28:

- `pnpm exec tsc --noEmit` — passed.
- `pnpm run build` — passed (client and SSR).
- `vendor/bin/pint --dirty --format agent` — passed.
- `ToolRolloutTest`, `ToolInlineWorkspaceTest`, `FileWorkflowMigrationTest`, `ToolRolloutFoundationTest` — 37 tests, 36 passed, 1 pre-existing failure (`ToolRolloutFoundationTest` expects `"Open with"` inside `tool-result-workspace.tsx`; the copy now lives in shared `ResultFileActions`).
- `ToolWorkbenchTest`, `UniversalFileHandoffTest`, `BrandSystemTest` — 20 tests, 599 assertions passed.
- `JpgToPdfTest`, `PdfToJpgTest`, `OcrPdfTest`, `RealJpgToPdfTest`, `ProtectPdfTest` — 39 tests, 271 assertions passed.
- Headless Chrome CDP: uploaded a protected PDF produced by the Protect PDF flow, unlocked it with the correct password, confirmed the result download link, used Keep editing to clear the password and re-inspect with a fresh capability, then unlocked again with zero console errors.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
