# PDF-PROTECT-001 — Protect PDF

## Objective

Implement the next operational Benchly Labs PDF tool:

```text
Protect PDF
```

Public URL:

```text
/pdf/protect
```

The tool allows an anonymous user to upload an **unencrypted PDF**, enter a password, and download a new password-protected PDF.

Core flow:

```text
Upload PDF
→ inspect
→ enter password
→ confirm password
→ encrypt with qpdf
→ verify encrypted output
→ securely download protected.pdf
```

This is the first Benchly Labs PDF tool that handles a user-provided secret.

Therefore, password handling is a first-class security requirement.

The password MUST NOT be:

- persisted in operation metadata
- written to disk as plaintext
- included in filenames
- included in URLs
- included in query strings
- included in analytics
- included in logs
- included in exception context
- returned to the client
- included in completion metadata
- stored in the database
- stored for later reuse

The password should exist only for the minimum time required to process the request.

---

# 1. Current Baseline

Project root:

```text
C:\Users\Nzzangi\Desktop\Brian\benchlylabs
```

Local URL:

```text
http://benchlylabs.test
```

Stack:

```text
Laravel 13
React 19
Inertia React
TypeScript
Tailwind CSS 4
shadcn/ui
PostgreSQL
Pest
Laravel Herd
qpdf 12.4.2
```

Operational PDF tools:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
```

Existing architecture includes:

- private PDF uploads
- MIME validation
- PDF structural validation
- encryption detection
- source inspection
- page-count inspection
- two-stage processing
- hashed processing capabilities
- operation expiration
- private temporary storage
- QpdfProcessor
- controlled outputs
- output validation
- capability downloads
- cleanup
- rate limiting
- safe analytics/logging
- reusable React PDF workspace primitives

---

# 2. Verification Debt

PDF-EXTRACT-PAGES-001 was implemented, but PHP/Pest and Pint could not run because PHP/Herd was unavailable on that shell PATH.

Previous fully verified baseline before Extract Pages:

```text
78 tests
325 assertions
```

Do NOT forget this.

Before PDF-PROTECT-001 is considered complete, attempt to run the complete PHP verification from an environment where PHP/Herd is available.

Required:

```bash
php artisan test
./vendor/bin/pint --test
```

If PHP remains unavailable, report that clearly.

Do NOT falsely report PHP tests as passing.

---

# 3. Scope

Protect PDF accepts:

```text
one unencrypted PDF
```

and:

```text
one user password
```

and produces:

```text
one encrypted PDF
```

Download filename:

```text
protected.pdf
```

MVP uses password-based PDF encryption.

---

# 4. Product Semantics

The user intent is:

```text
Require a password to open this PDF.
```

This is NOT merely:

```text
restrict editing
restrict printing
restrict copying
```

The protected output must require the password to open/decrypt.

The tool should not expose complex PDF permission controls in this MVP.

---

# 5. Explicit Non-Scope

Do NOT implement:

- permission-only protection
- printing restrictions UI
- copying restrictions UI
- editing restrictions UI
- multiple passwords
- separate owner/user password fields
- password recovery
- password storage
- password hints
- password generation service
- account-based saved passwords
- authentication
- database persistence
- queues
- Redis
- Cloudflare R2
- Ghostscript
- ImageMagick
- LibreOffice
- PDF.js
- OCR
- certificate-based PDF encryption
- digital signatures
- DRM

This ticket is specifically:

```text
Require a password to open the PDF.
```

---

# 6. Source Rules

Accept:

```text
exactly one PDF
```

Use existing:

```text
TOOLS_MAX_UPLOAD_SIZE_MB
```

Current expected default:

```text
50 MB
```

Do not create another upload limit.

---

# 7. Existing Encrypted PDFs

Protect PDF accepts only:

```text
unencrypted PDF
```

If inspection determines the source is already encrypted/password protected:

Reject.

User-safe message:

```text
This PDF is already password protected.
```

Where appropriate, the UI may point the user toward:

```text
Unlock PDF
```

through ToolRegistry/related tools.

Do not request the existing password on Protect PDF.

---

# 8. Workflow

Use the established two-stage architecture:

```text
GET /pdf/protect
        ↓
Upload PDF
        ↓
POST inspection
        ↓
Validate PDF
        ↓
Reject existing encryption
        ↓
Create private ToolOperation
        ↓
Return safe metadata
        +
processing capability
        ↓
User enters password
        +
confirmation
        ↓
POST process
        ↓
Authorize capability
        ↓
