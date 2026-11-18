# PDF-UNLOCK-001 — Unlock PDF

## Objective

Implement the next operational Benchly Labs PDF tool:

```text
Unlock PDF
```

Public URL:

```text
/pdf/unlock
```

The tool allows an anonymous user to upload a password-protected PDF, provide the correct open password, and download a new unencrypted PDF.

Core flow:

```text
Upload encrypted PDF
→ inspect
→ confirm source is encrypted
→ enter password
→ attempt decryption
→ verify output is no longer encrypted
→ verify document integrity
→ download unlocked.pdf
```

Public result filename:

```text
unlocked.pdf
```

This ticket should reuse the encryption-aware infrastructure introduced by:

```text
PDF-PROTECT-001
```

Do not build a second secret-handling architecture.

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

Operational/implemented PDF tools:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
```

Existing architecture includes:

- private PDF uploads
- MIME validation
- PDF signature/structural validation
- encryption detection
- page-count inspection
- private operation storage
- two-stage processing
- hashed processing capabilities
- capability expiration
- QpdfProcessor
- AES-256 protection
- sensitive password handling conventions
- controlled output paths
- output validation
- capability-protected downloads
- cleanup
- rate limiting
- safe analytics/logging
- reusable React PDF workspace components

---

# 2. Verification Debt — Resolve Before Adding More Debt

The following verification remains outstanding because the previous shell could not find PHP/Herd:

```text
PDF-EXTRACT-PAGES-001
PDF-PROTECT-001
```

The last fully verified PHP baseline before these tickets was:

```text
78 tests
325 assertions
```

Both later tickets added PHP tests.

This ticket MUST make a stronger attempt to locate the actual Herd PHP executable rather than stopping after:

```text
php: command not found
```

or equivalent.

Inspect the local Windows/Herd installation.

Possible discovery approaches include:

```powershell
where.exe php
Get-Command php -All
```

and inspecting known Laravel Herd installation/configuration locations.

Do not blindly assume a specific path.

If the executable is found, run PHP commands using the absolute executable path if necessary.

Example concept only:

```text
"C:\...\php.exe" artisan test
```

Use the actual discovered path.

Do not permanently modify the user's global PATH merely to complete this ticket.

---

# 3. Required Verification Debt Resolution

If Herd PHP is discovered, run:

```text
full Pest suite
Pint
tools cleanup
route inspection
PHP configuration inspection
```

This must verify:

```text
Extract Pages
Protect PDF
Unlock PDF
```

along with all earlier regressions.

If PHP genuinely cannot be located, document:

- locations checked
- commands attempted
- exact blocker

Do not falsely report passing PHP verification.

---

# 4. Product Requirement

Unlock PDF accepts:

```text
exactly one encrypted/password-protected PDF
```

plus:

```text
the existing open password
```

and produces:

```text
one unencrypted PDF
```

Result:

```text
unlocked.pdf
```

---

# 5. Product Semantics

The user intent is:

```text
I know the password for this PDF and want to remove the password requirement.
```

This tool does NOT:

- crack passwords
- guess passwords
- brute-force passwords
- recover forgotten passwords
- bypass encryption without authorization
- attack encrypted documents

The user must provide a valid password accepted by the source PDF.

---

# 6. Explicit Non-Scope

Do NOT implement:

- password cracking
- dictionary attacks
- brute force
- password recovery
- password hints
- stored passwords
- batch unlocking
- multiple PDFs
- permission editing
- certificate decryption
- digital signatures
- OCR
- PDF editing
- page extraction
- page deletion
- rotation
- compression
- authentication
- database persistence
- queues
- Redis
- Cloudflare R2
- Ghostscript
- ImageMagick
- LibreOffice
- PDF.js

---

# 7. Source Rules

Accept:

```text
one PDF
```

Use existing:

```text
TOOLS_MAX_UPLOAD_SIZE_MB
```

Current expected configuration:

```text
50 MB
```

Server configuration remains authoritative.

---

# 8. Source Must Be Encrypted

Unlike Protect PDF:

```text
Protect:
unencrypted → encrypted
```

Unlock PDF requires:

```text
encrypted → unencrypted
```

If source is not encrypted, reject it.

User-safe message:

```text
This PDF is not password protected.
```

Do not silently return a copy.

Do not consume unnecessary processing resources.

---

# 9. Important Inspection Constraint

Encrypted PDFs may not expose the same metadata as unencrypted PDFs without a password.

Do not assume Stage 1 can always obtain:

```text
page count
full structural metadata
```

before the password is known.

Inspection must safely determine at minimum:

```text
valid PDF candidate
encrypted = true
file size
safe filename metadata
operation
processing capability
expiration
```

If page count cannot be safely determined until after password verification, that is acceptable.

Do not weaken encrypted-file detection just to obtain page count.

---

# 10. Workflow

Use established two-stage architecture:

```text
GET /pdf/unlock
        ↓
