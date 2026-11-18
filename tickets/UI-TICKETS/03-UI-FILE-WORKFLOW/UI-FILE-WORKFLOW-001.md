# UI-FILE-WORKFLOW-001 — Unified File Processing Journey

## Status

```text
CURRENT TICKET
```

`UI-FILE-WORKFLOW-001` has **not** been implemented yet.

The repository currently contains:

```text
DONE
UI-FOUNDATION-001

DONE
UI-FILE-ROUTER-001

DONE
Recent homepage refinements
- compact homepage file entry
- simplified homepage content
- sticky 160px desktop ad rails
- waitlist signup

CURRENT
UI-FILE-WORKFLOW-001
```

Do not create another replacement ticket.

Implement this ticket against the repository as it exists now.

---

# 1. Objective

Complete the file-first Benchly Labs workflow so the experience becomes:

```text
Choose File
    ↓
Detect File
    ↓
Choose Action / Output
    ↓
Carry Original File Into Tool
    ↓
Configure
    ↓
Process
    ↓
Result
    ↓
Download
    ↓
Start Again / Change Action
```

The user should upload/select a file once.

They should not have to upload the same file again simply because Benchly navigated them from the homepage to the appropriate tool.

The experience should feel like one continuous operation.

---

# 2. Existing User Journey

`UI-FILE-ROUTER-001` currently provides:

```text
Homepage
    ↓
Drop / Choose File
    ↓
Bounded Local Detection
    ↓
Registry-backed Recommendations
    ↓
Choose Action
    ↓
Memory-only Handoff
    ↓
Destination Tool
```

Image Convert currently proves:

```text
File
+
source format
+
selected target format
```

can survive normal Inertia navigation.

However, this is currently only partially integrated.

The workflow architecture must now be completed and standardized.

---

# 3. Target Journey — Image

Example:

```text
Homepage

photo.png
PNG • 3.2 MB

Convert to
[JPG] [WebP]

Other actions
[Compress]
[Resize]
[Crop]

        ↓

User chooses WebP

        ↓

Image Converter

photo.png
PNG • 3.2 MB

Convert to
WebP

Quality
Balanced

[Convert]

        ↓

Converting image…

        ↓

Conversion complete

photo.webp
1.1 MB

66% smaller

[Download]

[Convert another image]
[Change action]
```

Requirements:

```text
No second upload.
No second target-format selection.
No duplicate file persistence.
No bypass of authoritative validation.
```

---

# 4. Target Journey — PDF

Example:

```text
Homepage

report.pdf
PDF • 8.4 MB

Optimize
[Compress]
[OCR]

Edit
[Split]
[Rotate]
[...]

        ↓

User chooses Compress

        ↓

Compress PDF

report.pdf
PDF • 8.4 MB

Compression
Balanced

[Compress PDF]

        ↓

Compressing PDF…

        ↓

Compression complete

Original
8.4 MB

Compressed
3.1 MB

63% smaller

[Download PDF]

[Compress another PDF]
[Change action]
```

No second upload should occur.

---

# 5. Target Journey — Word

Example:

```text
Homepage

proposal.docx
Word Document • 1.4 MB

Recommended

[Convert to PDF]

        ↓

Word to PDF

proposal.docx
Word Document • 1.4 MB

[Convert to PDF]

        ↓

Converting document…

        ↓

Conversion complete

proposal.pdf

[Download PDF]

[Convert another document]
[Change action]
```

---

# 6. Architecture Rule

Do NOT create a generic processing engine.

Architecture remains:

```text
Universal File Router
        ↓
FileActionResolver
        ↓
Ephemeral File Handoff
        ↓
Destination Tool
        ↓
Existing Tool Validation
        ↓
Existing Processor
        ↓
Existing Private Storage
        ↓
Existing Capability Download
```

This ticket standardizes:

```text
workflow
handoff
states
result presentation
restart behavior
change-action behavior
```

It does NOT replace processing architecture.

---

# 7. Existing Systems Remain Authoritative

Do not bypass or weaken:

```text
ToolRegistry
FileActionResolver

PDF validation
Image validation
Word validation
OCR validation

ToolOperation

capability authorization
private storage
cleanup
retention

rate limiting
CSRF

processing timeouts
download authorization
```

Client handoff metadata is UX state.

It is not trusted processing state.

---

# 8. Current Repository State

The audit confirmed:

### Implemented

```text
Homepage file-first journey
PDF/JPEG/PNG/WebP bounded signature detection
DOCX MIME + extension routing guidance
Registry-backed recommendations
Same-format filtering
Memory-only handoff
Destination route matching
One-time handoff consumption
Image Convert target-format handoff
Direct tool URLs
Hard-refresh fallback
Privacy-safe router analytics
```

### Existing individual tool capabilities

Image Convert, Compress Image, Compress PDF and Word to PDF already independently provide much of:

```text
upload
authoritative inspection
configuration
processing
processing labels
disabled controls while processing
safe errors
secure downloads
result metadata
reset/start-another behavior
privacy messaging
```

The purpose of this ticket is to unify those behaviors without rewriting their processing engines.

---

# 9. Recent Homepage Changes — Must Preserve

Recent work added:

```text
sticky desktop advertising rails
waitlist signup
homepage simplification
```

These must not regress.

---

# 10. Sticky Advertising Rails

Current behavior:

```text
desktop rail width:
160px

sticky positioning:
top-24

visibility:
2xl and above
```

The sticky positioning applies to the full rail column so both:

```text
empty ad slots
filled ad slots
```

remain sticky.

Do not undo this.

Relevant file:

```text
resources/js/components/ads/ad-rail-layout.tsx
```

---

# 11. Waitlist Signup — Must Preserve

Homepage contains a waitlist signup directly after:

```text
Your file stays under your control.
```

Current behavior:

```text
email normalized
email validated
unique storage
repeat submissions succeed
no duplicate rows
rate limit: 5 attempts/minute
no external email provider
no new dependency
```

Relevant files include:

```text
resources/js/components/home/waitlist-signup.tsx

app/Http/Controllers/WaitlistSubscriberController.php

database/migrations/2026_10_07_000000_create_waitlist_subscribers_table.php
```

Do not move/remove/rebuild the waitlist unless required to fix a regression.

---

# 12. Production Migration Requirement

The waitlist migration means production requires:

```bash
php artisan migrate
```

This workflow ticket must not modify that requirement unnecessarily.

---

# 13. Establish New Baseline First

The previous full baseline was:

```text
Laravel:
393 tests
2,414 assertions

Browser logic:
146 / 146

Router:
4 / 4

TypeScript:
passed

Production build:
passed

Pint:
passed
```

Recent waitlist work added backend behavior and focused tests:

