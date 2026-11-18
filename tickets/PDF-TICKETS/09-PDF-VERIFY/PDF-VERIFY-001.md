# PDF-VERIFY-001 — Restore PHP/Herd Verification and Establish Green Baseline

## Objective

Restore complete backend verification for Benchly Labs before introducing the next PDF processing dependency.

This is a **verification and environment-recovery ticket**, not a product-feature ticket.

The immediate problem:

```text
PDF-EXTRACT-PAGES-001
PDF-PROTECT-001
PDF-UNLOCK-001
```

have been implemented, but their PHP/Pest and Pint verification has not run because:

```text
PHP/Herd is unavailable on the current shell PATH
```

The last fully verified backend baseline was:

```text
78 tests
325 assertions
```

That baseline predates Extract Pages, Protect PDF, and Unlock PDF.

This ticket must:

```text
locate the PHP runtime used by Laravel Herd
→ execute the complete backend verification suite
→ verify qpdf
→ verify routes
→ verify scheduler/cleanup
→ inspect PHP limits
→ identify genuine regressions
→ fix only regressions required to restore green status
→ establish a new trusted baseline
```

Do NOT implement another PDF tool in this ticket.

---

# 1. Project

Project root:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local site:

```text
http://benchlylabs.test
```

Environment:

```text
Windows
Laravel Herd
Laravel 13
React 19
Inertia React
TypeScript
Tailwind CSS 4
shadcn/ui
PostgreSQL
Pest
PNPM
qpdf 12.4.2
```

---

# 2. Current Operational/Implemented PDF Tools