Upload PDF
        ↓
POST inspection
        ↓
Validate PDF candidate
        ↓
Confirm encryption
        ↓
Create private ToolOperation
        ↓
Return safe metadata
        +
processing capability
        ↓
User enters password
        ↓
POST process
        ↓
Authorize capability
        ↓
Validate password input
        ↓
Attempt qpdf decryption
        ↓
Wrong password?
    ├── yes → safe retryable error
    └── no
        ↓
Validate decrypted output
        ↓
Verify output NOT encrypted
        ↓
Verify page/document integrity
        ↓
Issue download capability
        ↓
Download unlocked.pdf
```

Do not re-upload the source after inspection.

---

# 11. Stage 1 — Inspection

Reuse existing inspection architecture wherever compatible.

Do not force encrypted PDFs through validation that inherently requires successful decryption.

If `PdfInspector` currently distinguishes:

```text
valid
encrypted
invalid
```

reuse that distinction.

If a narrow extension is needed for encrypted source inspection, implement it centrally.

Do not create Unlock-specific ad hoc shell inspection in the controller.

---

# 12. Stage 1 Response

Return only safe metadata.

Equivalent:

```text
filename
fileSize
encrypted = true
operationId
processingCapability
expiresAt
```

Include:

```text
pageCount
```

only when reliably available without weakening security or validation.

Never expose:

- physical path
- qpdf arguments
- internal filename
- capability hash
- operation metadata path

---

# 13. Password Input

Stage 2 receives:

```text
operation
processing capability
password
```

No confirmation field is necessary.

The user is supplying an existing password, not creating a new one.

---

# 14. Password Validation

Do NOT reuse Protect's:

```text
8–128 character
```

creation policy blindly.

An existing PDF may legitimately use a password shorter than 8 characters.

Unlock must accept passwords based on qpdf/PDF compatibility, not Benchly Labs' password-creation policy.

At minimum:

```text
password required
```

Determine a safe technical maximum based on qpdf/PDF behavior.

Do not reject:

```text
1234
abc
x
```

merely because Benchly Labs would not allow those passwords when creating a new protected PDF.

---

# 15. Empty Password Consideration

Some encrypted PDFs can potentially have unusual encryption/password configurations.

Inspect qpdf behavior before deciding whether an empty open password can represent a valid encrypted PDF.

If an encrypted PDF is technically accessible with an empty password, handle deliberately.

Do not accidentally interpret:

```text
missing field
```

and:

```text
intentional empty password
```

as equivalent unless the product intentionally disallows empty passwords.

Document the chosen policy.

For MVP, requiring explicit non-empty input is acceptable if documented, but do not claim all encrypted PDFs require non-empty passwords.

---

# 16. Password Whitespace

Do NOT trim.

These are potentially different:

```text
password
 password