```text
Focused:
11 tests
93 assertions
```

Therefore:

```text
DO NOT automatically treat 393 / 2,414 as the new canonical baseline.
```

Before implementing workflow changes:

```text
run full Laravel suite
run full browser logic suite
run TypeScript
run Pint
run production build
```

Record the resulting green baseline.

That becomes the starting baseline for this ticket.

If failures already exist:

```text
STOP
```

Determine whether they are pre-existing before implementing workflow changes.

---

# 14. Read Existing Implementation Records

Before implementation read:

```text
tickets/UI-TICKETS/01-UI-FOUNDATION/UI-FOUNDATION-001-IMPLEMENTATION.md

tickets/UI-TICKETS/02-UI-FILE-ROUTER/UI-FILE-ROUTER-001-IMPLEMENTATION.md
```

Also inspect the recent homepage implementation-record updates concerning:

```text
sticky advertising rails
waitlist signup
homepage content changes
```

Do not implement from assumptions.

---

# 15. Audit Current Handoff

Inspect:

```text
resources/js/lib/file-router.ts
resources/js/components/tools/universal-file-workspace.tsx
resources/js/pages/tools/image/convert.tsx
```

or their actual current paths.

Document current:

```text
handoff creation
handoff storage
handoff targeting
handoff consumption
handoff cleanup
target-format handling
source-format handling
```

Preserve the working architecture unless a change is necessary.

---

# 16. One Canonical Handoff System

There must remain exactly one canonical ephemeral file handoff mechanism.

Do NOT create:

```text
HomepageHandoff
ImageHandoff
PdfHandoff
WordHandoff
ToolHandoff
```

as separate systems.

The existing handoff mechanism should be extended.

---

# 17. Canonical Handoff Contract

The current audit describes the handoff approximately as:

```text
file
+
format
+
action
```

Extend/refine it into an explicit workflow contract.

Conceptually:

```ts
type FileWorkflowHandoff = {
    file: File;
    sourceFormat: string;
    destinationTool: string;
    destinationRoute: string;
    operation: string;
    targetFormat?: string;
    origin: 'homepage' | 'tool';
};
```

Do not blindly copy this exact type.

Follow current project conventions.

The important requirements are:

```text
original File
normalized source format
explicit destination
operation
optional target format
origin
```

---

# 18. Handoff Must Remain Memory-Only

Do NOT persist the original File in:

```text
localStorage
sessionStorage
IndexedDB
cookies
database
cache
filesystem
cloud storage
URL
query string
Inertia props
```

The file exists only in browser memory until actual processing requires upload.

---

# 19. Do Not Pre-Upload

Do not upload files to Benchly merely to make navigation easier.

Required flow:

```text
Homepage
    ↓
File stays browser-local
    ↓
Choose action
    ↓
Navigate to tool
    ↓
Tool receives File
    ↓
User configures
    ↓
User clicks process
    ↓
Normal secure upload/process begins
```

---

# 20. Destination Targeting

Handoff must be explicitly targeted.

Example:

```text
handoff destination:
image-convert
```

must not be consumable by:

```text
image-compress
pdf-compress
word-to-pdf
```

unless a new deliberate Change Action handoff is created.

---

# 21. Compatibility Before Consumption

Before claiming the handoff, the destination tool must perform lightweight compatibility validation.

Examples:

```text
Compress Image
accepts:
jpg
png
webp
```

If handoff says:

```text
source = pdf
```

it must not initialize Compress Image.

Likewise:

```text
Compress PDF
```

must not initialize with:

```text
PNG
```

---

# 22. Authoritative Validation Still Happens

Lightweight client compatibility checks do NOT replace:

```text
server MIME inspection
signature inspection
structural PDF validation
image validation
Word validation
pixel limits
page limits
size limits
encrypted-file handling
```

Existing backend validation remains authoritative.

---

# 23. Handoff Consumption

Normal destination initialization:

```text
Destination loads
    ↓
Check handoff
    ↓
Destination matches?
    ↓
Source format compatible?
    ↓
Optional target valid?
    ↓
Claim handoff
    ↓
Initialize selected-file state
```

Invalid handoff:

```text
ignore safely
    ↓
show normal uploader
```

Do not crash.

---

# 24. Handoff Cleanup

After successful claim:

```text
handoff must not remain available for unrelated future navigation
```

But the destination tool must retain its own reference to the original:

```text
File
```

while its current page lifecycle remains active.

This enables:

```text
retry
Change Action
```

---

# 25. Hard Refresh

Hard refresh destroys memory-only handoff.

Expected:

```text
/image/convert
    ↓
refresh
    ↓
normal uploader
```

This is acceptable.

Do NOT persist files to solve it.

---

# 26. Browser Back

Verify:

```text
Homepage
→ Tool
→ Back
```

does not crash.

If homepage file state survives naturally:

```text
acceptable
```

If it resets:

```text
acceptable
```

Do not introduce persistent storage merely to preserve Back state.

---

# 27. Browser Forward

Consumed handoff must not unexpectedly reappear when navigating Forward.

Verify this explicitly.

---

# 28. Unified Workflow States

Representative file tools should share a consistent conceptual lifecycle:

```text
idle
    ↓
selected
    ↓
configured
    ↓
processing
    ↓
success
```

with branches:

```text
validation_error
processing_error
```

Do not force every tool into one giant state machine if current architecture does not need it.

The UX should nevertheless be consistent.

---

# 29. Shared Workflow Responsibility

Shared workflow architecture should own:

```text
selected-file presentation
replace/remove behavior
processing presentation
error layout
success/result layout
download hierarchy
Start Again
Change Action
```

Tool-specific pages continue owning:

```text
compression options
conversion target
quality
resize dimensions
PDF options
Word options
OCR options
```

---

# 30. Do Not Build a God Component

Do NOT build:

```text
UniversalFileTool.tsx
```

that understands:

```text
Image Convert settings
Image Compress settings
PDF compression settings
Word conversion settings
OCR settings
crop settings
page editing
```

Shared workflow owns lifecycle.

Tools own operation configuration.

---

# 31. Reusable Components

Evaluate introducing/refining:

```text
FileWorkflow
FileWorkflowSelectedFile
FileWorkflowProcessing
FileWorkflowError
FileWorkflowResult
FileWorkflowActions
FileActionRecommendations
```

Only create abstractions with real reuse.

Prefer composition over large conditional components.

---

# 32. Existing Components

Reuse where appropriate:

```text
ToolPageShell
ToolWorkspace
FileToolWorkspace
FileDropZone
SelectedFile
AdRailLayout
AdSlot
SiteContainer
```

Do not recreate them.

---

# 33. Selected File State

After homepage handoff:

Do NOT show:

```text
large upload dropzone
+
selected file
```

at the same time.

Instead:

```text
Selected File

photo.png
PNG • 3.2 MB

[Replace]
[Remove]

Configuration
...
```

---

# 34. Direct Tool Visit

Direct navigation still shows:

```text
FileDropZone
```

Example:

```text
/image/compress
```

without handoff:

```text
Compress Image

Drop an image here

[Choose Image]
```

This behavior must remain.

---

# 35. Replace File

After a file has been selected or handed off:

```text
Replace
```

must allow selecting another file.

Replacement must:

```text
clear stale inspection
clear stale errors
clear stale results
clear stale configuration derived from previous file where necessary
inspect new file
initialize configuration appropriately
```

---

# 36. Remove File

Provide:

```text
Remove
```

where appropriate.

Remove should:

```text
clear selected File
clear inspection
clear result
clear errors
clear handoff-derived state
return to uploader
```

---

# 37. Configuration Hierarchy

Once a file exists:

```text
Selected File

Primary Configuration

Advanced Options
(if genuinely necessary)

Primary Action
```

Do not make the user hunt for the processing button.

---

# 38. Preserve Existing Defaults

Do not change safe existing defaults.

Examples:

```text
Image Convert quality
Compress Image mode
Compress PDF mode
Word conversion options
```

Workflow consistency must not alter processing semantics.

---

# 39. Processing State

Use operation-specific language.

Examples:

```text
Converting image…
Compressing image…
Compressing PDF…
Converting document…
```

Do not use vague:

```text
Processing file…
```

when the actual operation is known.

---

# 40. No Fake Progress

Do not show:

```text
15%
42%
86%
```

unless real progress is available.

Use:

```text
spinner
activity indicator
operation label
```

instead.

---

# 41. Processing Lock

While processing:

```text
disable primary action
disable conflicting configuration
prevent duplicate submission
```

Rapid:

```text
double click
Enter + click
multiple clicks
```

must not create duplicate client requests.

Do not claim server idempotency unless it actually exists.

---

# 42. Error Presentation

Errors should be:

```text
safe
clear
operation-specific where possible
recoverable where possible
```

Example:

```text
We couldn't compress this PDF.

Check that the file is a valid PDF and try again.
```

Never expose:

```text
stack trace
shell command
binary path
filesystem path
database details
internal exception
capability token
```

---

# 43. Retry

If processing fails but the original browser File still exists:

```text
[Try again]
```

should reuse it.

Do not force re-upload for recoverable errors.

---

# 44. Validation Failure

If authoritative server validation rejects the file:

```text
show safe validation message
```

and provide:

```text
Replace file
```

The router having recognized the file does not override authoritative validation.

---

# 45. Success State

Use consistent hierarchy:

```text
Operation complete

output.ext

Result metadata

[Download]

[Start again]
[Change action]
```

Download is the primary action.

---

# 46. Secure Download

Do not replace existing capability downloads.

Preserve:

```text
private storage
capability authorization
controlled download behavior
expiry behavior
operation isolation
```

No public result URLs.

---

# 47. Result Metadata

Display where safely available:

```text
output filename
output format
output size
original size
dimensions
page count
size change
```

Do not perform expensive extra processing just for decorative metadata.

---

# 48. Size Savings

Introduce a shared safe calculation/presentation where appropriate.

Example:

```text
Original:
8.4 MB

Result:
3.1 MB

63% smaller
```

If result is larger:

```text
Original:
1.1 MB

Result:
1.3 MB
```

Do NOT display:

```text
-18% saved
```

Use neutral language such as:

```text
Result is 18% larger
```

or omit the percentage if that produces cleaner UX.

---

# 49. Start Again

Every representative tool must support:

```text
Start again
```

or a context-specific equivalent:

```text
Convert another image
Compress another image
Compress another PDF
Convert another document
```

This must:

```text
clear result
clear error
clear selected File
clear inspection
clear handoff-derived state
restore uploader
```

No homepage navigation required.

---

# 50. Change Action

Success state must also provide:

```text
Change action
```

This means:

```text
use the original source File
    ↓
resolve compatible actions
    ↓
show alternative actions
    ↓
choose another tool
    ↓
memory-only handoff
    ↓
navigate
```

No re-upload.

---

# 51. Original File Is Important

Example:

```text
photo.png
    ↓
Compress
    ↓
photo-compressed.png
```

`Change action` should operate on:

```text
photo.png
```

not:

```text
photo-compressed.png
```

The generated result is not silently promoted to the next workflow input.

---

# 52. Do Not Implement Generic Result Chaining

Do NOT implement:

```text
Continue with result
```

in this ticket.

That would introduce chains such as:

```text
PNG
→ WebP
→ Compress
→ Resize
→ PDF
```

This requires separate lifecycle/security/product design.

For this ticket:

```text
Change action = original source File
```

---

# 53. FileActionRecommendations

The recommendation rendering currently embedded in:

```text
UniversalFileWorkspace
```

must be evaluated for extraction/reuse.

Preferred architecture:

```text
UniversalFileWorkspace
        │
        └── FileActionRecommendations

Tool Result
        │
        └── Change Action
                │
                └── FileActionRecommendations
```

Do not duplicate the recommendation UI in every tool.

---

# 54. Registry-Backed Recommendations

`Change Action` must use the same canonical recommendation data produced from:

```text
ToolRegistry
+
FileActionResolver
```

Do not create frontend compatibility maps.

---

# 55. Current Action

When Change Action is opened, prefer excluding the currently completed action.

Example:

```text
Current:
Compress Image

Change Action:
Convert to JPG
Convert to WebP
Resize
Crop
```

Repeating Compress is already supported through:

```text
Start Again
```

If architecture makes including the current action substantially cleaner, document the decision.

But avoid confusing duplication.

---

# 56. Tool-to-Tool Handoff

Example:

```text
photo.png
    ↓
Compress Image
    ↓
Success
    ↓
Change Action
    ↓
Convert to WebP
    ↓
Image Convert
```

The original:

```text
photo.png
```

must be handed to Image Convert.

The target:

```text
WebP
```

must be preselected.

---

# 57. Tool-to-Tool Handoff Uses Same System

Do not create another store.

The same handoff system must support:

```text
homepage → tool
tool → tool
```

---

# 58. Handoff Origin

Add safe origin metadata if useful:

```text
homepage
tool
```

Direct visits have no handoff.

Analytics may classify them as:

```text
direct
```

without storing that inside a nonexistent handoff.

---

# 59. Representative Tool Scope

Implement the complete shared workflow on:

```text
1. Image Convert
2. Compress Image
3. Compress PDF
4. Word to PDF
```