Current tool set:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
Unlock PDF
```

Routes:

```text
/pdf/merge
/pdf/split
/pdf/rotate
/pdf/delete-pages
/pdf/extract-pages
/pdf/protect
/pdf/unlock
```

The remaining initial PDF tools are deliberately out of scope:

```text
PDF to JPG
JPG to PDF
Compress PDF
```

---

# 3. Why This Ticket Exists

The following were fully verified before the environment issue:

```text
PDF Core
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
```

Last confirmed suite:

```text
78 tests
325 assertions
```

After that:

```text
PDF-EXTRACT-PAGES-001
PDF-PROTECT-001
PDF-UNLOCK-001
```

added backend code and tests.

For those tickets:

```text
TypeScript passed
Production build passed
```

but:

```text
Pest pending
Pint pending
route inspection pending
tools cleanup verification pending
PHP configuration verification pending
```

This verification debt must now be resolved.

---

# 4. Primary Rule

Do NOT accept:

```text
php is not on PATH
```

as sufficient evidence that PHP is unavailable.

Laravel Herd is installed and the application has previously run through Herd.

The agent must locate the actual PHP executable being used by Herd.

---

# 5. Do Not Modify Global Environment

Do NOT:

- modify the user's permanent PATH
- reinstall PHP unnecessarily
- reinstall Herd
- change Windows environment variables globally
- change Herd PHP version
- uninstall anything
- introduce Docker
- introduce WSL
- replace Herd

The goal is discovery and verification.

Using an absolute path to `php.exe` is acceptable.

---

# 6. Discovery — Current Shell

First inspect:

```powershell
$env:PATH
```

Then:

```powershell
where.exe php
```

Then:

```powershell
Get-Command php -All -ErrorAction SilentlyContinue
```

Record actual results.

---

# 7. Discover Herd

Inspect available Herd commands.

Try where applicable:

```powershell
where.exe herd
Get-Command herd -All -ErrorAction SilentlyContinue
```

Inspect Herd configuration/install locations rather than guessing blindly.

Search reasonable user-local application locations for the Herd-managed PHP runtime.

Do not recursively scan the entire system drive without bounds.

---

# 8. Locate php.exe

Search likely Herd-managed directories for:

```text
php.exe
```

The goal is to identify the PHP executable actually associated with the active Herd environment.

Possible installation layouts vary by Herd version.

Therefore:

> Discover the path; do not hard-code one from this ticket.

---

# 9. Multiple PHP Versions

If multiple Herd PHP executables exist:

1. determine which version Herd currently uses for Benchly Labs
2. inspect versions
3. choose the runtime consistent with the project/local Herd site

Run:

```powershell
"<absolute-path>\php.exe" -v
```

for relevant candidates.

Do not arbitrarily choose the newest executable.

---

# 10. PHP Version

Record:

```text
PHP executable path
PHP version
architecture
```

Do not change PHP version as part of this ticket unless the currently configured runtime is objectively incompatible with the project.

If there is a mismatch, report it first.

---

# 11. Establish a Reusable Local Command

Once PHP is located, use the absolute executable for verification.

Conceptually:

```powershell
& "C:\actual\herd\path\php.exe" artisan test
```

Do not require permanent PATH changes.

If useful for this shell only, a local variable is acceptable:

```powershell
$php = "C:\actual\path\php.exe"
& $php artisan test
```

Do not persist that variable globally.

---

# 12. Composer/Vendor Check

Before running tests verify:

```text
vendor/
vendor/autoload.php
```

exists.

Do not run:

```text
composer update
```

as a first reaction.

If dependencies are already installed, use them.

Do not alter dependency versions during verification.

---

# 13. Environment Check

Verify:

```text
.env
```

exists and the application can bootstrap.

Do not print secrets.

Do not include database passwords, app keys, provider credentials, or other sensitive `.env` values in the implementation report.

Only report safe configuration facts.

---

# 14. PHP Modules

Inspect:

```powershell
& $php -m
```

Confirm required modules relevant to current implementation.

At minimum inspect for the existing application's requirements and:

```text
zip
pdo_pgsql
openssl
mbstring
fileinfo
```

Do not install extensions unless one is genuinely missing and blocks the existing verified architecture.

Report missing dependencies before making broad environment changes.

---

# 15. PHP Configuration

Run:

```powershell
& $php --ini
```

and inspect:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Known previous configuration:

```text
upload_max_filesize = 50M
post_max_size = 128M
```

Earlier known values included:

```text
memory_limit = 128M
max_execution_time = 0
```

Do not assume those latter values remain unchanged.

Report actual current values.

---

# 16. Upload Configuration Requirement

Confirm:

```text
upload_max_filesize >= 50M
```

and:

```text
post_max_size
```

is sufficient for current multi-file operations, including Merge's configured aggregate limit.

Current application configuration includes approximately:

```text
TOOLS_MAX_UPLOAD_SIZE_MB=50
TOOLS_MAX_OPERATION_SIZE_MB=100
```

The PHP request body limit must not contradict application behavior.

If current configuration remains:

```text
50M / 128M
```

that is acceptable for current requirements.

---

# 17. qpdf Discovery

Run:

```powershell
qpdf --version
```

If qpdf is not on PATH, inspect the configured:

```text
PDF_QPDF_BINARY
```

or equivalent application configuration.

Use the configured absolute binary if applicable.

Expected known version:

```text
qpdf 12.4.2
```

Report actual.

---

# 18. qpdf Configuration

Confirm Laravel's qpdf configuration resolves to an executable binary.

Do not expose unnecessary local paths in public-facing application responses.

Implementation documentation may record the local development path where appropriate.

---

# 19. Laravel Bootstrap

Run:

```powershell
& $php artisan --version
```

Expected project generation:

```text
Laravel 13
```

The exact installed patch version should be reported.

---

# 20. Application Configuration

Run safe configuration/bootstrap checks.

Do not dump full:

```text
config
env
```

because they may contain secrets.

Inspect only relevant values through safe targeted means.

---

# 21. Database Connectivity

The application uses PostgreSQL.

The full test suite may require database access.

Run tests normally first.

If database connectivity fails:

- identify whether failure is environment-specific
- do not rewrite application architecture
- do not switch to SQLite merely to make tests pass unless the project already intentionally supports it
- do not modify production credentials
- report the actual issue

---

# 22. Full Pest Suite

Run the entire suite:

```powershell
& $php artisan test
```

Do NOT initially run only the new tests.

The goal is a complete regression baseline.

Record:

```text
test count
assertion count
failures
errors
duration
```

---

# 23. No Test Deletion

Do NOT:

- delete failing tests
- mark failures skipped
- weaken assertions
- add broad `withoutExceptionHandling`
- bypass security checks
- fake qpdf behavior
- remove integration coverage

Fix genuine implementation regressions.

---

# 24. Failure Classification

If tests fail, classify them into:

```text
environment failure
existing regression
Extract Pages regression
Protect PDF regression
Unlock PDF regression
test defect
```

Do not immediately edit production code before understanding the failure.

---

# 25. Fix Scope

This ticket MAY fix bugs discovered by verification if they are directly related to the currently implemented PDF architecture.

Examples:

```text
incorrect route
wrong request validation
incorrect operation state transition
wrong-password capability consumed
password accidentally persisted
output validation bug
test fixture bug
incorrect qpdf invocation
```

Do NOT perform broad refactors.

---

# 26. Extract Pages Verification

Ensure the full suite now actually executes tests introduced by:

```text
PDF-EXTRACT-PAGES-001
```

Verify at minimum:

```text
page parser
deduplication
range normalization
extraction action
single page
all pages
output page count
capability security
```

Do not claim verification based solely on code inspection.

---

# 27. Protect PDF Verification

Ensure the suite executes Protect tests.

Verify:

```text
password validation
confirmation
AES-256 protection
encrypted output
page-count preservation
secret persistence protections
capability security
```

---

# 28. Unlock PDF Verification

Ensure Unlock tests execute.

Verify:

```text
encrypted source acceptance
unencrypted source rejection
correct password
wrong password
wrong-password retry
capability preservation
unencrypted output
secret persistence protections
```

---

# 29. Critical Unlock Retry Test

Confirm an automated test exists for:

```text
inspect encrypted PDF
→ wrong password
→ same operation
→ same processing capability
→ correct password
→ success
```

If missing, add it.

This is a core security/UX invariant.

---

# 30. Secret Persistence Regression

Use distinctive test secrets.

Confirm Protect and Unlock passwords do NOT appear in:

```text
operation.json
operation metadata
persistent operation files
logs where testable
analytics payloads
```

Do not expose the test secret in the final implementation report unnecessarily.

---

# 31. Protect Encryption Test

Ensure real/appropriate integration coverage verifies:

```text
protected output is encrypted
```

not merely:

```text
qpdf exited 0
```

---

# 32. Unlock Encryption Test

Ensure coverage verifies:

```text
unlocked output is NOT encrypted
```

not merely:

```text
qpdf exited 0
```

---

# 33. Page Count Integrity

Ensure:

```text
Protect:
source count == protected count
```

and:

```text
Unlock:
encrypted source count == unlocked count
```

where qpdf authentication is required to inspect the encrypted source.

---

# 34. qpdf Real Verification

After automated tests, perform direct real qpdf verification.

Use temporary test fixtures only.

Do not use user documents.

---

# 35. Protect → Unlock Round Trip

Perform:

```text
original test PDF
        ↓