password 
```

The exact supplied password must be passed to qpdf.

---

# 17. Unicode Passwords

Reuse the verified/documented password handling established by Protect PDF.

Do not introduce a different normalization policy.

The same qpdf 12.4.2 encoding considerations apply.

---

# 18. Password Secrecy

Apply the Protect PDF secret-handling rules.

Password MUST NOT be:

- stored in operation metadata
- stored in PostgreSQL
- stored in session
- stored in cookies
- stored in localStorage
- stored in sessionStorage
- written to URLs
- written to filenames
- written to analytics
- written to logs
- returned in responses
- retained after processing

---

# 19. qpdf Password Delivery Limitation

PDF-PROTECT-001 documented that qpdf 12.4.2's supported CLI mechanism requires password arguments for the implemented workflow.

Therefore plaintext password may be transiently visible to local process inspection during the short-lived qpdf process.

Do NOT hide this limitation.

Reuse the same hardened process handling.

Do not create a password file merely to make Unlock appear different.

If investigation reveals a genuinely safer supported qpdf mechanism compatible with the current runtime, it may be adopted centrally for both Protect and Unlock, but do not undertake a broad speculative refactor.

---

# 20. Process Safety

Continue structured process arguments.

Never:

```text
shell interpolation
```

Never build:

```php
"qpdf --password=$password ..."
```

as a shell command.

Use the established Symfony Process / QpdfProcessor invocation.

Ensure exception/logging paths do not expose full commands containing passwords.

---

# 21. Processing Capability

Reuse established capability authorization.

UUID alone remains insufficient.

Preserve:

- secure random capability
- hashed storage
- operation binding
- expiration
- timing-safe verification
- no capability logs
- no capability analytics

---

# 22. Critical Requirement — Wrong Password Must Be Retryable

This is one of the most important requirements in this ticket.

Flow:

```text
valid operation
+
valid capability
+
wrong password
```

must result in:

```text
Incorrect password. Try again.
```

The user must be able to submit another password against the same inspected operation.

They must NOT have to re-upload the PDF.

---

# 23. Capability Consumption

A wrong password must NOT permanently consume the processing capability.

Do not transition the operation into an unrecoverable terminal state merely because qpdf reports an incorrect password.

Architecture should distinguish:

```text
user-correctable password failure
```

from:

```text
processing/system failure
```

---

# 24. Retry Safety

After wrong password:

```text
source remains private
operation remains valid
capability remains usable
password field may be cleared
error displayed
user can retry
```

Do not expose whether any other password properties were close/correct.

Only:

```text
Incorrect password. Try again.
```

---

# 25. Password Attempt Limits

Do not build a password-cracking endpoint accidentally.

Although the user supplies passwords manually, repeated attempts need reasonable abuse protection.

Reuse existing request/tool rate limiting.

If current generic processing limits are insufficient for repeated password attempts, add a narrowly scoped server-side rate limit appropriate for Unlock attempts.

Do NOT implement:

- high-frequency automated attempts
- unlimited rapid password guesses

But also do not make normal typo correction painful.

Document any Unlock-specific limiter if added.

---

# 26. Wrong Password Classification

Inspect actual qpdf 12.4.2 failure behavior.

Do not classify every qpdf non-zero exit as:

```text
Incorrect password
```

Distinguish:

```text
wrong password
```

from:

```text
corrupt source
qpdf unavailable
timeout
filesystem failure
unexpected processing error
```

The distinction must be based on controlled qpdf behavior, not raw error text exposed to the user.

---

# 27. User-Safe Errors

Wrong password:

```text
Incorrect password. Try again.
```

Unencrypted PDF:

```text
This PDF is not password protected.
```

Expired operation:

```text
This PDF has expired. Upload it again to continue.
```

Generic processing failure:

```text
We couldn't unlock this PDF. Please try again.
```

Never expose qpdf stderr directly.

---

# 28. Application Action

Create:

```text
UnlockPdf
```

Suggested:

```text
app/Actions/Tools/Pdf/UnlockPdf.php
```

Responsibilities:

1. authorize operation
2. check expiration
3. resolve controlled encrypted source
4. validate password input
5. attempt qpdf decryption
6. classify wrong-password failure
7. preserve retryability on wrong password
8. handle system failures safely
9. validate decrypted output
10. verify output is unencrypted
11. verify page/document integrity
12. complete operation only after success
13. issue download capability
14. return safe metadata
15. discard password

---

# 29. Controller

Keep controller thin.

Potential:

```text
UnlockPdfInspectionController
UnlockPdfController
```

or established conventions.

Controller must NOT:

- construct qpdf commands
- classify raw qpdf errors ad hoc
- manipulate private paths
- log passwords
- persist passwords
- perform decryption directly

---

# 30. Request

Create/reuse focused request:

```text
UnlockPdfRequest
```

Validate:

```text
operation
processing capability
password
```

Do not require:

```text
password_confirmation
```

---

# 31. QpdfProcessor

Extend existing:

```text
QpdfProcessor
```

with a low-level decrypt/unlock capability.

Conceptual:

```text
unlock(
    input,
    output,
    password
)
```

or equivalent.

QpdfProcessor owns:

- qpdf decryption syntax
- password argument handling
- structured process invocation
- qpdf-specific failure classification information

Do not put qpdf syntax in the action/controller.

---

# 32. qpdf Syntax

Inspect:

```text
qpdf 12.4.2
```

documentation/help before implementation.

Do not guess.

Use the supported decryption operation.

Conceptually:

```text
encrypted input
+
password
+
decrypt
→ unencrypted output
```

Document exact implementation in the implementation record.

---

# 33. Wrong Password Result Type

Do not force the application layer to parse arbitrary stderr strings everywhere.

Prefer a controlled domain outcome/exception such as:

```text
IncorrectPdfPassword
```

or equivalent.

For example:

```text
QpdfProcessor
    ↓
recognizes qpdf authentication failure
    ↓