Do NOT migrate every file tool yet.

Full migration belongs to:

```text
UI-TOOLS-MIGRATION-001
```

---

# 60. Image Convert

Image Convert is already partially connected.

Complete it.

Must support:

```text
homepage handoff
original File retained
target format preselection
target format changing
invalid target protection
same-format protection
processing
error
retry
success
secure download
Start Again
Change Action
tool→tool handoff
direct navigation
normal uploader fallback
```

---

# 61. Image Convert — Target Normalization

Existing behavior maps router:

```text
jpg
```

to tool internal:

```text
jpeg
```

Preserve this correctly.

Do not create duplicate JPG/JPEG states.

---

# 62. Image Convert — Invalid Target

Reject/ignore:

```text
PNG → PNG
JPG → JPG
WebP → WebP
```

even if upstream router normally prevents them.

Also reject unsupported targets such as:

```text
AVIF
GIF
HEIC
```

unless actual Image Convert support exists.

---

# 63. Compress Image

Add homepage handoff support.

Required:

```text
Homepage
    ↓
PNG/JPG/WebP
    ↓
Compress
    ↓
Compress Image
    ↓
selected file already present
```

Do not make the user upload again.

---

# 64. Compress Image

Preserve existing:

```text
authoritative inspection
pixel-bomb protection
animation restrictions
orientation handling
metadata stripping
transparency handling
compression modes
private storage
capability download
cleanup
rate limiting
```

This ticket should not rewrite ImageProcessor.

---

# 65. Compress PDF

Add homepage handoff support.

Required:

```text
Homepage
    ↓
PDF
    ↓
Compress
    ↓
Compress PDF
    ↓
selected PDF already present
```

Preserve existing PDF validation.

---

# 66. Compress PDF

Do not alter:

```text
MuPDF behavior
compression modes
meaningful-savings logic
private storage
capability downloads
cleanup
rate limits
timeouts
```

unless a minimal workflow integration change is required.

---

# 67. Word to PDF

Add DOCX homepage handoff.

Required:

```text
Homepage
    ↓
DOCX
    ↓
Convert to PDF
    ↓
Word to PDF
    ↓
selected document already present
```

---

# 68. DOC Support

Audit actual Word-to-PDF implementation.

If it supports:

```text
DOCX only
```

then universal workflow supports:

```text
DOCX only
```

If it genuinely supports:

```text
DOC
+
DOCX
```

support both.

Do not expand LibreOffice input formats as part of this ticket.

---

# 69. Word Conversion Security

Preserve:

```text
private storage
isolated LibreOffice execution
timeout behavior
output validation
cleanup
capability download
safe error handling
```

Do not rewrite the conversion engine.

---

# 70. Direct Tool Visits

For all four representative tools:

```text
direct URL
    ↓
normal uploader
    ↓
select file
    ↓
configure
    ↓
process
    ↓
download
```

must continue working.

Universal handoff is additive.

---

# 71. Tool Header

Preserve:

```text
breadcrumbs
tool title
description
top ad
desktop ad rails
```

from `UI-FOUNDATION-001`.

Do not redesign global tool pages here.

---

# 72. Sticky Side Ads

Preserve current:

```text
160px rail
2xl-only
top-24 sticky
```

behavior.

Do not move sticky positioning back onto only the filled ad content.

The rail itself should remain sticky whether ad inventory is empty or filled.

---

# 73. Critical Ad Placement Rule

Do not place an advertisement between:

```text
configuration
and
primary process action
```

Do not place an advertisement between:

```text
result
and
Download
```

These are single interaction units.

---

# 74. Result Advertisement

If:

```text
tool-result
```

is used:

Preferred:

```text
Result

[Download]

[Result Ad]

Start Again
Change Action
Related Tools
```

Download remains immediately associated with the result.

---

# 75. Mobile

Mobile flow:

```text
Title
Description

Top Ad

Selected File

Configuration

Primary Action

Processing / Result

Download

Start Again
Change Action

Result Ad
Related Tools
```

No side rails.

---

# 76. Desktop

Desktop:

```text
                    Tool Title
                    Description

                      Top Ad

160px rail    ┌─────────────────────┐    160px rail
              │ Selected File       │
              │                     │
              │ Configuration       │
              │                     │
              │ Primary Action      │
              └─────────────────────┘
```

Side rails appear only at established breakpoint.

---

# 77. Workspace Stability

Avoid dramatic layout jumps between:

```text
idle
selected
processing
result
```

Keep the primary workspace width stable.

---

# 78. Privacy Messaging

Preserve accurate tool-specific privacy messaging.

Do not claim:

```text
Your file never leaves your browser
```

for server-processed tools.

Use accurate existing language about:

```text
private processing
temporary storage
automatic deletion
```

Browser-only tools can use browser-local language.

---

# 79. Analytics

Extend existing privacy-safe analytics to the unified workflow.

Potential events:

```text
file_workflow_started
file_handoff_consumed
file_processing_started
file_processing_succeeded
file_processing_failed
file_download_requested
file_workflow_restarted
file_action_change_opened
file_action_changed
file_handoff_failed
```

Follow existing event naming conventions.

Do not create duplicates if equivalent events already exist.

---

# 80. Safe Analytics Properties

Allowed:

```text
tool slug
operation
normalized source format
normalized output format
processing mode
handoff origin
success/failure
safe error category
duration bucket
size bucket
```

---

# 81. Analytics Must Never Include

Never emit:

```text
filename
email
file contents
document contents
image pixels
EXIF
GPS
file hash
filesystem path
capability token
download URL
password
PDF password
raw exception
raw processor stderr
```

Waitlist analytics and file workflow analytics must remain logically separate.

---

# 82. Safe Error Categories

If error classification is useful:

```text
validation
unsupported
too_large
processing
timeout
download
handoff
network
unknown
```

Do not emit raw server messages into analytics.

---

# 83. Accessibility

Shared workflow must support:

```text
keyboard operation
visible focus
selected-file announcements
processing status
error announcements
success announcements
accessible Download
accessible Replace
accessible Remove
accessible Start Again
accessible Change Action
accessible recommendation groups
```

---

# 84. Processing Status

Use appropriate:

```text
aria-live
role=status
```

or existing project conventions.

Do not repeatedly spam screen readers with animation updates.

---

# 85. Success Status

Success should be announced once.

Download should remain keyboard reachable immediately.

---

# 86. Error Focus

On validation/processing error:

```text
announce the error
```

and ensure the user can immediately:

```text
retry
replace file
adjust configuration
```

where applicable.

---

# 87. Keyboard Workflow

A keyboard-only user must be able to:

```text
choose file
replace file
remove file
configure
process
retry
download
start again
open Change Action
select another action
```