Validate password
        ↓
qpdf encryption
        ↓
Validate output
        ↓
Verify output is encrypted
        ↓
Generate download capability
        ↓
Download protected.pdf
```

Do not upload the source twice.

---

# 9. Stage 1 — Inspection

Reuse existing single-PDF inspection infrastructure.

Return safe metadata equivalent to:

```text
filename
fileSize
pageCount
operationId
processingCapability
expiresAt
```

Do NOT return:

- physical path
- internal filename
- qpdf executable
- capability hash
- operation metadata path

---

# 10. Stage 2

Stage 2 receives:

```text
operation
processing capability
password
password confirmation
```

The password must be submitted in the POST request body.

Never:

```text
GET /pdf/protect?password=...
```

Never put the password into a route parameter.

---

# 11. HTTPS Assumption

Production password submission MUST occur over HTTPS.

Do not implement custom application-layer encryption of the password in JavaScript.

TLS is the transport protection.

Document that production deployment must enforce HTTPS.

Do not invent browser-side cryptography.

---

# 12. Processing Capability

Reuse the established processing capability model.

UUID alone remains insufficient.

Preserve:

- secure random capability
- operation binding
- expiration
- hashed storage
- timing-safe comparison
- no logging
- no analytics leakage

---

# 13. Validation Before Capability Consumption

Correctable password validation failures should NOT consume the processing capability.

Examples:

```text
password missing
confirmation missing
password mismatch
password below minimum
password above maximum
```

Validate these before transitioning the operation into irreversible processing state.

The user should not need to re-upload the PDF because of a password typo.

---

# 14. Password Validation

Create a clear server-side password policy.

Recommended MVP:

```text
minimum: 8 characters
maximum: 128 characters
```

Do NOT impose arbitrary composition requirements such as:

```text
must contain uppercase
must contain lowercase
must contain number
must contain symbol
```

Long passphrases should be valid.

---

# 15. Password Confirmation

Require:

```text
password
password_confirmation
```

Laravel validation should ensure they match.

User-safe message:

```text
The passwords do not match.
```

---

# 16. Unicode Passwords

Before promising arbitrary Unicode password support, verify qpdf/PDF encryption behavior with the installed:

```text
qpdf 12.4.2
```

The implementation must have a deterministic policy.

Preferred:

```text
support passwords safely representable by the chosen qpdf/PDF encryption mode
```

If qpdf 12.4.2 supports the required Unicode password handling safely, preserve it.

If there are documented limitations, validate them server-side and provide a clear error.

Do NOT silently corrupt or transform the password.

Do NOT normalize the password differently between validation and qpdf execution.

---

# 17. Password Whitespace

Do NOT automatically trim passwords.

These must be considered different if supported:

```text
"password"
" password"
"password "
```

Do not call:

```php
trim($password)
```

before encryption.

The exact password submitted must be the password required to open the output.

---

# 18. Password Storage

The password MUST NOT be added to:

```text
operation.json
```

or any equivalent operation metadata.

It must not be persisted under:

```text
storage/app/private/tools
```

in any password-specific file.

Do not create:

```text
password.txt
secret.txt
credentials.json
```

---

# 19. Database

Never persist the password to PostgreSQL.

No database table is needed for Protect PDF.

---

# 20. Session

Do not store the password in:

```text
Laravel session
cookies
localStorage
sessionStorage
```

The React component may hold the password in component memory/state while the user is entering it.

Clear it as soon as practical after processing succeeds, fails irrecoverably, or the workspace resets.

---

# 21. Browser Autofill

Use appropriate password input semantics.

Inputs:

```text
type="password"
```

Consider appropriate:

```text
autocomplete
```

behavior for a newly created document password.

Do not accidentally treat it as the user's Benchly Labs account password.

Benchly Labs has no authentication in this flow.

---

# 22. Show Password

Provide an optional:

```text
Show password
```

or visibility toggle if consistent with the design system.

It should affect both fields appropriately or be clearly scoped.

Use accessible labels.

Do not install another UI library.

---

# 23. Password Strength

Do NOT implement a misleading arbitrary strength score unless a robust existing dependency already provides one.

For MVP, simple guidance is sufficient:

```text
Use at least 8 characters. A longer passphrase is easier to remember and harder to guess.
```

Do not claim a password is:

```text
Strong
Very strong
Unbreakable
```

based on simplistic heuristics.

---

# 24. Forgotten Password Warning

Before processing, communicate:

```text
Benchly Labs does not store your password. If you forget it, we cannot recover it.
```

Keep the copy concise.

This is important product behavior.

---

# 25. qpdf Encryption

Use qpdf's modern PDF encryption capability.

For this MVP, use:

```text
AES-256
```

or the modern qpdf equivalent supported by qpdf 12.4.2.

Do NOT intentionally create:

```text
40-bit RC4
128-bit RC4
```

or other obsolete encryption.

---

# 26. qpdf Version Verification

The implementation agent MUST inspect the installed qpdf 12.4.2 documentation/help before finalizing encryption arguments.

Do not guess command syntax.

Run appropriate local qpdf help commands.

Document the exact mapping used inside:

```text
QpdfProcessor
```

---

# 27. User vs Owner Password

qpdf/PDF encryption distinguishes user/open passwords and owner passwords.

The Benchly Labs product requirement is:

```text
the user's password must be required to open the PDF
```

Internally, qpdf may require both user and owner password semantics.

Do NOT expose this complexity to the user.

If an owner password is technically required:

- generate it securely server-side
- do not expose it
- do not persist it
- do not derive it predictably from the user's password
- do not log it

However, first inspect qpdf's supported modern encryption behavior and choose the simplest secure configuration that satisfies the product requirement.

---

# 28. Permission Semantics

Do not market this MVP as controlling:

```text
printing
copying
editing
```

unless those behaviors are explicitly configured and tested.

The product promise is only:

```text
password required to open
```

---

# 29. QpdfProcessor

Extend:

```text
QpdfProcessor
```

with a dedicated low-level capability.

Conceptual:

```text
protect(
    input,
    output,
    password
)
```

or equivalent.

QpdfProcessor owns:

- qpdf encryption syntax
- encryption strength
- qpdf-specific password argument handling
- structured process invocation

Application action owns:

- authorization
- validation
- lifecycle
- output verification
- result handling

---

# 30. Critical: Process Argument Exposure

Passwords passed as command-line arguments can potentially be visible to other local processes through process inspection depending on OS/runtime behavior.

This MUST be evaluated rather than ignored.

Inspect qpdf 12.4.2 capabilities for safer password delivery, such as supported password-file/file-descriptor mechanisms or equivalent.

Prefer a mechanism that avoids exposing the plaintext password in the process argument list if qpdf provides a secure practical method.

---

# 31. Password Delivery to qpdf

Security priority:

```text
1. Avoid plaintext password in process argument list where supported.
2. Avoid persistent plaintext password files.
3. Keep password lifetime minimal.
4. Never log the password.
```

If qpdf supports reading a password from a file descriptor or another non-persistent mechanism compatible with Laravel/Symfony Process, prefer it.

If a temporary password file is absolutely necessary:

- create it only inside the private operation
- use restrictive permissions
- never use user-controlled filename
- delete it immediately in `finally`
- never retain it until TTL cleanup
- never include it in operation metadata
- ensure failure paths delete it

But:

> A persistent plaintext password file should be avoided if qpdf supports a safer mechanism.

Document the final approach.

---

# 32. Symfony Process

Continue using safe structured process invocation.

Do NOT construct a shell command string.

Never do:

```php
Process::fromShellCommandline(...)
```

with the password interpolated.

Use argument arrays and supported secure input mechanisms.

---

# 33. Logging Protection

Audit all Protect processing paths.

The password must not appear in:

```text
Laravel logs
Symfony Process exceptions
validation logs
analytics
operation metadata
debug output
exception context
HTTP response
```

Be especially careful with exceptions that include the full process command.

If process failure exceptions expose arguments containing passwords, sanitize them before logging or avoid the unsafe argument mechanism entirely.

---

# 34. Validation Error Handling

Laravel validation responses must not echo the actual password.

Acceptable:

```text
The password must be at least 8 characters.
```

Not acceptable:

```text
The password "secret123" is invalid.
```

---

# 35. Application Action

Create:

```text
ProtectPdf
```

Suggested:

```text
app/Actions/Tools/Pdf/ProtectPdf.php
```

Responsibilities:

1. authorize operation
2. ensure operation not expired
3. resolve controlled source
4. validate source state
5. receive validated password
6. transition operation into processing
7. invoke QpdfProcessor protection
8. ensure secret cleanup
9. validate result
10. verify encryption
11. verify page count
12. complete operation
13. issue download capability
14. return safe metadata

---

# 36. Controller

Keep controller thin.

Potential:

```text
ProtectPdfInspectionController
ProtectPdfController
```

or existing naming conventions.

Controller must NOT:

- build qpdf encryption arguments
- write password files
- log password
- manipulate operation paths directly
- perform encryption itself

---

# 37. Request Validation

Create/use a focused request such as:

```text
ProtectPdfRequest
```

Validate:

```text
operation
processing capability
password
password_confirmation
```

Use appropriate Laravel rules.

Ensure password values are excluded from any generic request logging if such middleware exists.

---

# 38. Sensitive Request Logging Audit

Search the project for:

```text
$request->all()
$request->validated()
Log::
logger(
dump(
dd(
ray(
```

or equivalent debugging/logging around tool processing.

Ensure Protect requests cannot accidentally log:

```text
password
password_confirmation
```

Do not broadly rewrite unrelated logging.

---

# 39. Source Validation

Before encryption ensure source:

- exists
- belongs to operation
- remains valid PDF
- is not encrypted

Do not trust only Stage 1 inspection if the existing architecture normally revalidates source state before processing.

---

# 40. Controlled Output

Physical output:

```text
storage/app/private/tools/{uuid}/output/result.pdf
```

Public filename:

```text
protected.pdf
```

Do not derive physical output path from user input.

---

# 41. Output Validation

After qpdf verify:

1. result exists
2. result non-empty
3. result structurally valid as an encrypted PDF
4. encryption is present
5. page count is preserved where inspection permits
6. output is inside controlled operation directory

Do not mark success merely because qpdf exits 0.

---

# 42. Encryption Verification

This is mandatory.

The output must be verified as encrypted/password protected.

Use existing:

```text
PdfInspector
```

if it already supports reliable encryption detection.

Otherwise extend it narrowly.

Expected:

```text
isEncrypted = true
```

for result.

---

# 43. Open-Without-Password Verification

Real qpdf verification must demonstrate that the output cannot be decrypted/opened normally without the password.

Use qpdf inspection/decryption behavior to verify this.

Do not rely solely on an encryption flag.

---

# 44. Correct Password Verification

Real qpdf verification must demonstrate that the exact supplied password successfully decrypts/opens the protected PDF.

Example:

```text
password:
correct horse battery staple
```

Verify the result can be decrypted/read using that exact password.

---

# 45. Wrong Password Verification

Verify:

```text
wrong password
```

does not successfully decrypt/open the protected PDF.

This is required integration coverage.

---

# 46. Page Count Integrity

Protection must not change page count.

Example:

```text
source:
5 pages
```

Expected protected result:

```text
5 pages
```

If encrypted PDF page count cannot be inspected without password using current inspector behavior, use the known password only inside the immediate validation scope to verify page count.

Do not persist it.

---

# 47. Content Integrity

Protection must not alter page contents.

Use a distinguishable fixture.

After encrypting, decrypt a test copy using the correct password and verify:

- expected page count
- valid structure
- source ordering

Do not do this extra decrypt-copy workflow in production unless needed for production integrity validation.

It is primarily required for integration verification.

---

# 48. Password Lifecycle

Conceptual lifecycle:

```text
HTTP request
    ↓
Laravel validation
    ↓
ProtectPdf action
    ↓
QpdfProcessor
    ↓
qpdf
    ↓
discard password
```

The password must NOT survive into:

```text
completed operation metadata
download metadata
analytics
logs
```

---

# 49. Failure Cleanup

On encryption failure:

- no download capability
- partial result removed
- temporary secret material immediately removed
- operation marked failed appropriately
- safe failure category logged
- password not logged
- TTL remains storage backstop for non-secret operation files

Secret material must NOT wait for TTL cleanup.

---

# 50. Result Metadata

Return safe metadata:

```text
downloadUrl
filename
fileSize
pageCount
encrypted = true
expiresAt
```

Do NOT return:

```text
password
password_confirmation
owner password
password hash
qpdf arguments
filesystem path
```

---

# 51. Download

Reuse existing capability download infrastructure.

Filename:

```text
protected.pdf
```

Content type:

```text
application/pdf
```

Preserve:

```text
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Downloading the file does NOT require re-entering the PDF password because the capability protects the HTTP download while the PDF itself contains encryption.

---

# 52. Frontend

Replace the placeholder:

```text
/pdf/protect
```

with an operational workspace.

Maintain Benchly Labs design patterns.

---

# 53. Initial State

Suggested:

```text
Protect PDF

Add a password to your PDF.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to 50 MB
```

Use server-provided limit.

---

# 54. Inspection State

After inspection:

```text
document.pdf

12 pages
4.8 MB
```

Then reveal password controls.

---

# 55. Password Fields

Display:

```text
Password
[ •••••••••••• ]

Confirm password
[ •••••••••••• ]
```

Helper:

```text
Use at least 8 characters. A longer passphrase is recommended.
```

---

# 56. Password Warning

Show concise warning:

```text
Benchly Labs does not store your password. If you forget it, we cannot recover it.
```

Do not use an alarming modal.

---

# 57. Password Visibility

Provide an accessible visibility toggle if appropriate.

Labels:

```text
Show password
Hide password
```

Do not rely only on an eye icon without accessible text.

---

# 58. Client Validation

Provide immediate feedback for:

- missing password
- too short
- too long
- missing confirmation
- mismatch

Do not implement unnecessary composition rules.

Server remains authoritative.

---

# 59. Password Matching

Do not show:

```text
Passwords match
```

as a prominent success banner.

Simply remove mismatch error when valid.

Keep UI restrained.

---

# 60. Primary Action

Use:

```text
Protect PDF
```

Enable only when:

- inspection succeeded
- password valid
- confirmation present
- passwords match

---

# 61. Processing State

Display:

```text
Protecting your PDF…
```

Disable:

- password fields
- visibility toggles if appropriate
- source replacement
- duplicate submission

Do not show fake progress.

---

# 62. Clear Password From Client

After successful processing:

- clear password
- clear confirmation

Do not retain them in result-state objects.

On reset:

- clear both fields

On terminal failure where re-entry is appropriate, decide whether retaining input improves UX without expanding lifetime unnecessarily.

Preferred security posture:

```text
clear passwords after a processing attempt reaches qpdf
```

The user can re-enter on retry.

Correctable pre-processing validation failures may keep fields so the user can fix them.

---

# 63. Successful Result

Suggested:

```text
Your PDF is protected

12 pages
4.9 MB

A password is now required to open this PDF.

[ Download protected PDF ]

Benchly Labs does not store your password.
Files are automatically deleted after 60 minutes.

[ Protect another PDF ]
```

Never display the password.

---

# 64. Reset

Provide:

```text
Protect another PDF
```

Reset:

- source
- capability
- inspection metadata
- password
- confirmation
- errors
- processing state
- result

---

# 65. Errors

Examples:

```text
This file does not appear to be a valid PDF.
```

```text
This PDF is already password protected.
```

```text
Enter a password.
```

```text
Use at least 8 characters.
```

```text
The passwords do not match.
```

```text
This PDF has expired. Upload it again to continue.
```

```text
We couldn't protect this PDF. Please try again.
```

Never include password contents.

---

# 66. Privacy Copy

Reuse existing temporary file messaging.

Add password-specific clarification:

```text
Your password is used only to protect this PDF and is not stored by Benchly Labs.
```

Only make this claim if implementation actually satisfies it.

---

# 67. Advertising

Preserve:

```text
tool-top
tool-result
content-inline
```

Do not place ads:

- between password and confirmation
- inside password controls
- immediately beside Protect PDF
- between result heading and download

---

# 68. Supporting Content

Add concise content:

```text
How to password protect a PDF

1. Upload your PDF.
2. Enter and confirm a password.
3. Select Protect PDF.
4. Download the protected file.
```

Add:

```text
Your password is required to open the protected PDF. Benchly Labs does not store it.
```

Do not overstate encryption as impossible to break.

---

# 69. Related Tools

Use ToolRegistry.

Relevant:

```text
Unlock PDF
Merge PDF
Split PDF
Rotate PDF
```

Do not duplicate metadata.

Do not imply Unlock PDF is operational until its ticket is complete.

---

# 70. Operational State

After this ticket operational PDF tools should be:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
```

Keep availability server-controlled.

---

# 71. SEO

Suggested:

```text
Protect PDF with Password | Benchly Labs
```

Description:

```text
Add a password to a PDF and download the protected document securely.
```

Use existing server-controlled SEO.

---

# 72. Analytics

Reuse safe analytics.

Events:

```text
tool_viewed
tool_started
tool_completed
tool_failed
download_started
```

Safe properties:

```text
tool = protect-pdf
source_page_count
duration
```

Do NOT include:

```text
password length
password value
password character types
password hash
owner password
```

Password-derived analytics provide little product value and increase risk.

---

# 73. Logging

Safe context:

```text
operation ID
tool = protect-pdf
source page count
processing duration
failure category
qpdf exit category
```

Never log:

```text
password
password confirmation
owner password
password hash
full unsafe qpdf command
```

---

# 74. Rate Limiting

Reuse existing tool processing rate limiting.

Do not create aggressive password-specific throttling because this endpoint is creating encrypted files, not authenticating passwords.

Existing abuse controls remain appropriate.

---

# 75. No Database

No new tables.

Do not store passwords or protection history.

---

# 76. No Queue

Protection remains synchronous.

Do not add:

```text
Redis
queues
workers
```

---

# 77. Accessibility

Ensure:

- dropzone keyboard accessible
- password inputs labeled
- confirmation labeled
- visibility toggle accessible
- errors associated with fields
- processing state announced
- success state announced
- download accessible
- visible focus

---

# 78. Mobile

Verify narrow screens:

- password fields fit
- visibility controls do not overlap
- warning remains readable
- primary action remains prominent
- result/download fits

No horizontal scrolling.

---

# 79. Tests — Request Validation

Test:

```text
password missing
password too short
password too long
confirmation missing
confirmation mismatch
valid password
```

Ensure validation messages do not contain secret values.

---

# 80. Tests — Whitespace

If supported by verified qpdf behavior, test:

```text
" password"
```

and:

```text
"password "
```

are not silently trimmed.

The same exact password must be required to open the result.

---

# 81. Tests — Source Encryption

Already-encrypted source:

```text
reject
```

Do not double-protect in MVP.

---

# 82. Tests — Capability

Verify:

- correct capability succeeds
- incorrect capability rejected
- cross-operation capability rejected
- expired operation rejected
- malformed operation rejected
- UUID alone insufficient

Correctable password validation errors should not consume capability.

---

# 83. Tests — Output

Verify:

```text
output exists
output non-empty
output encrypted
page count preserved
```

---

# 84. Tests — Secret Persistence

After successful processing inspect operation metadata.

Assert it does NOT contain:

```text
password
password_confirmation
plaintext secret
owner password
```

Use a distinctive test password and assert that exact string does not occur in operation metadata.

---

# 85. Tests — Secret Files

After successful processing ensure no password-specific temporary file remains.

If implementation uses temporary secret material, assert it is removed immediately.

---

# 86. Tests — Failure Secret Cleanup

Simulate qpdf failure.

Verify:

- no result capability
- no password persisted
- no secret temp file remains
- safe operation state
- partial output removed where appropriate

---

# 87. Tests — Logging

Where practical, capture Laravel logs during a failed Protect operation using a distinctive test password.

Assert the secret is absent.

Also ensure process failure reporting does not expose the password.

---

# 88. Real qpdf Verification

Use:

```text
qpdf 12.4.2
```

Required real verification:

1. protect an unencrypted PDF
2. output is encrypted
3. opening/decrypting without password fails
4. correct password succeeds
5. wrong password fails
6. page count remains unchanged
7. decrypted test copy remains structurally valid

---

# 89. Real Verification Fixture

Use a small multi-page distinguishable PDF.

Example:

```text
PAGE 1
PAGE 2
PAGE 3
```

Password:

Use a dedicated test-only value.

Do NOT place real user passwords in fixtures or repository files.

---

# 90. Encryption Strength Verification

Verify the output encryption parameters using qpdf inspection.

Confirm modern AES-256 encryption or the selected secure qpdf 12.4.2 equivalent.

Document actual output.

Do not merely assume the CLI arguments worked.

---

# 91. Download Tests

Verify:

```text
protected.pdf
```

and:

```text
Content-Type: application/pdf
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 92. Regression

Previous fully verified pre-Extract baseline:

```text
78 tests
325 assertions
```

Extract Pages added additional PHP tests but they remain unverified until PHP/Pest can run.

When PHP becomes available, the complete suite must include:

```text
PDF Core
Merge
Split
Rotate
Delete Pages
Extract Pages
Protect PDF
```

Do not delete or skip tests merely to restore green status.

---

# 93. TypeScript

Run:

```bash
pnpm exec tsc --noEmit
```

Must pass.

---

# 94. Build

Run:

```bash
pnpm build
```

Must pass.

---

# 95. Pint

Run:

```bash
./vendor/bin/pint --test
```

Must pass when PHP is available.

If PHP unavailable:

```text
Pint verification pending because PHP is unavailable on PATH.
```

Do not report it as passed.

---

# 96. Browser QA

If automated browser control remains unavailable, update manual QA tracking.

Operational tools:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
```

Protect-specific manual QA:

- desktop
- mobile
- upload
- inspection
- password field
- confirmation
- show/hide password
- mismatch validation
- minimum length
- maximum length
- processing
- password cleared appropriately
- result
- download
- actual opening of protected PDF
- wrong password rejection
- reset
- keyboard navigation
- ad separation
- console errors

---

# 97. Required Verification

Run where environment permits:

```bash
qpdf --version
```

```bash
php artisan test
```

```bash
./vendor/bin/pint --test
```

```bash
pnpm exec tsc --noEmit
```

```bash
pnpm build
```

```bash
php artisan tools:cleanup
```

Inspect:

```bash
php artisan route:list
```

Also inspect:

- scheduler
- PHP upload limits
- qpdf encryption help/documentation
- actual output encryption parameters

---

# 98. Completion Report

Provide:

## Protect PDF Flow

Summarize implementation.

## Password Handling

Explicitly report:

```text
minimum length
maximum length
confirmation behavior
whitespace behavior
Unicode policy
client clearing behavior
server persistence behavior
```

## qpdf Password Delivery

Explain exactly how the password reaches qpdf.

Explicitly state whether it appears in:

```text
process arguments
temporary file
stdin/file descriptor
```

If temporary secret material exists, explain permissions and immediate cleanup.

## Encryption

Report:

```text
encryption type
encryption strength
open password behavior
owner-password behavior if applicable
```

## Security

Confirm:

- password not in operation metadata
- password not in database
- password not in session
- password not in URL
- password not in analytics
- password not in logs
- temporary secret material removed immediately
- encrypted output verified
- wrong password rejected
- correct password succeeds

## Backend

Report:

- action
- request
- controller
- QpdfProcessor changes
- PdfInspector changes
- lifecycle changes
- output validation

## Frontend

Report:

- upload
- inspection
- password
- confirmation
- visibility
- warning
- validation
- processing
- result
- clearing behavior
- accessibility/mobile

## qpdf

Report:

```text
Version:
Encryption verified:
AES-256 verified:
No-password failure verified:
Correct-password success verified:
Wrong-password failure verified:
Page-count preservation verified:
```

## Verification Debt

Explicitly state whether Extract Pages PHP/Pest tests have now been executed.

## PHP

Report actual:

```text
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

if PHP is available.

## Routes

List added/modified routes.

## Important Files Created

List.

## Important Files Modified

List.

## Packages

If none:

```text
No new packages.
```

## Tests

Report exact actual result.

If unavailable, state:

```text
PHP/Pest verification unavailable.
```

Do not invent totals.

## Pint

Report actual.

## TypeScript

Report actual.

## Build

Report actual.

## Browser Verification

Report actual only.

## Manual QA

Report current status.

## Deviations

Document any qpdf-specific deviations from this ticket.

---

# 99. Acceptance Criteria

PDF-PROTECT-001 is complete when:

1. `/pdf/protect` is operational.
2. One unencrypted PDF is accepted.
3. Existing upload validation is reused.
4. Existing structural validation is reused.
5. Already-encrypted PDFs are rejected.
6. Source remains private.
7. Source uploads once.
8. Existing inspection is reused.
9. Stage 2 requires processing capability.
10. UUID alone is insufficient.
11. Password is submitted only in POST body.
12. Password confirmation is required.
13. Password mismatch is rejected.
14. Minimum length is enforced.
15. Maximum length is enforced.
16. No arbitrary composition rules are imposed.
17. Password is not silently trimmed.
18. Unicode policy is explicitly verified/documented.
19. Correctable validation errors do not consume capability.
20. Password is not stored in operation metadata.
21. Password is not stored in PostgreSQL.
22. Password is not stored in session.
23. Password is not stored in cookies.
24. Password is not stored in localStorage.
25. Password is not stored in sessionStorage.
26. Password is not placed in URL.
27. Password is not included in analytics.
28. Password is not included in logs.
29. Password is not returned in API responses.
30. Password is not included in filenames.
31. qpdf uses modern encryption.
32. AES-256 or verified modern equivalent is used.
33. Weak legacy encryption is not used.
34. QpdfProcessor owns encryption syntax.
35. Controller remains thin.
36. ProtectPdf action owns orchestration.
37. qpdf password-delivery exposure is evaluated.
38. Safer password delivery is preferred over plaintext process arguments where supported.
39. Persistent plaintext password files are avoided.
40. Any temporary secret material is private.
41. Any temporary secret material is immediately removed.
42. Failure paths remove secret material.
43. Output path is controlled.
44. Output exists before success.
45. Output is non-empty.
46. Output is verified encrypted.
47. Output cannot be opened/decrypted without password.
48. Correct password succeeds.
49. Wrong password fails.
50. Page count remains unchanged.
51. Result downloads as `protected.pdf`.
52. Existing capability download infrastructure is reused.
53. Download is private/no-store.
54. `nosniff` remains enabled.
55. UI uses password input.
56. UI uses confirmation input.
57. UI communicates password non-recovery.
58. UI supports accessible show/hide behavior if implemented.
59. Client validation works.
60. Server validation remains authoritative.
61. Password is cleared appropriately after processing.
62. Result never displays password.
63. Privacy copy is accurate.
64. Ads remain separate from password controls.
65. No authentication is added.
66. No database persistence is added.
67. No queues are added.
68. Redis is not added.
69. R2 is not added.
70. Ghostscript is not added.
71. ImageMagick is not added.
72. LibreOffice is not added.
73. PDF.js is not added.
74. OCR is not added.
75. Existing operational PDF tools remain intact.
76. qpdf 12.4.2 is verified.
77. Real encryption is verified.
78. Correct-password decryption is verified.
79. Wrong-password failure is verified.
80. No-password failure is verified.
81. Encryption strength is inspected.
82. TypeScript passes.
83. Production build passes.
84. PHP/Pest runs when PHP is available.
85. Pint runs when PHP is available.
86. Extract Pages verification debt is resolved when PHP becomes available.
87. Manual QA status remains accurate.

---

# 100. Security Rules

1. Treat passwords as secrets.
2. Never persist them.
3. Never log them.
4. Never analyze them.
5. Never put them in URLs.
6. Never put them in filenames.
7. Never put them in operation metadata.
8. Never put them in analytics.
9. Never return them.
10. Never trim them silently.
11. Keep lifetime minimal.
12. Clear client state appropriately.
13. Clean temporary secret material immediately.
14. Prefer qpdf password mechanisms that avoid process-list exposure.
15. Never construct shell commands with passwords.
16. Sanitize process errors.
17. Use modern PDF encryption.
18. Verify encryption rather than assuming it.
19. Verify correct password.
20. Verify wrong password.
21. Verify no-password failure.
22. Preserve page count.
23. Keep source/output private.
24. Keep download capability protected.
25. Keep HTTP result non-cacheable.
26. Reuse existing architecture.
27. Do not introduce unrelated infrastructure.

---

# 101. Architecture

```text
GET /pdf/protect
        │
        ▼
Protect PDF UI
        │
        │ source.pdf
        ▼
POST /pdf/protect/inspect
        │
        ▼
Shared PDF Inspection
        │
        ├── valid PDF
        ├── not encrypted
        ├── page count
        └── file size
        │
        ▼
Processing Capability
        │
        ▼
Password
+
Confirmation
        │
        ▼
POST /pdf/protect/process
        │
        ▼
Server Validation
        │
        ├── capability
        ├── password length
        └── confirmation
        │
        ▼
ProtectPdf
        │
        ▼
QpdfProcessor
        │
        ├── secure password handling
        └── modern encryption
        │
        ▼
result.pdf
        │
        ▼
Output Validation
        │
        ├── valid encrypted PDF
        ├── encryption verified
        └── page count preserved
        │
        ▼
Discard Secret
        │
        ▼
ToolDownload
        │
        ▼
protected.pdf
```

---

# 102. Next Ticket

After PDF-PROTECT-001:

```text
STOP
```

Do not automatically begin the next implementation.

Recommended next:

```text
PDF-UNLOCK-001 — Unlock PDF
```

Unlock PDF should reuse the encryption-aware infrastructure introduced here but has different security semantics:

```text
Upload encrypted PDF
→ enter existing password
→ verify password
→ decrypt
→ verify output is no longer encrypted
→ download unlocked.pdf
```

Do not implement Unlock PDF in this ticket.

---

# 103. Stop Condition

Once PDF-PROTECT-001:

- is operational
- handles password secrets safely
- uses modern qpdf encryption
- does not persist passwords
- does not log passwords
- minimizes process-level password exposure
- verifies encrypted output
- verifies no-password failure
- verifies correct-password success
- verifies wrong-password failure
- preserves page count
- securely downloads `protected.pdf`
- passes available automated verification
- explicitly reports any outstanding PHP verification
- updates manual QA tracking
- produces an implementation record

STOP.

Wait for the next instruction.