throws controlled IncorrectPdfPassword
```

Then:

```text
UnlockPdf
```

can preserve operation retryability.

---

# 34. Do Not Leak Password Through Exceptions

Be careful with:

```text
ProcessFailedException
```

or equivalent exceptions that may contain command arguments.

If the password is an argument, never log/stringify an exception that includes the full command.

Use sanitized exception handling.

---

# 35. Controlled Source

Source remains:

```text
storage/app/private/tools/{uuid}/input/input-001.pdf
```

or established equivalent.

Never use original filename as physical path.

---

# 36. Controlled Output

Physical result:

```text
storage/app/private/tools/{uuid}/output/result.pdf
```

Public filename:

```text
unlocked.pdf
```

---

# 37. Partial Output

A wrong password or qpdf failure may leave:

```text
partial result
```

Ensure it is removed before retry.

A subsequent correct password attempt must start from a clean output state.

---

# 38. Output Validation

After successful qpdf decryption verify:

1. result exists
2. result non-empty
3. valid PDF
4. output is NOT encrypted
5. document integrity is preserved
6. page count matches source after successful source authentication
7. output path is controlled

Do not issue download capability before all required validation passes.

---

# 39. Critical Invariant

Protect PDF success means:

```text
isEncrypted === true
```

Unlock PDF success means:

```text
isEncrypted === false
```

This must be verified.

qpdf exit code alone is insufficient.

---

# 40. Page Count

Once the correct password is available, obtain authoritative source page count if Stage 1 could not.

Then compare:

```text
encrypted source page count
==
unlocked output page count
```

Example:

```text
source:
8 pages

output:
8 pages
```

Mismatch is processing failure.

---

# 41. Content Integrity

Use distinguishable integration fixture.

Example protected source:

```text
PAGE 1
PAGE 2
PAGE 3
```

Unlock with correct password.

Verify output remains:

```text
PAGE 1
PAGE 2
PAGE 3
```

in source order.

Do not consider only page count sufficient for real integration verification.

---

# 42. Source Remains Unchanged

Unlock must never mutate the uploaded source in place.

Always produce:

```text
new output PDF
```

The encrypted source remains unchanged until TTL cleanup.

---

# 43. Result Metadata

Return safe result metadata:

```text
downloadUrl
filename
fileSize
pageCount
encrypted = false
expiresAt
```

Never return:

- password
- password hash
- qpdf command
- physical path
- capability hash

---

# 44. Download

Reuse existing ToolDownload infrastructure.

Filename:

```text
unlocked.pdf
```

Headers:

```text
Content-Type: application/pdf
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

Do not create a separate download architecture.

---

# 45. Frontend

Replace placeholder:

```text
/pdf/unlock
```

with focused Unlock PDF workspace.

Do not duplicate Protect UI blindly.

The user is entering an existing password, so no confirmation field is needed.

---

# 46. Initial State

Suggested:

```text
Unlock PDF

Remove password protection from a PDF you can open.

[ Drop a PDF here ]
or
[ Select PDF ]

Up to 50 MB
```

Use configured limit.

---

# 47. Inspection State

After successful encrypted-source inspection:

```text
protected-document.pdf

4.8 MB
Password protected
```

If page count is available:

```text
12 pages
```

If unavailable until password entry, do not display fake/unknown counts awkwardly.

---

# 48. Password Field

Display:

```text
PDF password
[ •••••••••••• ]
```

Helper:

```text
Enter the password currently required to open this PDF.
```

---

# 49. Show Password

Provide accessible:

```text
Show password
Hide password
```

consistent with Protect PDF.

---

# 50. No Confirmation

Do NOT add:

```text
Confirm password
```

This is not password creation.

---

# 51. Primary Action

Use:

```text
Unlock PDF
```

Do not use:

```text
Submit
Process
Continue
```

---

# 52. Processing State

Display:

```text
Unlocking your PDF…
```

Disable duplicate submission while qpdf is running.

Do not show fake progress.

---

# 53. Wrong Password UI

When password is wrong:

```text
Incorrect password. Try again.
```

Return UI to password-entry state.

Prefer clearing the password field after the failed processing attempt.

Preserve:

- uploaded source
- operation
- capability
- inspection state

The user should only need to enter another password.

---

# 54. Wrong Password UX

Do NOT:

- reset entire tool
- remove uploaded PDF
- require re-upload
- show technical qpdf output
- expose attempt details
- claim source is corrupt solely from authentication failure

---

# 55. Result State

Suggested:

```text
Your PDF is unlocked

12 pages
4.7 MB

The password requirement has been removed.

[ Download unlocked PDF ]

Files are automatically deleted after 60 minutes.

[ Unlock another PDF ]
```

Use actual configured TTL.

---

# 56. Password Clearing

After:

```text
successful unlock
```

clear password state immediately.

After:

```text
wrong password attempt
```