---

# 88. Multi-File Tools

Do NOT solve full unified workflow for:

```text
Merge PDF
multi-image JPG to PDF
```

in this ticket.

They belong to:

```text
UI-TOOLS-MIGRATION-001
```

The shared architecture should not unnecessarily prevent future multi-file support.

---

# 89. Complex PDF Tools

Do not migrate:

```text
Split PDF
Rotate PDF
Delete Pages
Extract Pages
Add Page Numbers
Protect PDF
Unlock PDF
OCR PDF
```

in this ticket unless a tiny integration is necessary to support recommendation/navigation architecture.

Their full migration comes next.

---

# 90. Crop

Do not migrate the interactive Crop editor in this ticket.

Its editor-specific UX belongs to:

```text
UI-TOOLS-MIGRATION-001
```

---

# 91. No New State Management Dependency

Do not add:

```text
Redux
Zustand
MobX
```

Existing React/Inertia architecture should be sufficient.

---

# 92. No New Dependency Expected

Expected:

```text
NO NEW DEPENDENCIES
```

If a substantial/new dependency appears necessary:

```text
STOP
```

Report:

```text
package
version
purpose
why existing architecture cannot solve it
bundle impact
maintenance status
security implications
```

Wait for approval.

---

# 93. Tests — Baseline

Before implementation run:

```text
full Laravel suite
full browser logic suite
TypeScript
Pint
production build
```

Record starting baseline.

Because backend waitlist work occurred after the previous full run, this is mandatory.

---

# 94. Tests — Handoff Contract

Test:

```text
homepage → Image Convert
homepage → Compress Image
homepage → Compress PDF
homepage → Word to PDF
```

where supported.

---

# 95. Tests — Destination Matching

Verify:

```text
Image Convert handoff
```

cannot be consumed by:

```text
Compress Image
```

unless a new deliberate handoff is created.

Likewise across PDF/Word destinations.

---

# 96. Tests — Compatibility

Test incompatible handoff:

```text
PDF → Compress Image
PNG → Compress PDF
PNG → Word to PDF
DOCX → Image Convert
```

Expected:

```text
handoff ignored/rejected safely
normal uploader displayed
```

---

# 97. Tests — Image Target Preselection

Verify:

```text
PNG → WebP
```

opens Image Convert with:

```text
WebP
```

selected.

Verify:

```text
WebP → JPG
```

opens with JPG/JPEG correctly normalized.

---

# 98. Tests — Invalid Targets

Verify:

```text
PNG → PNG
JPG → JPG
WebP → WebP
PNG → AVIF
```

cannot initialize invalid conversion state.

---

# 99. Tests — Start Again

For each representative tool:

```text
success
    ↓
Start Again
```

must:

```text
clear result
clear selected file
clear errors
restore uploader
```

---

# 100. Tests — Change Action

Example:

```text
PNG
    ↓
Compress Image
    ↓
Success
    ↓
Change Action
    ↓
Convert to WebP
    ↓
Image Convert
```

Verify:

```text
same original File object is reused
target WebP is preselected
```

---

# 101. Tests — Original vs Result

Verify:

```text
original.png
    ↓
compress
    ↓
compressed.png
```

then:

```text
Change Action
```

uses:

```text
original.png
```

not:

```text
compressed.png
```

---

# 102. Tests — Retry

Where a recoverable failure can be simulated:

```text
failure
    ↓
Try Again
```

should retain the original source file.

---

# 103. Tests — Processing Lock

Verify:

```text
double click
rapid clicks
Enter + click
```

do not produce multiple client requests while processing state is active.

---

# 104. Tests — Result Metadata

Verify safe rendering of:

```text
output filename
output size
original size
output format
```

where available.

---

# 105. Tests — Size Savings

Test:

```text
10 MB → 4 MB
```

Expected:

```text
60% smaller
```

Test:

```text
4 MB → 5 MB
```

Expected:

```text
no negative savings language
```

---

# 106. Tests — Secure Downloads

Existing capability-protected download tests must remain green.

Representative:

```text
Compress Image
Image Convert
Compress PDF
Word to PDF
```

---

# 107. Tests — Privacy

Verify:

```text
no File in localStorage
no File in sessionStorage
no File in IndexedDB
no File bytes in URL
no filename analytics
no file hash analytics
no capability analytics
no premature server upload
```

---

# 108. Tests — Hard Refresh

Where practical:

```text
handoff destination
    ↓
hard refresh
```

Expected:

```text
normal uploader
no crash
no stale private file
```

---

# 109. Tests — Navigation

Verify:

```text
Homepage → Tool
Tool → Change Action → Tool
Tool → Start Again
Direct Tool Visit
Back
Forward
```

do not crash.

---

# 110. Tests — Waitlist Regression

Because recent backend work added the waitlist, include focused regression coverage for:

```text
valid signup
normalization
unique email
repeat submission
invalid email
rate limiting
```

Do not allow workflow work to break the homepage signup.

---

# 111. Tests — Ad Rail Regression

Verify component behavior still reflects:

```text
160px desktop rails
2xl-only visibility
top-24 sticky
sticky full rail column
```

where current test tooling reasonably permits.

---

# 112. Tests — Responsive

Verify representative workflow at:

```text
375px
390px
768px
1024px
1280px
1440px
1920px
```

Check:

```text
no horizontal overflow
usable file controls
usable configuration
usable result
Download remains obvious
Change Action usable
no mobile side rails
desktop rail does not squeeze workspace
```

---

# 113. Browser Visual QA

If controllable browser tooling is unavailable:

```text
report Browser Visual QA as pending
```

Do not claim visual verification from:

```text
TypeScript
build
unit tests
```

alone.

---

# 114. Performance

Do not introduce significant homepage/tool bundle growth.

Record build impact if available.

The handoff system should remain:

```text
small
synchronous
memory-only
```

No large workflow framework.

---

# 115. Documentation

Create:

```text
tickets/UI-TICKETS/03-UI-FILE-WORKFLOW/UI-FILE-WORKFLOW-001.md
```

Create implementation record:

```text
tickets/UI-TICKETS/03-UI-FILE-WORKFLOW/UI-FILE-WORKFLOW-001-IMPLEMENTATION.md
```

Follow current repository conventions if paths differ slightly.

---

# 116. Implementation Record — Starting State

Document:

```text
starting Laravel tests
starting Laravel assertions
starting browser tests
starting router tests
TypeScript
Pint
production build
```

Also record:

```text
waitlist focused regression status
```

---

# 117. Implementation Record — Handoff Architecture

Document:

```text
handoff contract before
handoff contract after

storage mechanism
destination targeting
compatibility validation
claim behavior
consumption behavior
cleanup behavior
origin handling
target-format handling
tool→tool support

hard refresh behavior
Back behavior
Forward behavior
```

---

# 118. Implementation Record — Shared Components

Record:

```text
components added
components changed
components reused
```

Explain responsibilities.

Especially document any:

```text
FileWorkflow
FileWorkflowResult
FileActionRecommendations
```

or equivalent.

---

# 119. Implementation Record — Representative Tools

For each:

```text
Image Convert
Compress Image
Compress PDF
Word to PDF
```

report:

```text
direct visit
homepage handoff
selected state
configuration
processing
error
retry
success
download
Start Again
Change Action
tool→tool handoff
analytics
privacy
```

---

# 120. Implementation Record — Security

Explicitly report:

```text
File persisted localStorage:
File persisted sessionStorage:
File persisted IndexedDB:
File bytes in URL:
File bytes in Inertia props:
Premature server upload:

Destination validation bypass:
Backend validation changed:
Capability security changed:
Private storage changed:
Retention changed:
Cleanup changed:
Rate limits changed:
Processing timeouts changed:
```

---

# 121. Implementation Record — Recent Homepage Regression

Explicitly report:

```text
Waitlist position preserved:
Waitlist normalization preserved:
Waitlist uniqueness preserved:
Repeat submission behavior preserved:
Waitlist rate limit preserved:

Ad rail width:
Ad rail breakpoint:
Ad rail sticky offset:
Empty rail sticky:
Filled rail sticky:
```

---

# 122. Implementation Record — Final Verification

Report:

```text
Starting Laravel:
Starting assertions:
Starting browser logic:

Final Laravel:
Final assertions:
Final browser logic:

Focused workflow Laravel:
Focused workflow browser:

Waitlist regression:
Router regression:

Image Convert:
Compress Image:
Compress PDF:
Word to PDF:

Homepage → tool:
Tool → tool:
Destination targeting:
Compatibility validation:
Target preselection:
Invalid target:
Same-format target:
Handoff consumption:
Handoff cleanup:
Start Again:
Change Action:
Original source reuse:
Retry:
Processing lock:
Direct visit:
Hard refresh:
Back:
Forward:

Secure download regression:
Private storage regression:
Cleanup regression:
Rate-limit regression:
PDF regression:
Image regression:
Word regression:

Analytics privacy:
Persistent browser file storage:
Filename analytics:
File hash analytics:
Capability analytics:
Premature upload:

Waitlist:
Sticky ad rails:

375px:
390px:
768px:
1024px:
1280px:
1440px:
1920px:

TypeScript:
Pint:
Production build:
Routes:
SEO:
Sitemap:
ToolRegistry:

Browser visual QA:

New dependencies:
```

---

# 123. Acceptance Criteria

`UI-FILE-WORKFLOW-001` is complete only when:

1. The latest repository state is audited.
2. UI Foundation implementation record is read.
3. File Router implementation record is read.
4. Recent waitlist/ad changes are understood.
5. Full starting Laravel baseline is rerun.
6. Full starting browser baseline is rerun.
7. TypeScript passes before implementation.
8. Production build passes before implementation.
9. One canonical handoff system remains.
10. Handoff remains memory-only.
11. Handoff supports homepage→tool.
12. Handoff supports tool→tool.
13. Handoff has explicit destination metadata.
14. Handoff carries normalized source format.
15. Handoff can carry target format.
16. Handoff can identify origin.
17. Handoff does not contain sensitive configuration.
18. Files are not stored in localStorage.
19. Files are not stored in sessionStorage.
20. Files are not stored in IndexedDB.
21. File bytes are not stored in URLs.
22. File bytes are not stored in query strings.
23. File bytes are not stored in Inertia props.
24. Files are not prematurely uploaded.
25. Destination matching occurs before claim.
26. Compatibility validation occurs before claim.
27. Wrong destinations cannot consume handoff.
28. Incompatible tools cannot consume handoff.
29. Invalid target format is rejected safely.
30. Same-format conversion target is rejected safely.
31. Destination backend validation remains authoritative.
32. Handoff is consumed/cleaned safely.
33. Destination retains original File for current workflow lifecycle.
34. Hard refresh falls back to normal uploader.
35. Browser Back does not crash.
36. Browser Forward does not expose stale handoff.
37. Direct tool visits continue working.
38. Shared workflow primitives are introduced only where justified.
39. Shared workflow does not become a god component.
40. Tool configuration remains tool-owned.
41. FileDropZone is reused.
42. SelectedFile is reused.
43. ToolPageShell is reused.
44. ToolWorkspace/FileToolWorkspace architecture is reused.
45. AdRailLayout is reused.
46. Selected-file state is consistent.
47. Handoff destination does not show redundant large uploader.
48. Replace File works.
49. Remove File works.
50. Replacement clears stale state.
51. Removal clears stale state.
52. Processing state is standardized.
53. Operation-specific processing language is used.
54. Fake progress is not introduced.
55. Fake cancellation is not introduced.
56. Duplicate client submission is prevented.
57. Safe errors are displayed.
58. Internal exceptions are not exposed.
59. Retry retains original File where practical.
60. Success state is standardized.
61. Download is primary success action.
62. Secure capability downloads remain intact.
63. Private storage remains intact.
64. Result metadata is displayed where available.
65. Size savings are calculated correctly.
66. Larger outputs are not described as savings.
67. Start Again exists.
68. Start Again clears result.
69. Start Again clears selected File.
70. Start Again restores uploader.
71. Change Action exists.
72. Change Action uses original File.
73. Change Action does not silently use generated output.
74. Change Action uses registry-backed recommendations.
75. Recommendation UI is reusable.
76. Frontend compatibility maps are not duplicated.
77. Current action handling is deliberate.
78. Tool→tool handoff works.
79. Tool→tool handoff uses same canonical mechanism.
80. Tool→tool handoff remains memory-only.
81. Tool→tool handoff preserves original File.
82. Tool→tool target format is preserved where applicable.
83. Generic output chaining is not implemented.
84. Image Convert supports homepage handoff.
85. Image Convert supports target preselection.
86. Image Convert supports target change.
87. Image Convert handles JPG/JPEG normalization.
88. Image Convert rejects same-format target.
89. Image Convert rejects unsupported target.
90. Image Convert supports direct visit.
91. Image Convert supports retry where appropriate.
92. Image Convert supports Start Again.
93. Image Convert supports Change Action.
94. Compress Image supports homepage handoff.
95. Compress Image supports direct visit.
96. Compress Image preserves authoritative validation.
97. Compress Image preserves processor behavior.
98. Compress Image preserves secure download.
99. Compress Image supports Start Again.
100. Compress Image supports Change Action.
101. Compress PDF supports homepage handoff.
102. Compress PDF supports direct visit.
103. Compress PDF preserves authoritative validation.
104. Compress PDF preserves MuPDF behavior.
105. Compress PDF preserves meaningful-savings behavior.
106. Compress PDF preserves secure download.
107. Compress PDF supports Start Again.
108. Compress PDF supports Change Action.
109. Word to PDF supports homepage DOCX handoff.
110. DOC support is included only if already real.
111. Word to PDF supports direct visit.
112. Word to PDF preserves authoritative validation.
113. Word to PDF preserves LibreOffice isolation.
114. Word to PDF preserves secure download.
115. Word to PDF supports Start Again.
116. Word to PDF supports Change Action.
117. Existing PDF processors are not unnecessarily rewritten.
118. Existing Image processors are not unnecessarily rewritten.
119. Existing Word processing is not unnecessarily rewritten.
120. Existing OCR pipeline remains unchanged.
121. Existing rate limits remain unchanged.
122. Existing processing timeouts remain unchanged.
123. Existing cleanup remains unchanged.
124. Existing retention remains unchanged.
125. Existing private storage remains unchanged.
126. Existing capability security remains unchanged.
127. No universal processing endpoint is introduced.
128. No generic converter engine is introduced.
129. No account requirement is introduced.
130. No subscription requirement is introduced.
131. No pricing gate is introduced.
132. No batch processing is introduced.
133. No cloud file library is introduced.
134. No new state-management dependency is introduced.
135. No substantial dependency is introduced without approval.
136. Analytics remain privacy-safe.
137. Filename is excluded from analytics.
138. File contents are excluded from analytics.
139. File hashes are excluded from analytics.
140. Capability tokens are excluded from analytics.
141. Passwords are excluded from analytics.
142. Raw processor errors are excluded from analytics.
143. Handoff origin can be tracked safely.
144. Tool slug can be tracked safely.
145. Normalized formats can be tracked safely.
146. Processing state is accessible.
147. Error state is accessible.
148. Success state is accessible.
149. Download is keyboard accessible.
150. Replace is keyboard accessible.
151. Remove is keyboard accessible.
152. Start Again is keyboard accessible.
153. Change Action is keyboard accessible.
154. Recommendation actions are keyboard accessible.
155. Sticky 160px desktop ad rails remain.
156. Sticky offset remains `top-24`.
157. Side rails remain `2xl`-only.
158. Empty ad rail remains sticky.
159. Filled ad rail remains sticky.
160. Side rails do not appear on mobile.
161. Ads do not separate configuration from process action.
162. Ads do not separate result from Download.
163. Waitlist remains directly after the privacy/benefit content location currently established.
164. Waitlist email normalization remains.
165. Waitlist validation remains.
166. Waitlist uniqueness remains.
167. Repeat waitlist submissions remain idempotent.
168. Waitlist rate limit remains five attempts/minute.
169. No external waitlist email provider is introduced.
170. Waitlist migration remains valid.
171. Homepage file router remains functional.
172. Category navigation remains functional.
173. Direct tool navigation remains functional.
174. 375px workflow is verified.
175. 390px workflow is verified.
176. 768px workflow is verified.
177. 1024px workflow is verified.
178. 1280px workflow is verified.
179. 1440px workflow is verified.
180. 1920px workflow is verified.
181. No horizontal overflow is introduced.
182. Mobile workflow remains usable.
183. Desktop workflow remains usable.
184. Handoff contract tests pass.
185. Destination-target tests pass.
186. Compatibility tests pass.
187. Target-preselection tests pass.
188. Invalid-target tests pass.
189. Same-format tests pass.
190. Start Again tests pass.
191. Change Action tests pass.
192. Original-source tests pass.
193. Tool→tool tests pass.
194. Retry tests pass where applicable.
195. Processing-lock tests pass.
196. Result tests pass.
197. Size-savings tests pass.
198. Secure-download regressions pass.
199. Privacy tests pass.
200. Navigation tests pass.
201. Waitlist regressions pass.
202. Router regressions pass.
203. Full Laravel suite passes.
204. Full browser logic suite passes.
205. TypeScript passes.
206. Pint passes.
207. Production build passes.
208. Routes pass.
209. SEO remains intact.
210. Sitemap remains intact.
211. ToolRegistry verification passes.
212. Starting baseline is documented.
213. Final baseline is documented.
214. Browser visual QA status is reported truthfully.
215. Implementation record is complete.

---

# 124. Do Not Do

Do NOT:

```text
create another file router
create another handoff system
create Image-specific handoff storage
create PDF-specific handoff storage
create Word-specific handoff storage

create a generic file processor
create a universal processing endpoint
merge PDF/Image/Word processors

persist File objects
store Files in localStorage
store Files in sessionStorage
store Files in IndexedDB
store Files in cookies
pre-upload Files for navigation
put file bytes in URLs
put file bytes in Inertia props

trust handoff metadata as authoritative validation
bypass server validation
bypass capability security

change private storage architecture
change retention policy
change cleanup behavior
change rate limits
increase processing timeouts unnecessarily

implement fake progress
implement fake cancellation

implement generic output chaining
implement Continue With Result

fully migrate all PDF tools
fully migrate all Image tools
migrate complex PDF editors
migrate Crop unless required

redesign global header
redesign global footer
change canonical SiteContainer
undo the 1280px container system

break sticky ad rails
change 160px rail width without justification
move sticky positioning only to filled ad contents
show side rails below 2xl

place ads between result and Download
place ads between configuration and process action

remove waitlist
duplicate waitlist records
change waitlist rate limit without justification
add external waitlist provider
add email marketing dependency

implement authentication
implement user dashboard
implement admin dashboard
implement subscriptions
implement pricing
implement billing
implement entitlements
implement cloud file storage

add Redux
add Zustand
add MobX

add any substantial dependency without approval

start UI-TOOLS-MIGRATION-001 automatically
```

---

# 125. Expected Architecture

```text
                            Homepage
                               │
                               ▼
                    Universal File Router
                               │
                               ▼
                     FileActionResolver
                               │
                               ▼
                        Choose Action
                               │
                               ▼
                     Ephemeral Handoff
                               │
                               ▼
                 ┌────────────────────────┐
                 │   Destination Tool     │
                 │                        │
                 │   Selected File        │
                 │        ↓               │
                 │   Configuration        │
                 │        ↓               │
                 │   Process              │
                 │        ↓               │
                 │   Result               │
                 │        ↓               │
                 │   Download             │
                 └───────────┬────────────┘
                             │
                ┌────────────┴────────────┐
                │                         │
                ▼                         ▼
           Start Again               Change Action
                │                         │
                ▼                         ▼
         Clear Workflow          Original Source File
                                          │
                                          ▼
                                FileActionResolver
                                          │
                                          ▼
                                 Alternative Actions
                                          │
                                          ▼
                                   Choose Action
                                          │
                                          ▼
                                  Ephemeral Handoff
                                          │
                                          ▼
                                    Another Tool
```

