# PDF-MERGE-001 — Implementation

## Status

Implemented on 2026-10-04.

## Delivered

- Added a dedicated Inertia page at `GET /pdf/merge` with multi-file drag/drop and picker input.
- Added an accessible ordered file list with native drag reordering, explicit move-up/move-down controls, removal, file counts, and aggregate size feedback.
- Added upload progress, processing state, safe validation errors, completion details, private download, reset flow, responsive layout, and the required ad placements.
- The client now distinguishes real browser upload progress from the subsequent server-side merge and verification phase; localhost uploads may reach 100% nearly instantly.
- Indexed backend validation errors are surfaced in the workspace instead of silently returning to an enabled Merge button, and successful flash results are rehydrated reliably after the Inertia redirect.
- Added `POST /pdf/merge` behind the named `tools` rate limiter.
- Enforced 2–20 files, PDF MIME/structure validation, 50 MB per-file limits, a configurable 100 MB aggregate limit, and encrypted-PDF rejection.
- Reused the PDF inspector results from request validation so inputs are not structurally inspected twice.
- Added a merge action that writes inputs to controlled private operation paths in the selected order and calls qpdf with a structured argument array.
- Re-inspected the generated PDF and required its page count to equal the sum of all input page counts before exposing a download.
- Reused hashed capability tokens and automatic expiry; downloads use `merged.pdf`, `application/pdf`, `X-Content-Type-Options: nosniff`, and `Cache-Control: private, no-store` semantics.
- Added sanitized operational logging with operation ID, counts, bytes, duration, and failure category only.
- Added safe handling for requests rejected by PHP's body-size limit.
- Added analytics calls for view, start, completion, failure, and download without filenames, tokens, paths, or other sensitive values.

## Configuration

```dotenv
TOOLS_MAX_UPLOAD_SIZE_MB=50
TOOLS_MAX_OPERATION_SIZE_MB=100
TOOLS_MAX_FILES=20
TOOLS_TEMPORARY_FILE_TTL=60
TOOLS_RATE_LIMIT=30
TOOL_DOWNLOAD_RATE_LIMIT=60
PDF_QPDF_BINARY=qpdf
PDF_PROCESS_TIMEOUT=30
```

Production PHP, web-server, and proxy request-body limits must exceed the 100 MB aggregate application limit enough to allow multipart overhead.

## Cloudflare recommendation

Cloudflare R2 is a good next step for durable private upload transport and multi-instance deployments, but it should not replace local scratch storage used by qpdf. The recommended later architecture is direct browser upload to private R2 keys through short-lived presigned PUT URLs, server-side validation, worker download to isolated local scratch space, processing, verified result upload, and a short-lived download capability. Add R2 lifecycle expiry as defense in depth. This ticket deliberately retains the simpler private local workflow and introduces no cloud dependency.

## Verification coverage

- Request tests cover file-count boundaries, non-PDF rejection, aggregate limits, and encrypted PDFs.
- Action tests cover input order, safe result metadata, output page-count verification, and cleanup on failure.
- Controller tests cover the successful flash response and named rate limiter.
- Processor tests assert exact structured qpdf merge arguments.
- Public-page tests assert the dedicated component and server-provided limits.
- Download tests assert filename, PDF content type, no-store/private caching, and nosniff.
- Production frontend build and complete Laravel test suite are part of final verification.

## Operational note

qpdf 12.4.2 is installed locally and the application is configured with its absolute executable path. Herd PHP 8.4 now allows 50 MB per uploaded file and a 128 MB request body. The original PHP configuration is preserved at `C:\Users\Nzzangi\.config\herd\bin\php84\php.ini.codex-backup-20261004`.

## Ad and Supporting Content Revision — 2026-11-17

Updated `/pdf/merge` to match the Create PDF ad policy and expand the page guidance.

### Delivered changes

- Added the shared `FloatingInterstitial` with placement `tool-interstitial`.
  - Appears after at least one PDF is added and the workbench is idle.
  - Hidden during upload/merge and while the result is displayed.
  - Reuses the shared once-per-session dismissal key used by Create PDF.
- Removed the `content-inline` and `tool-result` ads from merge.
- Merge now uses only the top `tool-top` ad plus the floating interstitial.
- Extracted supporting content to `merge-supporting-content.tsx` with:
  - a five-step merge guide,
  - merge behavior explanation,
  - dynamic file limits,
  - common uses,
  - six FAQ entries,
  - links to Rotate, Extract Pages, Delete Pages, and Unlock.
- All claims are limited to the verified qpdf behavior: pages are copied in order, original page geometry/content are retained, no rasterization is used, encrypted files are rejected, and files use private temporary storage.
- Supporting sections are constrained to `max-w-3xl` and rendered vertically in a single column.

### Files changed