prefer clearing password and letting the user retry.

On reset:

```text
clear password
```

Do not retain password in result objects.

---

# 57. Replace Source

Before successful processing allow:

```text
Choose another PDF
```

Reset associated password state when source changes.

Do not accidentally apply a password from PDF A to PDF B.

---

# 58. Privacy

Accurate copy:

```text
Your PDF is stored temporarily for processing and automatically deleted after the temporary processing window.
```

Password-specific:

```text
Your password is used only to unlock this PDF and is not stored by Benchly Labs.
```

Only keep this claim if implementation satisfies it.

---

# 59. Ads

Preserve:

```text
tool-top
tool-result
content-inline
```

Do not place ads:

- inside password area
- between password field and Unlock PDF
- between result and download

---

# 60. Supporting Content

Suggested:

```text
How to unlock a PDF

1. Upload your password-protected PDF.
2. Enter the password used to open it.
3. Select Unlock PDF.
4. Download the unlocked copy.
```

Add:

```text
You must know the PDF's password. Benchly Labs does not recover or bypass forgotten passwords.
```

---

# 61. Related Tools

Use ToolRegistry.

Relevant:

```text
Protect PDF
Split PDF
Extract PDF Pages
Delete PDF Pages
```

Do not hard-code metadata.

---

# 62. Operational Status

After completion:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
Unlock PDF
```

should be operational.

Keep availability server-controlled.

---

# 63. SEO

Suggested title:

```text
Unlock PDF Online | Benchly Labs
```

Description:

```text
Remove password protection from a PDF using the password you already know.
```

Avoid SEO copy implying password cracking.

---

# 64. Analytics

Reuse existing abstraction.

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
tool = unlock-pdf
source_page_count
duration
failure_category
```

If tracking failure category, use broad safe values such as:

```text
incorrect_password
expired
processing_error
```

Never track:

- password
- password length
- password hash
- character classes
- number of matching characters
- qpdf command

---

# 65. Logging

Safe operational context:

```text
operation ID
tool = unlock-pdf
processing duration
failure category
source page count when available
```

Never log:

```text
password
password hash
full qpdf command containing password
raw request
```

---

# 66. Rate Limiting

Audit existing processing rate limits.

Wrong-password retries must remain usable for ordinary users but must not expose an effectively unlimited automated guessing endpoint.

Reuse existing limiter where sufficient.

If a specific limiter is required, configure it centrally.

Do not add Redis.

---

# 67. Cleanup

Reuse:

```text
php artisan tools:cleanup
```

and existing scheduled cleanup.

Wrong-password attempts must not create abandoned output files that survive unnecessarily.

Source operation remains until:

- successful completion + TTL
- reset/cleanup where supported
- expiration

---

# 68. No Database

No new tables.

No password history.

No unlock history requiring persistence.

---

# 69. No Queue

Keep synchronous processing.

No:

```text
Redis
workers
jobs
```

---

# 70. Accessibility

Ensure:

- keyboard upload
- labeled password field
- accessible visibility control
- field-associated error
- processing state announced
- incorrect-password error announced
- success state announced
- accessible download
- visible focus

---

# 71. Mobile

Verify narrow viewport:

- upload area
- source summary
- password input
- show/hide control
- error
- Unlock PDF button
- result
- download
- reset

No horizontal overflow.

---

# 72. Tests — Inspection

Test:

```text
encrypted PDF accepted
unencrypted PDF rejected
invalid PDF rejected
oversized PDF rejected
```

Where encrypted page count cannot be read before authentication, tests should reflect actual supported behavior.

---

# 73. Tests — Password Input

Test:

```text
missing password
short existing password accepted where valid
whitespace preserved
Unicode according to verified policy
```

Do not impose Protect's password-creation policy.

---

# 74. Tests — Correct Password

Given:

```text
encrypted fixture
correct password
```

Expect:

```text
success
unencrypted result
download capability
```

---

# 75. Tests — Wrong Password

Given:

```text
encrypted fixture
wrong password
```

Expect:

```text
safe incorrect-password response
no download capability
no successful output
operation remains retryable
processing capability remains usable
```

Then submit:

```text
correct password
```

against the SAME inspected operation.

Expect:

```text
success
```

This test is mandatory.

---

# 76. Tests — Multiple Wrong Attempts

Test reasonable repeated incorrect submissions under configured rate limiting.

Verify:

- operation does not corrupt
- source remains available
- no partial output leaks
- capability state remains correct

Do not write a brute-force test.

---

# 77. Tests — Unencrypted Source

An unencrypted PDF must be rejected.

Do not silently copy it.

---