protect
        ↓
encrypted PDF
        ↓
unlock
        ↓
unencrypted PDF
```

Verify:

```text
protected is encrypted
unlocked is not encrypted
wrong password fails
correct password succeeds
page count preserved
```

---

# 36. Extract Real Verification

Perform a real extraction check if not already covered by executable integration tests.

Example:

```text
5-page distinguishable fixture
selection: 1,3-4
```

Expected:

```text
3 pages
PAGE 1
PAGE 3
PAGE 4
```

---

# 37. Existing Tool Regressions

Ensure real/full test coverage does not regress:

```text
Merge
Split
Rotate
Delete Pages
```

Do not focus only on the newest tools.

---

# 38. Pint

Run:

```powershell
& $php vendor/bin/pint --test
```

If Windows execution requires another supported invocation, use the correct local invocation.

Do not run destructive formatting first.

First run check mode.

If Pint reports legitimate formatting issues introduced by recent tickets:

```text
fix them
```

then rerun:

```text
--test
```

Report final status.

---

# 39. TypeScript

Run:

```bash
pnpm exec tsc --noEmit
```

Even though recent tickets already passed it, rerun to establish one unified baseline.

Must pass.

---

# 40. Production Build

Run:

```bash
pnpm build
```

Must pass.

---

# 41. Tool Cleanup

Run:

```powershell
& $php artisan tools:cleanup
```

Verify successful execution.

Do not delete active operations incorrectly.

---

# 42. Scheduler

Inspect:

```text
routes/console.php
```

or current scheduling location.

Confirm tools cleanup remains scheduled approximately every:

```text
15 minutes
```

with the established overlap protection.

Do not create another cleanup scheduler.

---

# 43. Scheduler Inspection

Use available Artisan scheduling inspection if supported, for example:

```powershell
& $php artisan schedule:list
```

Confirm the cleanup task is present.

Report actual schedule.

---

# 44. Production Scheduler Requirement

Keep documentation accurate:

Production must invoke:

```text
php artisan schedule:run
```

every minute, or equivalent Laravel scheduler worker configuration.

Do not configure production infrastructure in this ticket.

---

# 45. Route Inspection

Run:

```powershell
& $php artisan route:list
```

Verify operational PDF routes.

Expected public pages:

```text
/pdf/merge
/pdf/split
/pdf/rotate
/pdf/delete-pages
/pdf/extract-pages
/pdf/protect
/pdf/unlock
```

Also verify their processing endpoints.

---

# 46. No Secret Route Parameters

Inspect routes and ensure passwords never appear in:

```text
path parameters
query parameters
download URLs
```

---

# 47. Download Route

Confirm existing secure capability download remains intact.

Do not replace it.

Verify:

```text
operation UUID
+
opaque capability
```

remain required according to current architecture.

---

# 48. Tool Registry

Verify ToolRegistry status accurately represents operational tools.

Expected operational:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
Unlock PDF
```

