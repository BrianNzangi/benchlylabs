# PDF-PROTECT-001 — Implementation

## Status

Implemented on 2026-10-05.

## Delivered

- Added `/pdf/protect` with inspect and process endpoints.
- Reused the existing single-PDF validation, encrypted-source rejection, private operation storage, capability lifecycle, output validation, and secure download flow.
- Added server-side password validation: 8–128 characters, confirmation required, no trimming or composition rules.
- Added `ProtectPdf` orchestration and `QpdfProcessor::protect()` using qpdf 12.4.2 AES-256 (`--bits=256`) with separate random owner password semantics.
- Added a React UI with password and confirmation inputs, accessible visibility toggle, non-recovery warning, client-side guidance, processing state, result download, and password clearing after completion/reset.
- Added unit coverage for encrypted output handling and secret absence from operation metadata.

## Password handling

The exact password is sent only in the POST body. It is not written to operation metadata, session, database, URLs, filenames, analytics, logs, or responses. It is not trimmed. Unicode is passed unchanged to qpdf; qpdf 12.4.2 accepts text password arguments, but broader Unicode compatibility should receive additional viewer-specific testing before being marketed. The current qpdf CLI exposes password arguments to the local process invocation because qpdf 12.4.2's documented encryption interface provides password options but no stdin/file-descriptor password mode. No password file is created; the generated owner password exists only in memory and is unset in `finally`.

## qpdf verification

Local qpdf help was inspected with `qpdf --help=encryption`. The selected command uses `--encrypt --user-password=... --owner-password=... --bits=256 -- input output`. A disposable local run reported AESv3 for file, stream, and string encryption and demonstrated wrong-password rejection. The repository's tiny `valid.pdf` fixture is structurally damaged and qpdf repaired it with warnings, so clean correct-password/no-password/page-integrity verification should be repeated with a valid multi-page fixture in the Herd environment.

## Important files

- `app/Actions/Tools/Pdf/ProtectPdf.php`
- `app/Actions/Tools/Pdf/ProtectPdfResult.php`
- `app/Http/Controllers/Tools/Pdf/ProtectPdfController.php`
- `app/Http/Controllers/Tools/Pdf/ProtectPdfInspectionController.php`
- `app/Http/Requests/Tools/Pdf/ProtectPdfRequest.php`
- `app/Http/Requests/Tools/Pdf/InspectProtectPdfRequest.php`
- `resources/js/pages/tools/pdf/protect.tsx`
- `tests/Unit/Actions/Tools/Pdf/ProtectPdfTest.php`

## Verification

- qpdf 12.4.2 help inspected; AES-256/AESv3 output observed in a disposable run.
- `pnpm exec tsc --noEmit` — passed.
- `pnpm build` — passed.
- PHP/Pest and Pint remain unavailable because PHP/Herd is not on this shell's PATH. They must be run from the Herd PHP environment; no PHP test totals are reported as passing.
- Automated browser visual QA was unavailable; manual desktop/mobile/password/download QA remains pending.

## Configuration and scope

No new packages, tables, queues, Redis, R2, or persistent secret storage were added. Production must enforce HTTPS for password submission. The existing upload limit is reused.

## Workspace alignment with JPG to PDF — 2026-12-28

- Improved the post-upload workspace in the shared `ToolSingleFileStage`: full-width white document workspace card with a ready heading, filename/format/size summary, preview card, format/size/page stat tiles, preview modal trigger, and mobile submit slot. This replaces the narrow centered thumbnail for uploaded PDF stages across the single-file PDF tools.
- `/pdf/protect` now renders its inspected file with the shared `UploadedPdfTable`: Name, Pages, Size, and Status columns; thumbnail preview; Uploaded state; status badge; file actions menu (View, Replace, Open with, More apps); direct delete button; and the footer note “Encrypted with AES-256”.
- Removed the legacy workflow action footer (`Convert another PDF` / `Change action`) from every PDF tool result page and deleted the obsolete `FileWorkflowActions` / `FileActionRecommendations` components. Result screens now rely solely on the shared result workspace/sidebar actions.
- Removed the transient “File selected” card from `ToolSingleFileStage`: when no inspection exists the shared upload dropzone is shown, and Keep editing re-inspects into the current uploaded-file screen instead of that intermediate state.
- Aligned `/pdf/protect` with the `/pdf/to-word` workbench style: shared hero upload stage, `ToolSidebar` empty state (`Add a PDF to start`, `Add PDF`), side-by-side `Replace` and `New task` actions, filename workspace header with `1 file · pages` summary, result sidebar, and conditional progress panel for inspection/upload and processing.
- Added `tool_started` and `tool_failed` analytics, plus safe `source_page_count` on completion. Passwords remain excluded from analytics and persistence.
- Keep editing now re-inspects the source to issue a fresh capability and clears password state. Processing errors also clear both password fields.
- Password inputs and visibility toggles disable during processing. Added concise non-recovery guidance, `aria-invalid`/`aria-describedby` error association, and shared client-side PDF validation.
- Updated `tests/Feature/ToolRolloutTest.php` to lock in the workflow alignment.

Verification on 2026-12-28:

- `pnpm exec tsc --noEmit` — passed.
- `pnpm run build` — passed (client and SSR).
- `vendor/bin/pint --dirty --format agent` — passed.
- `ToolRolloutTest`, `ToolInlineWorkspaceTest`, `FileWorkflowMigrationTest`, `ToolRolloutFoundationTest` — 37 tests, 36 passed, 1 pre-existing failure (`ToolRolloutFoundationTest` expects `"Open with"` inside `tool-result-workspace.tsx`; the copy now lives in shared `ResultFileActions`).
- `ToolWorkbenchTest`, `UniversalFileHandoffTest`, `BrandSystemTest` — 20 tests, 599 assertions passed.
- `JpgToPdfTest`, `PdfToJpgTest`, `OcrPdfTest`, `RealJpgToPdfTest`, `ProtectPdfTest` — 39 tests, 271 assertions passed.
- Headless Chrome CDP: upload, inspect, protect with matching password, result download link, Keep editing clearing passwords and re-inspecting with a fresh capability, then protecting again all passed with zero console errors.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