# 78. Tests — Output Encryption State

After success:

```text
isEncrypted === false
```

must be asserted.

---

# 79. Tests — Page Count

Protect a known fixture and then unlock it.

Verify:

```text
original pages
==
protected pages after authentication
==
unlocked pages
```

---

# 80. Tests — Secret Persistence

Use a distinctive test password.

After:

```text
success
wrong-password failure
system failure
```

assert that password does not appear in:

```text
operation metadata
persistent operation files
```

No password-specific secret file should remain.

---

# 81. Tests — Logging

Where practical, capture logs for:

```text
wrong password
qpdf failure
```

Assert distinctive passwords are absent.

Do not stringify unsafe process exceptions during the test.

---

# 82. Tests — Partial Output

Simulate:

```text
wrong password
qpdf non-zero
timeout
invalid result
```

Ensure no partial `result.pdf` becomes downloadable.

---

# 83. Tests — Capability

Verify:

```text
valid capability
invalid capability
cross-operation capability
expired operation
malformed UUID
UUID alone insufficient
```

Wrong password must NOT consume valid capability.

---

# 84. Tests — Download

Verify:

```text
unlocked.pdf
```

and:

```text
Content-Type: application/pdf
Cache-Control: private, no-store
X-Content-Type-Options: nosniff
```

---

# 85. Real qpdf Verification

Use actual:

```text
qpdf 12.4.2
```

Create/use encrypted multi-page fixture.

Required sequence:

```text
unencrypted fixture
        ↓
protect using qpdf
        ↓
encrypted fixture
        ↓
attempt wrong password
        ↓
confirm failure
        ↓
attempt correct password
        ↓
decrypt
        ↓
inspect output
```

Verify:

```text
source encrypted = true
wrong password = rejected
correct password = accepted
output encrypted = false
page count preserved
content/order preserved
```

---

# 86. Protect → Unlock Round Trip

Perform a real round-trip verification:

```text
original.pdf
        ↓
Protect PDF encryption configuration
        ↓
protected.pdf
        ↓
Unlock PDF
        ↓
unlocked.pdf
```

Verify:

```text
original page count == unlocked page count
unlocked is not encrypted
expected page content/order remains intact
```

This validates interoperability between the two Benchly Labs tools.

---

# 87. PHP/Herd Discovery

Before declaring PHP unavailable:

1. inspect current PATH
2. run `where.exe php`
3. use PowerShell `Get-Command php -All` if available
4. inspect Laravel Herd installation/configuration
5. locate the active PHP executable used by Herd
6. use absolute executable path where appropriate

Do not change global machine configuration.

---

# 88. Full Regression Requirement

If PHP is found, run the entire suite.

The suite must cover:

```text
PDF Core
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
Unlock PDF
```

Report exact:

```text
tests
assertions
```

Do not use the old:

```text
78 / 325
```

as the new reported result.

That is only the last fully verified historical baseline.

---

# 89. Pint

If PHP is located:

```text
<php/path> vendor/bin/pint --test
```

or the correct Windows invocation for the installed environment.

Report actual result.

---

# 90. TypeScript

Run:

```bash
pnpm exec tsc --noEmit
```

Must pass.

---

# 91. Build

Run:

```bash
pnpm build
```

Must pass.

---

# 92. Cleanup Verification

If PHP is found, run:

```bash
php artisan tools:cleanup
```

using the actual PHP executable if necessary.

Verify no errors.

---

# 93. Route Verification

Inspect routes.

Confirm:

```text
GET  /pdf/unlock
POST /pdf/unlock/inspect
POST /pdf/unlock/process
```

or established equivalent.

No password in route parameters.

---

# 94. PHP Configuration

If PHP is found, report:

```text
PHP executable
PHP version
upload_max_filesize
post_max_size
memory_limit
max_execution_time
```

Expected known upload configuration:

```text
upload_max_filesize=50M
post_max_size=128M
```

Do not alter working configuration unless required.

---

# 95. Browser QA

If automated browser control remains unavailable, do not claim automated browser verification.

Update manual QA tracker for:

```text
Merge PDF
Split PDF
Rotate PDF
Delete PDF Pages
Extract PDF Pages
Protect PDF
Unlock PDF
```

Unlock-specific manual QA:

```text
desktop
mobile
drag/drop
file picker
encrypted source
unencrypted source rejection
password entry
show/hide password
wrong password
retry without re-upload
correct password after wrong password
processing
result
download
open downloaded PDF without password
reset
keyboard navigation
ad separation
console
```

Important manual result:

```text
Downloaded unlocked.pdf opens without requesting the old password.
```

---

# 96. Completion Report