Expected still-placeholder/not operational:

```text
PDF to JPG
JPG to PDF
Compress PDF
```

Do not accidentally expose placeholder tools as working.

---

# 49. Sitemap

Verify current operational/public tool pages remain represented according to existing sitemap rules.

Do not add new SEO architecture.

---

# 50. Robots

Verify:

```text
/robots.txt
```

still responds correctly.

---

# 51. Storage

Inspect:

```text
storage/app/private/tools
```

Confirm architecture remains:

```text
private
operation-scoped
UUID-controlled
```

No recent ticket should have introduced public PDF storage.

---

# 52. Secret Files

Inspect test/development operation directories for any unintended:

```text
password.txt
secret.txt
credentials.json
```

or equivalent password persistence.

Protect and Unlock should not leave password files.

---

# 53. Operation Metadata

Inspect representative operation metadata.

Confirm it contains only safe operational state.

It must not contain:

```text
Protect password
Unlock password
password confirmation
owner password
password hash
```

---

# 54. Logs

Search relevant application logs for known distinctive test password values used during verification.

If test passwords are generated for this purpose, use test-only values.

Confirm secrets are absent.

Do not publish the secret in the implementation report.

---

# 55. Analytics

Inspect Protect/Unlock analytics calls.

Confirm they do not send:

```text
password
password_confirmation
password_length
password_hash
owner_password
```

No need to change analytics architecture otherwise.

---

# 56. Error Safety

Review failure responses for recent tools.

Ensure users never receive:

```text
absolute paths
qpdf command lines
qpdf executable paths
password values
stack traces
raw qpdf stderr
```

---

# 57. qpdf Process Exposure

Do NOT attempt to pretend the existing qpdf password argument limitation has disappeared.

Current known limitation:

```text
Protect/Unlock passwords may be transiently visible to local process inspection while qpdf executes because qpdf's documented CLI password mechanism is argument-based in the implemented workflow.
```

Confirm implementation documentation remains accurate.

Do not add password files as a cosmetic workaround.

---

# 58. Rate Limiting

Verify existing tool rate limiters are registered.

Especially inspect:

```text
processing
download
Unlock password attempts
```

If Unlock uses generic tool rate limiting, confirm it prevents obviously uncontrolled rapid attempts.

Do not introduce Redis.

---

# 59. PHP Upload Limit vs Application Limit

Document relationship:

```text
per-file application limit
aggregate operation limit
PHP upload_max_filesize
PHP post_max_size
```

Ensure no contradiction that makes advertised UI limits impossible.

---

# 60. Temporary TTL

Verify:

```text
TOOLS_TEMPORARY_FILE_TTL
```

current value.

Expected known default:

```text
60 minutes
```

Confirm UI/privacy copy derives from configuration where already designed.

Do not hard-code a second TTL.

---

# 61. qpdf Timeout

Verify:

```text
PDF_PROCESS_TIMEOUT
```

Expected known default:

```text
30 seconds
```

Confirm recent tools reuse it.

---

# 62. Database

Do not add tables.

Verify no recent tool unnecessarily persisted:

```text
uploads
operations
passwords
PDF history
```

The operation architecture should remain filesystem-backed/private as designed.

---

# 63. No New Infrastructure

Do NOT install or introduce:

```text
Ghostscript
ImageMagick
Poppler
LibreOffice
Redis
Docker
R2
queues
workers
```