```text
resources/js/components/tools/pdf/merge-supporting-content.tsx
resources/js/pages/tools/pdf/merge.tsx
tests/Feature/ToolWorkbenchTest.php
```

### Verification

```text
Focused merge/toolbar tests: 11 passed, 95 assertions
Full suite:                  465 passed, 3,270 assertions
Pint:                        passed
TypeScript:                  passed
Vite production build:       passed
```

Headless Chrome QA against the production build:

```text
top ad / interstitial / inline / result / right:
  before files: 1 / 0 / 0 / 0 / 0
  after files:  1 / 1 / 0 / 0 / 0
  after merge:  1 / 0 / 0 / 0 / 0
interstitial: appeared after two PDFs, close button present
supporting copy: all sections and 6 FAQs rendered
mobile 390px: no horizontal overflow; copy and FAQ present
merge: two inputs produced a 3-page merged.pdf
download: HTTP 200, application/pdf, %PDF-, 42,885 bytes
qpdf: valid, unencrypted, 3 pages
console/page errors: none
```

### Limitations

- The interstitial is shared once per browser session with Create PDF, so a dismissal in either tool suppresses it in the other for that session.
- The FAQ intentionally avoids claims about forms, bookmarks, signatures, or link preservation that are not explicitly verified by this merge implementation.

## Merge Progress Modal Revision — 2026-11-17

Replaced the inline-only merge feedback with a focused progress dialog.

### Delivered changes

- Added `resources/js/components/tools/pdf/merge-progress-dialog.tsx`.
  - Opens immediately when Merge PDFs is clicked.
  - Uses a vertical ReUI `Stepper` with three states: Uploading PDFs, Merging and verifying, Ready to download.
  - Completed indicators use check icons; the active loading step uses a spinner; pending steps are disabled.
  - Shows real upload progress only; no invented server percentage.
  - Locks dismissal while processing: no close button, Escape/backdrop ignored.
  - Success state ends with **Download merged PDF** as the final action.
  - Download closes the modal and resets to the upload screen.
  - Error state shows safe messages and a final **Back to files** action.
  - Locks body scroll, traps Tab, focuses the active action, and restores focus on close.
  - Portals to `document.body` and fits mobile viewports.
- Installed the ReUI stepper with `pnpm dlx shadcn@latest add @reui/c-stepper-14`, moved it to `resources/js/components/reui/stepper.tsx`, switched its utility import to `@/lib/utils`, and removed the unintended `cn` package.
- Added `@base-ui/react` as the stepper runtime dependency.
- Updated `merge.tsx` with `progressOpen`, immediate stage transition, modal wiring, and a focusable result region after success.
- Successful modal close and download now reset the workflow to the blank upload screen:
  - files cleared,
  - result cleared,
  - view reset to Files,
  - focus moved to the dropzone.
- Error close keeps selected files so the user can retry.
- Removed the duplicate form-footer privacy sentence; the workbench-level privacy notice remains the single source.

### Files changed

```text
resources/js/components/reui/stepper.tsx
resources/js/components/tools/pdf/merge-progress-dialog.tsx
resources/js/pages/tools/pdf/merge.tsx
package.json
pnpm-lock.yaml
tests/Feature/ToolWorkbenchTest.php
```

### Verification

```text
Focused merge/toolbar tests: 11 passed, 95 assertions
Full suite:                  465 passed, 3,270 assertions
Pint:                        passed
TypeScript:                  passed
Vite production build:       passed
```

Headless Chrome QA:

```text
modal opens:              yes, before merge completes
processing dialog:        no close button; ReUI stepper vertical, first step active/loading
success stages:           all three indicators completed
last actionable element:  Download merged PDF anchor
focus after success:      Download merged PDF
body scroll while open:   locked
mobile 390px:             modal 358px wide, within viewport, download visible
download:                 HTTP 200, application/pdf, %PDF-, 42,885 bytes
after download:           modal closed; upload screen restored; scroll restored
success close reset:      upload screen restored; files cleared; focus on upload; one privacy statement
download reset:           upload screen restored; PDF downloaded; one privacy statement
console/page errors:      none
```

### Limitations

- The modal reflects client-observable phases only; it does not claim page-level server progress.
- Successful close/download resets the workflow to the upload screen by design.
- Error close keeps the selected files so the user can correct and retry without re-uploading.


## Output file naming ? 2026-12-28

- Every PDF tool exposes an **Output file name** field in its sidebar (Create PDF's existing document-name control is labelled Output file name).
- Output names default to the uploaded filename stem (the first uploaded file for multi-file tools), remain editable, and are preserved through Keep editing.
- Process requests accept optional `output_name` (string, max 100) and backend actions sanitize it to a slug with the correct extension; when omitted or blank, actions fall back to the stored source filename so downloads use the uploaded name.
- Verified with TypeScript, production build, focused Pest coverage, and headless browser checks across all PDF tools.