Provide the following.

## Unlock PDF Flow

Summarize implementation.

## Inspection

Report:

- encrypted source detection
- unencrypted rejection
- page-count behavior before authentication

## Password Policy

Report:

```text
required:
minimum:
maximum:
empty-password behavior:
whitespace behavior:
Unicode behavior:
```

Do not call this the same policy as Protect unless it actually is.

## Wrong Password Retry

Explicitly confirm:

```text
wrong password does not require re-upload
wrong password does not consume capability
correct password can be retried against same operation
```

## qpdf Password Delivery

Report the same process-argument limitation accurately.

## Backend

Report:

- action
- request
- controllers
- QpdfProcessor changes
- PdfInspector changes
- wrong-password domain handling
- output validation
- lifecycle changes

## Frontend

Report:

- upload
- inspection
- password
- visibility
- wrong-password state
- retry behavior
- processing
- result
- reset
- mobile/accessibility

## Security

Confirm:

- password not persisted
- password not logged
- password not in analytics
- password not in URLs
- password not in database
- password not in session
- password cleared appropriately
- partial outputs unavailable
- source private
- result private
- capability download

## qpdf

Report:

```text
Version:
Encrypted source detected:
Wrong password rejected:
Correct password accepted:
Output encryption removed:
Page count preserved:
Content/order preserved:
Protect → Unlock round trip:
```

## Verification Debt

Report whether PHP/Pest verification for:

```text
Extract Pages
Protect PDF
```

has now been resolved.

## PHP/Herd

Report:

```text
PHP executable:
PHP version:
Discovery method:
```

If unavailable, list exact discovery attempts.

## PHP Configuration

Report:

```text
upload_max_filesize:
post_max_size:
memory_limit:
max_execution_time:
```

when available.

## Routes

List relevant routes.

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

Report exact actual:

```text
XX tests
XX assertions
```

If PHP truly unavailable:

```text
PHP/Pest verification remains unavailable after Herd executable discovery attempts.
```

## Pint

Report actual.

## TypeScript

Report actual.

## Build

Report actual.

## Cleanup

Report actual.

## Browser Verification

Report actual only.

## Manual QA

Report current status.

## Deviations

Document deviations.

---

# 97. Acceptance Criteria

PDF-UNLOCK-001 is complete when:

1. `/pdf/unlock` is operational.
2. Exactly one PDF is accepted.
3. Existing validation infrastructure is reused.
4. Encrypted PDF is accepted.
5. Unencrypted PDF is rejected.
6. Source remains private.
7. Source uploads once.
8. Existing operation lifecycle is reused.
9. Stage 2 requires processing capability.
10. UUID alone is insufficient.
11. Password is submitted only in POST body.
12. Password confirmation is not required.
13. Protect's 8-character creation minimum is not blindly reused.
14. Password whitespace is not trimmed.
15. Unicode policy is documented.
16. Empty-password behavior is documented.
17. Password is not persisted.
18. Password is not stored in database.
19. Password is not stored in session.
20. Password is not stored in cookies.
21. Password is not stored in browser storage.
22. Password is not in URLs.
23. Password is not in analytics.
24. Password is not in logs.
25. Password is not returned in responses.
26. qpdf process exposure limitation remains documented.
27. Structured process arguments are used.
28. Shell interpolation is not used.
29. Unsafe process exceptions are sanitized.
30. QpdfProcessor owns qpdf syntax.
31. UnlockPdf owns orchestration.
32. Controller remains thin.
33. Wrong password is distinguished from system failure.
34. Wrong password returns safe error.
35. Wrong password does not require re-upload.
36. Wrong password does not consume processing capability.
37. Correct password can be retried against same operation.
38. Partial wrong-password output is removed.
39. Existing rate limiting protects attempts.
40. Correct password successfully decrypts source.
41. Output exists.
42. Output is non-empty.
43. Output is structurally valid.
44. Output is verified unencrypted.
45. Page count is preserved.
46. Page content/order is preserved in real verification.
47. Source remains unchanged.
48. Result downloads as `unlocked.pdf`.
49. Existing ToolDownload is reused.
50. Download is private/no-store.
51. `nosniff` remains enabled.
52. UI is focused on unlocking.
53. UI uses one password field.
54. UI does not request confirmation.
55. UI supports accessible visibility control.
56. Wrong-password UI allows retry.
57. Password clears appropriately.
58. Result does not display password.
59. Privacy messaging is accurate.
60. Tool does not claim password recovery.
61. Tool does not implement cracking.
62. Ads remain separate from password controls.
63. No authentication is added.
64. No database persistence is added.
65. No queues are added.
66. Redis is not added.
67. R2 is not added.
68. Ghostscript is not added.
69. ImageMagick is not added.
70. LibreOffice is not added.
71. PDF.js is not added.
72. OCR is not added.
73. Existing tools remain intact.
74. qpdf 12.4.2 is verified.
75. Real wrong-password failure is verified.
76. Real correct-password success is verified.
77. Real output encryption removal is verified.
78. Protect → Unlock round trip is verified.
79. PHP/Herd executable discovery is attempted.
80. Full Pest suite runs if PHP is found.
81. Extract Pages verification debt is resolved if PHP is found.
82. Protect PDF verification debt is resolved if PHP is found.
83. Pint runs if PHP is found.
84. TypeScript passes.
85. Production build passes.
86. Cleanup runs if PHP is found.
87. Manual QA status is accurate.