This ticket establishes the baseline before selecting the next PDF/image processing dependency.

---

# 64. No Product UI Changes

Do not redesign the tool interfaces.

Only fix UI code if verification reveals an actual functional regression.

This is not a design ticket.

---

# 65. Documentation

Create:

```text
tickets/09-PDF-VERIFY/PDF-VERIFY-001.md
```

and:

```text
tickets/09-PDF-VERIFY/PDF-VERIFY-001-IMPLEMENTATION.md
```

Use the existing ticket/documentation conventions.

---

# 66. Verification Matrix

The implementation record should contain a matrix similar to:

| Area | Status |
|---|---|
| PHP discovered | Pass/Fail |
| Laravel boot | Pass/Fail |
| PostgreSQL test connectivity | Pass/Fail |
| qpdf 12.4.2 | Pass/Fail |
| Full Pest suite | Pass/Fail |
| Extract Pages tests | Pass/Fail |
| Protect PDF tests | Pass/Fail |
| Unlock PDF tests | Pass/Fail |
| Pint | Pass/Fail |
| TypeScript | Pass/Fail |
| Production build | Pass/Fail |
| tools:cleanup | Pass/Fail |
| Scheduler | Pass/Fail |
| Routes | Pass/Fail |
| Protect → Unlock round trip | Pass/Fail |
| Secret persistence audit | Pass/Fail |

Use actual results.

---

# 67. Completion Report — Environment

Report:

```text
OS:
PHP executable:
PHP version:
PHP ini:
Herd discovery method:
Laravel version:
qpdf executable/configuration:
qpdf version:
```

Do not include sensitive credentials.

---

# 68. Completion Report — PHP Configuration

Report actual:

```text
upload_max_filesize:
post_max_size:
memory_limit:
max_execution_time:
```

---

# 69. Completion Report — Extensions

Report required extension status.

Example:

```text
zip: available
pdo_pgsql: available
openssl: available
mbstring: available
fileinfo: available
```

Only report actual inspection.

---

# 70. Completion Report — Pest

Report exact final result:

```text
Tests: XX passed
Assertions: XX
Duration: XX
```

If failures remain, this ticket is not complete unless they are proven unrelated environmental blockers and explicitly documented.

---

# 71. Completion Report — Previous Verification Debt

Explicitly state:

```text
PDF-EXTRACT-PAGES-001:
PHP/Pest verification resolved / unresolved

PDF-PROTECT-001:
PHP/Pest verification resolved / unresolved

PDF-UNLOCK-001:
PHP/Pest verification resolved / unresolved
```

---

# 72. Completion Report — qpdf

Report:

```text
qpdf version:
Merge verified:
Split/extraction verified:
Rotate verified:
Delete complement extraction verified:
Extract Pages verified:
Protect encryption verified:
Unlock decryption verified:
Wrong password verified:
Protect → Unlock round trip verified:
```

Only claim checks actually performed.

---

# 73. Completion Report — Secrets

Report:

```text
Protect password in operation metadata: No
Unlock password in operation metadata: No
Password files retained: No
Password in analytics: No
Password in application logs: No
Password in database: No
Password in session: No
```

Only state after inspection/testing.

Also document:

```text
qpdf process-list exposure limitation remains.
```

---

# 74. Completion Report — Routes

List verified routes for:

```text
Merge
Split
Rotate
Delete Pages
Extract Pages
Protect
Unlock
Download
```

---

# 75. Completion Report — Scheduler

Report:

```text
tools:cleanup command:
schedule:
overlap protection:
production scheduler requirement:
```

---

# 76. Completion Report — Frontend

Report:

```text
TypeScript:
Production build:
```

No need for a new frontend implementation summary because this ticket does not add UI.

---

# 77. Completion Report — Changes

Separate:

```text
Environment changes
Code fixes
Test fixes
Documentation changes
```

If none in a category:

```text
None.
```

---

# 78. Acceptance Criteria

PDF-VERIFY-001 is complete when:

1. PHP discovery goes beyond checking PATH.
2. Herd installation/runtime is inspected.
3. Actual PHP executable is identified if present.
4. Global PATH is not modified.
5. PHP version is recorded.
6. PHP ini location is recorded.
7. Relevant PHP extensions are inspected.
8. `upload_max_filesize` is recorded.
9. `post_max_size` is recorded.
10. `memory_limit` is recorded.
11. `max_execution_time` is recorded.
12. qpdf executable resolves.
13. qpdf version is verified.
14. Laravel boots through discovered PHP.
15. Full Pest suite is executed if PHP exists.
16. Test failures are investigated rather than skipped.
17. No tests are deleted to force green status.
18. Extract Pages tests execute.
19. Protect tests execute.
20. Unlock tests execute.
21. Wrong-password retry is covered.
22. Protect output encryption is verified.
23. Unlock output decryption is verified.
24. Protect/Unlock page count integrity is verified.
25. Real qpdf extraction is verified.
26. Protect → Unlock round trip is verified.
27. Secret operation metadata is audited.
28. Password files are absent.
29. Password logs are audited.
30. Analytics secret handling is audited.
31. Pint runs if PHP exists.
32. Pint passes after legitimate fixes.
33. TypeScript runs.
34. TypeScript passes.
35. Production build runs.
36. Production build passes.
37. `tools:cleanup` runs if PHP exists.
38. Scheduler is inspected.
39. Cleanup schedule remains valid.
40. Route list is inspected.
41. Operational PDF routes are present.
42. Passwords do not appear in routes.
43. Download capability route remains secure.
44. ToolRegistry accurately reflects operational tools.
45. Placeholder tools remain non-operational.
46. Private storage architecture remains intact.
47. TTL configuration is inspected.
48. qpdf timeout is inspected.
49. Rate limiting is inspected.
50. PHP/application upload limits are compatible.
51. No new database tables are introduced.
52. No queues are introduced.
53. Redis is not introduced.
54. R2 is not introduced.
55. Ghostscript is not introduced.
56. ImageMagick is not introduced.
57. Poppler is not introduced.
58. LibreOffice is not introduced.
59. Docker is not introduced.
60. Existing UI is not unnecessarily redesigned.
61. Verification debt status is explicitly reported.
62. A new trusted test/assertion baseline is recorded.
63. Implementation documentation is produced.
64. Any remaining blocker is documented truthfully.

---

# 79. If PHP Still Cannot Be Located

Only after reasonable Herd discovery attempts may the ticket conclude PHP is unavailable.

The implementation record must then contain:

```text
Commands attempted:
Locations inspected:
Herd executable status:
PHP candidates found:
Reason execution remains blocked:
```

Do not simply write:

```text
PHP not on PATH.
```

That is insufficient for this ticket.

---

# 80. If Tests Fail

Do not proceed immediately to the next feature.

For each failure:

```text
identify
classify
fix if in scope
rerun targeted test
rerun full suite
```

The final baseline must come from:

```text
full suite
```

not only targeted tests.

---

# 81. If Everything Passes

Record the new canonical baseline:

```text
Tests: XX passed
Assertions: XX
```

This replaces:

```text
78 tests
325 assertions
```

as the trusted regression baseline for the next ticket.

---

# 82. Next Architectural Decision

After PDF-VERIFY-001 succeeds:

```text
STOP
```

Do not implement the next tool automatically.

The next recommended feature is:

```text
PDF-TO-JPG-001 — PDF to JPG
```

However, PDF-to-image conversion requires an explicit processing-engine decision.

qpdf is not a PDF renderer.

Therefore the next ticket must evaluate the appropriate server-side rendering dependency rather than attempting to force qpdf to rasterize PDFs.

Potential engines may include technologies such as:

```text
Poppler
MuPDF
Ghostscript
```

but NONE should be installed or selected in PDF-VERIFY-001.

---

# 83. Compress PDF Reminder

Do NOT move directly to:

```text
Compress PDF
```

using qpdf alone.

qpdf can optimize PDF structure and streams, but it is not a complete general-purpose PDF compression engine for meaningful image/content recompression.

Compression remains deferred until its processing strategy is explicitly designed.

---

# 84. Stop Condition

Once:

```text
PHP/Herd runtime is discovered
full backend suite is executed
verification debt is resolved
qpdf is verified
Protect → Unlock is verified
routes are verified
cleanup is verified
scheduler is verified
PHP configuration is recorded
secret persistence is audited
Pint passes
TypeScript passes
production build passes
new canonical test baseline is recorded
```

STOP.

Do not install another processing engine.

Do not implement PDF to JPG.

Do not implement JPG to PDF.

Do not implement Compress PDF.

Wait for the next instruction.