---

# 126. Implementation Order

Implement in this order:

```text
1. Read UI-FOUNDATION-001 implementation record.
2. Read UI-FILE-ROUTER-001 implementation record.
3. Review recent sticky-ad and waitlist changes.
4. Run full Laravel suite.
5. Run full browser logic suite.
6. Run TypeScript.
7. Run Pint.
8. Run production build.
9. Record new starting baseline.
10. Stop if starting baseline is not green.
11. Audit existing file-router handoff.
12. Audit Image Convert handoff.
13. Audit Compress Image workflow.
14. Audit Compress PDF workflow.
15. Audit Word to PDF workflow.
16. Audit current result/download patterns.
17. Audit current analytics patterns.
18. Define/refine canonical workflow handoff contract.
19. Preserve one memory-only handoff store.
20. Add explicit destination metadata if missing.
21. Add origin metadata if useful.
22. Add compatibility validation before claim.
23. Preserve one-time handoff consumption.
24. Preserve hard-refresh fallback.
25. Add handoff contract tests.
26. Add wrong-destination tests.
27. Add incompatible-destination tests.
28. Extract/refine shared workflow primitives.
29. Standardize selected-file state.
30. Standardize Replace behavior.
31. Standardize Remove behavior.
32. Standardize processing presentation.
33. Standardize safe error presentation.
34. Standardize success/result presentation.
35. Add shared safe size-change presentation.
36. Implement Start Again.
37. Extract/reuse FileActionRecommendations.
38. Implement Change Action.
39. Ensure Change Action uses original File.
40. Exclude current action where appropriate.
41. Extend canonical handoff for tool→tool navigation.
42. Add tool→tool tests.
43. Complete Image Convert workflow.
44. Verify JPG/JPEG normalization.
45. Verify target preselection.
46. Verify target changing.
47. Verify same-format protection.
48. Verify unsupported-target protection.
49. Verify direct Image Convert visit.
50. Add Compress Image homepage handoff.
51. Complete Compress Image shared workflow.
52. Verify authoritative Image validation.
53. Verify secure Image download.
54. Verify direct Compress Image visit.
55. Add Compress PDF homepage handoff.
56. Complete Compress PDF shared workflow.
57. Verify authoritative PDF validation.
58. Verify MuPDF behavior unchanged.
59. Verify secure PDF download.
60. Verify direct Compress PDF visit.
61. Audit actual Word input support.
62. Add Word to PDF homepage handoff.
63. Complete Word to PDF shared workflow.
64. Verify authoritative Word validation.
65. Verify LibreOffice behavior unchanged.
66. Verify secure Word result download.
67. Verify direct Word to PDF visit.
68. Add/refine workflow analytics.
69. Add analytics privacy tests.
70. Add Start Again tests.
71. Add Change Action tests.
72. Add original-source reuse tests.
73. Add retry tests where practical.
74. Add processing-lock tests.
75. Add result tests.
76. Add size-change tests.
77. Add direct-route regressions.
78. Add Back/Forward coverage where practical.
79. Add hard-refresh fallback coverage where practical.
80. Run router regression tests.
81. Run waitlist regression tests.
82. Verify sticky ad rail implementation.
83. Run secure-download regressions.
84. Run private-storage regressions.
85. Run cleanup regressions.
86. Run rate-limit regressions.
87. Run Image regressions.
88. Run PDF regressions.
89. Run Word regressions.
90. Run full Laravel suite.
91. Run full browser logic suite.
92. Run TypeScript.
93. Run Pint.
94. Run production build.
95. Verify routes.
96. Verify SEO.
97. Verify sitemap.
98. Verify ToolRegistry.
99. Verify 375px.
100. Verify 390px.
101. Verify 768px.
102. Verify 1024px.
103. Verify 1280px.
104. Verify 1440px.
105. Verify 1920px.
106. Run browser visual QA if available.
107. Document handoff architecture.
108. Document shared workflow architecture.
109. Document four representative integrations.
110. Document privacy/security verification.
111. Document waitlist/ad regression verification.
112. Record final canonical baseline.
113. STOP.
```

---

# 127. Stop Condition

After all requirements and verification pass:

```text
STOP
```

Do not start:

```text
UI-TOOLS-MIGRATION-001
```

Report:

```text
starting baseline

workflow architecture
shared components
handoff contract
handoff lifecycle
destination targeting
compatibility validation
handoff consumption
handoff cleanup
homepage→tool behavior
tool→tool behavior
hard-refresh behavior
Back/Forward behavior

Image Convert integration
Compress Image integration
Compress PDF integration
Word to PDF integration

target preselection
invalid target handling
same-format handling

processing state
error state
retry behavior
success state
Download behavior
size-change behavior

Start Again
Change Action
original-vs-result behavior

persistent browser storage
premature server upload
backend validation changes
private storage changes
retention changes
cleanup changes
rate-limit changes
capability changes

workflow analytics
analytics privacy

waitlist regression
sticky ad rail regression

final Laravel tests
final Laravel assertions
final browser tests
focused workflow tests
router tests
waitlist tests

TypeScript
Pint
production build
routes
SEO
sitemap
ToolRegistry

responsive verification
browser visual QA

new dependencies
```

---

# Remaining UI Roadmap

```text
DONE
UI-FOUNDATION-001
Unified UI Foundation & Tool Shell

DONE
UI-FILE-ROUTER-001
Universal File Upload & Tool Recommendation

CURRENT
UI-FILE-WORKFLOW-001
Unified File Processing Journey

NEXT
UI-TOOLS-MIGRATION-001
Migrate Existing PDF & Image Tools

THEN
UI-NONFILE-TOOLS-001
Migrate Text, Developer & Generator Tools

UI-HOMEPAGE-001
Homepage Discovery & Conversion Refinement

UI-CATEGORIES-001
Category & Tool Discovery Refinement

UI-POLISH-001
Platform-Wide Visual & Interaction QA

────────────────────────────────────
PUBLIC UI OVERHAUL COMPLETE
────────────────────────────────────

THEN

ADMIN-FOUNDATION-001
ADMIN-ANALYTICS-001
CMS-001
AUTH-001
USER-DASHBOARD-001
PLANS-ENTITLEMENTS-001
ADMIN-USERS-001
ADMIN-SUBSCRIPTIONS-001
PRICING-001
BILLING-001
```