---

# 98. Implementation Rules

1. Inspect Protect PDF first.
2. Reuse its secret-handling conventions.
3. Inspect qpdf 12.4.2 help before coding.
4. Reuse single-PDF operation infrastructure.
5. Do not duplicate capability infrastructure.
6. Do not duplicate download infrastructure.
7. Do not duplicate cleanup infrastructure.
8. Keep source private.
9. Keep output private.
10. Never trim passwords.
11. Never log passwords.
12. Never persist passwords.
13. Never put passwords in URLs.
14. Never interpolate passwords into shell commands.
15. Sanitize process failures.
16. Wrong password is a user-correctable state.
17. Wrong password must not require re-upload.
18. Wrong password must not consume capability.
19. Remove partial output before retry.
20. Do not classify every qpdf failure as wrong password.
21. Verify output is unencrypted.
22. Verify page count.
23. Verify content/order with real fixture.
24. Do not mutate source.
25. Use controlled output path.
26. Reuse ToolDownload.
27. No auth.
28. No database.
29. No queues.
30. No Redis.
31. No R2.
32. No Ghostscript.
33. No ImageMagick.
34. No LibreOffice.
35. No PDF.js.
36. No OCR.
37. No password cracking.
38. No password recovery.
39. Locate Herd PHP before declaring it unavailable.
40. Do not change global PATH.
41. Run full regressions when PHP is found.
42. Report verification truthfully.

---

# 99. Architecture

```text
GET /pdf/unlock
        │
        ▼
Unlock PDF UI
        │
        │ encrypted.pdf
        ▼
POST /pdf/unlock/inspect
        │
        ▼
Shared PDF Inspection
        │
        ├── PDF candidate valid
        └── encrypted = true
        │
        ▼
Private ToolOperation
        │
        ▼
Processing Capability
        │
        ▼
PDF Password
        │
        ▼
POST /pdf/unlock/process
        │
        ▼
Capability Authorization
        │
        ▼
UnlockPdf
        │
        ▼
QpdfProcessor
        │
        ├──── wrong password
        │         │
        │         ▼
        │    Retryable Error
        │         │
        │         └── same operation
        │             same capability
        │
        └──── correct password
                  │
                  ▼
             Decrypt PDF
                  │
                  ▼
              result.pdf
                  │
                  ▼
          Output Validation
                  │
                  ├── valid PDF
                  ├── encrypted = false
                  ├── page count preserved
                  └── controlled output
                  │
                  ▼
             ToolDownload
                  │
                  ▼
             unlocked.pdf
```

---

# 100. Next Ticket

After PDF-UNLOCK-001:

```text
STOP
```

Do not automatically implement another tool.

At that point the first page-manipulation/security group is operational:

```text
Merge
Split
Rotate
Delete Pages
Extract Pages
Protect
Unlock
```

The remaining initial PDF tools are:

```text
PDF to JPG
JPG to PDF
Compress PDF
```

The recommended next architectural ticket should be decided only after reviewing the current implementation and processing dependencies.

Do not install Ghostscript, ImageMagick, Poppler, LibreOffice, or another binary as part of PDF-UNLOCK-001.

---

# 101. Stop Condition

Once PDF-UNLOCK-001:

- accepts encrypted PDFs
- rejects unencrypted PDFs
- accepts an existing password
- handles secrets consistently with Protect
- safely distinguishes incorrect password
- permits retry without re-upload
- preserves processing capability after incorrect password
- decrypts using qpdf
- verifies output is unencrypted
- preserves page count
- verifies content/order
- downloads securely as `unlocked.pdf`
- attempts Herd PHP discovery
- resolves accumulated PHP verification debt where possible
- passes available regressions
- passes TypeScript
- passes production build
- updates manual QA
- produces an implementation record

STOP.

Wait for the next instruction.