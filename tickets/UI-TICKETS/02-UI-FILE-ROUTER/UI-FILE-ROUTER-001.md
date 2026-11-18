# UI-FILE-ROUTER-001 â€” Universal File Upload & Tool Recommendation

## Objective

Implement the primary file-first journey for Benchly Labs.

The homepage should allow a user to upload/select a supported file **before choosing a tool**.

Benchly then safely identifies the file and recommends the operations and output formats that are actually available for that file.

Primary journey:

```text
Visit Benchly Labs
        â†“
Drop / Choose File
        â†“
Inspect File
        â†“
Determine File Type
        â†“
Resolve Compatible Benchly Tools
        â†“
Show Recommended Actions
        â†“
User Selects Action / Output
        â†“
Continue Into Existing Tool
```

Examples:

```text
PDF uploaded
    â†“
Convert:
PDF â†’ JPG
PDF â†’ Word

Optimize:
Compress PDF
OCR PDF

Edit:
Split
Rotate
Delete Pages
Extract Pages
Add Page Numbers
Protect / Unlock where applicable
```

```text
PNG uploaded
    â†“
Convert to:
JPG
WebP

Other actions:
Compress
Resize
Crop
View Metadata
```

```text
JPG uploaded
    â†“
Convert to:
PNG
WebP

Other actions:
Compress
Resize
Crop
View Metadata
```

```text
WebP uploaded
    â†“
Convert to:
JPG
PNG

Other actions:
Compress
Resize
Crop
View Metadata
```

```text
Word document uploaded
    â†“
Recommended:
Convert to PDF
```

The homepage must no longer require the user to understand Benchly's tool taxonomy before starting.

The file itself becomes the entry point.

---

# 1. Product Principle

Current traditional tool journey:

```text
Homepage
    â†“
Browse categories
    â†“
Find tool
    â†“
Open tool
    â†“
Upload file
    â†“
Process
```

New primary journey:

```text
Homepage
    â†“
Upload file
    â†“
Benchly understands file
    â†“
Benchly suggests valid actions
    â†“
User chooses
    â†“
Process
```

Tool/category browsing remains available.

The universal uploader does NOT replace:

```text
PDF category
Image category
Text category
Developer category
Generators category
individual tool URLs
SEO landing pages
```

It provides a faster primary entry point.

---

# 2. Critical Architecture Rule

Do NOT hardcode file recommendations inside:

```text
home.tsx
```

or another homepage component.

Bad:

```tsx
if (extension === 'pdf') {
    return [
        'compress-pdf',
        'split-pdf',
        'pdf-to-word',
    ];
}
```

The frontend must not become a second independent source of truth for Benchly tool compatibility.

The existing:

```text
ToolRegistry
```

must remain the canonical source of truth for operational tools.

Extend the registry/capability model so Benchly can answer:

```text
Which operational tools accept this file?
```

and:

```text
Which output formats can this file be converted into?
```

---

# 3. Architecture

Target architecture:

```text
                        ToolRegistry
                             â”‚
                             â”‚
                â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                â”‚                         â”‚
          Tool metadata             Capability metadata
                â”‚                         â”‚
                â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                             â”‚
                             â–¼
                    FileActionResolver
                             â”‚
                             â–¼
                  Compatible Tool Actions
                             â”‚
                             â–¼
                    Homepage/Inertia
                             â”‚
                             â–¼
                  UniversalFileWorkspace
                             â”‚
                             â–¼
                       User selects
                             â”‚
                             â–¼
                    Existing Tool Route
```

---

# 4. ToolRegistry Capability Metadata

Inspect the current `ToolRegistry`, `Tool`, and related configuration before implementation.

Extend the existing architecture rather than replacing it.

Each relevant file-processing tool should expose enough structured metadata for compatibility resolution.

Conceptually:

```text
slug
category
processing mode
input formats
output formats
operation type
availability/enabled state
recommendation group
recommendation priority
```

Do not blindly use these exact property names if existing project conventions suggest better ones.

---

# 5. Input Format Metadata

Relevant file tools should declare supported inputs.

Examples:

```text
Compress PDF
inputs:
- pdf
```

```text
PDF to JPG
inputs:
- pdf
```

```text
PDF to Word
inputs:
- pdf
```

```text
Image Compress
inputs:
- jpg
- jpeg
- png
- webp
```

```text
Image Convert
inputs:
- jpg
- jpeg
- png
- webp
```

```text
Word to PDF
inputs:
- doc
- docx
```

Metadata must reflect actual implemented capabilities.

Do not advertise unsupported formats.

---

# 6. Output Format Metadata

Conversion tools should expose supported outputs where relevant.

Examples:

```text
PDF to JPG
output:
jpg
```

```text
PDF to Word
output:
docx
```

```text
Word to PDF
output:
pdf
```

```text
Image Convert
outputs:
jpg
png
webp
```

Do not add output metadata to operations where "output format selection" is not meaningful.

Example:

```text
Compress PDF
```

is:

```text
operation = optimize
```

not conceptually:

```text
PDF â†’ PDF converter
```

---

# 7. Operation Type

Provide structured operation semantics.

Recommended conceptual operation types:

```text
convert
compress
resize
crop
inspect
edit
organize
security
ocr
```

Use a constrained enum/value object or equivalent existing project pattern.

Do not use arbitrary free-text strings scattered throughout components.

---

# 8. Recommendation Groups

Actions should be grouped for user comprehension.

Recommended UI groups:

```text
Convert
Optimize
Edit
Security
Other
```

The internal operation type can be more precise.

Example mapping:

```text
convert
    â†’ Convert

compress
ocr
    â†’ Optimize

resize
crop
inspect
    â†’ Other

split
rotate
delete-pages
extract-pages
page-numbers
    â†’ Edit

protect
unlock
    â†’ Security
```

Use actual operational tools.

Do not expose empty groups.

---

# 9. Recommendation Priority

The resolver needs deterministic ordering.

Do not rely on:

```text
database order
PHP array accidents
alphabetical order
React rendering order
```

Provide explicit recommendation priority where needed.

For example, PDF might prioritize:

```text
Convert
1. PDF to JPG
2. PDF to Word

Optimize
1. Compress PDF
2. OCR PDF

Edit
...
```

Image:

```text
Convert
1. appropriate output formats

Other
1. Compress
2. Resize
3. Crop
4. Metadata
```

Keep recommendation order centralized.

---

# 10. Do Not Recommend Same-Format Conversion

If source is:

```text
PNG
```

Image Convert must NOT offer:

```text
PNG â†’ PNG
```

Offer only:

```text
PNG â†’ JPG
PNG â†’ WebP
```

Likewise:

```text
JPG â†’ PNG
JPG â†’ WebP

WebP â†’ JPG
WebP â†’ PNG
```

Normalize:

```text
jpg
jpeg
```

appropriately.

Do not accidentally offer:

```text
JPEG â†’ JPG
```

as a meaningful conversion.

---

# 11. FileActionResolver

Introduce a backend service/value layer responsible for converting:

```text
detected file type
+
ToolRegistry
```

into:

```text
compatible actions
```

Suggested:

```text
app/Support/Tools/FileActionResolver.php
```

or the appropriate existing namespace.

Responsibilities:

```text
normalize file format
query operational tools
filter incompatible tools
filter disabled tools
resolve valid output formats
remove same-format outputs
group actions
order actions
return safe frontend metadata
```

It must NOT:

```text
process files
store files
upload files
execute tools
```

---

# 12. Resolver Result

Return structured data rather than presentation HTML.

Conceptually:

```json
{
    "sourceFormat": "png",
    "sourceCategory": "image",
    "groups": [
        {
            "key": "convert",
            "label": "Convert to",
            "actions": []
        },
        {
            "key": "other",
            "label": "Other actions",
            "actions": []
        }
    ]
}
```

Exact contract should match current TypeScript/PHP conventions.

---

# 13. Action Metadata

Each recommended action should contain only safe UI information.

Conceptually:

```text
tool slug
tool name
tool route
operation
output format if applicable
short label
icon identifier if registry supports safe icon mapping
processing mode where necessary
```

Do NOT expose:

```text
filesystem paths
binary paths
server commands
private configuration
storage paths
internal implementation details
```

---

# 14. Homepage File Inspection

The homepage should inspect enough information to identify the file safely.

The first stage should preferably happen locally in the browser where practical.

At minimum consider:

```text
filename
extension
browser MIME
size
```

However:

```text
extension alone is not authoritative
browser MIME alone is not authoritative
```

The inspection model must account for this.

---

# 15. Security Boundary

The homepage recommendation stage is UX guidance.

It is NOT a security validation boundary.

Even if the homepage identifies:

```text
photo.png
```

the eventual Image tool MUST still perform its existing authoritative validation.

Likewise:

```text
document.pdf
```

must still pass the existing PDF validation/inspection pipeline.

Never trust homepage detection as authorization to process a file.

---

# 16. Browser File Sniffing

Evaluate whether the existing frontend already has safe file-signature utilities.

If so:

```text
reuse them
```

If not, implement only the minimum bounded signature detection needed for currently supported universal-upload formats.

Do not introduce a large file-type dependency without approval.

Potential signatures:

```text
PDF
JPEG
PNG
WebP
```

DOCX can be more complex because it is ZIP-based.

Do not implement a fragile partial Office parser merely for homepage convenience.

For Word documents, extension + browser MIME may be used for routing guidance if necessary, while the actual Wordâ†’PDF tool remains authoritative.

Document this distinction.

---

# 17. Supported Universal Inputs â€” Initial Scope

The universal homepage uploader should initially support only formats for which Benchly already has meaningful file tools.

At minimum:

```text
PDF

JPEG
JPG
PNG
WebP

DOC
DOCX
```

Only include:

```text
DOC
```

if the existing Wordâ†’PDF implementation genuinely supports `.doc`.

Verify this.

Do not advertise unsupported formats.

---

# 18. Future Formats

Architecture should allow future addition of:

```text
GIF
AVIF
HEIC
Excel
PowerPoint
TXT
CSV
audio
video
archives
```

without rewriting the homepage.

But:

```text
DO NOT IMPLEMENT THEM
```

unless Benchly already has operational tools for them.

---

# 19. UniversalFileWorkspace

Create a dedicated homepage component.

Suggested:

```text
resources/js/components/tools/universal-file-workspace.tsx
```

Responsibilities:

```text
drop zone
file selection
client inspection
selected file state
recommendation presentation
action selection
handoff initiation
errors
reset
```

Do not place all logic inside:

```text
home.tsx
```

---

# 20. Homepage Primary Layout

The homepage primary area should now become:

```text
                        Benchly Labs

                    Convert Any File
          Fast, simple tools for everyday files.

                       [ TOP AD ]

 [ LEFT AD ]    â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”    [ RIGHT AD ]
                â”‚                        â”‚
                â”‚   Drop a file here     â”‚
                â”‚                        â”‚
                â”‚    [ Choose File ]     â”‚
                â”‚                        â”‚
                â”‚ PDF, JPG, PNG, WebP,  â”‚
                â”‚ Word                   â”‚
                â”‚                        â”‚
                â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Copy can be refined to match Benchly's brand.

Avoid claiming:

```text
Convert Any File
```

if Benchly only supports a limited set.

A more accurate title may be:

```text
Convert your files
```

or:

```text
What do you want to do with your file?
```

Choose truthful final copy.

---

# 21. Homepage Above-the-Fold Priority

The uploader must be the primary homepage action.

Do not put before it:

```text
large marketing sections
category grids
feature cards
blog articles
long SEO copy
testimonials
pricing
```

Preferred hierarchy:

```text
Header

Title
Short description

Top Ad

Universal File Workspace
with desktop side ads

Popular/Category discovery

Supporting content

Footer
```

---

# 22. Advertisement Integration

Reuse the UI foundation from:

```text
UI-FOUNDATION-001
```

Use:

```text
tool-top
tool-left
tool-right
```

or the established equivalent.

Homepage uploader should receive:

```text
top advertisement
desktop left rail
desktop right rail
```

where appropriate.

---

# 23. Desktop Ad Layout

Target:

```text
                    Title
                  Description

                    TOP AD

LEFT AD       UNIVERSAL WORKSPACE       RIGHT AD
```

Side ads:

```text
2xl-only
```

if that remains the verified foundation behavior.

Do not change the breakpoint casually.

---

# 24. Mobile Advertising

Mobile:

```text
Title
Description

Top Ad

Universal Workspace

Recommendations

Optional downstream ad

Tool discovery
```

No side rails.

---

# 25. Idle State

Before a file is selected:

```text
Drop a file here

or

[ Choose File ]

PDF, JPG, PNG, WebP and Word
```

Use actual supported formats.

---

# 26. Drag and Drop

Support:

```text
drag enter
drag over
drag leave
drop
```

Use the shared foundation drop-zone primitive where appropriate.

Must not:

```text
navigate browser to dropped file
process multiple files accidentally
```

Initial universal router scope:

```text
one file
```

unless a strong existing architectural reason supports multiple files.

---

# 27. Multiple File Drop

If the user drops multiple files:

Do NOT silently select one.

Show a controlled message such as:

```text
Choose one file to get started.
```

Multi-file workflows remain tool-specific.

Example:

```text
Merge PDF
```

still handles multiple files through its own interface.

---

# 28. File Size

Do not unnecessarily reject files at homepage routing stage based on one global processing limit if individual tools have different limits.

However:

```text
obviously unreasonable files
```

should not cause browser memory issues during inspection.

Read only bounded header bytes for signature inspection.

Do not load entire large files into memory merely to determine type.

---

# 29. Selected File State

After selection:

```text
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚ report.pdf                         â”‚
â”‚ PDF â€¢ 4.2 MB                       â”‚
â”‚                                    â”‚
â”‚ [ Remove ]                         â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

Use the shared `SelectedFile` component from the foundation where appropriate.

---

# 30. Recommendation State â€” PDF

Example:

```text
report.pdf
PDF â€¢ 4.2 MB

What would you like to do?

Convert
[ PDF to JPG ]
[ PDF to Word ]

Optimize
[ Compress PDF ]
[ OCR PDF ]

Edit
[ Split PDF ]
[ Rotate PDF ]
[ Delete Pages ]
[ Extract Pages ]
[ Add Page Numbers ]

Security
[ Protect PDF ]
[ Unlock PDF ]
```

Only show tools currently:

```text
implemented
enabled
compatible
```

---

# 31. PDF Merge

Do NOT automatically recommend:

```text
Merge PDF
```

as a normal single-file action unless the UI clearly communicates:

```text
Add more PDFs
```

The universal uploader begins with one file.

Merge requires multiple inputs.

Preferred initial behavior:

```text
exclude Merge from universal single-file recommendations
```

unless a deliberate handoff exists that carries the first file into Merge and then asks for more.

Do not implement that complexity in this ticket unless trivial with the handoff architecture.

---

# 32. PDF Unlock

Only show Unlock if it makes sense within existing detection capabilities.

If homepage inspection cannot safely determine encryption:

Option A:

```text
show Unlock under Security for all PDFs
```

if the tool itself handles unencrypted input gracefully.

Option B:

```text
do not surface conditionally until authoritative inspection
```

Choose based on actual current tool behavior.

Do not pretend the browser knows encryption status when it does not.

Document the decision.

---

# 33. Recommendation State â€” PNG

Example:

```text
image.png
PNG â€¢ 3.8 MB

Convert to
[ JPG ]
[ WebP ]

Other actions
[ Compress ]
[ Resize ]
[ Crop ]
[ View Metadata ]
```

Only show:

```text
View Metadata
```

if `IMAGE-METADATA-001` is actually operational.

Based on the current roadmap, it may not yet be implemented.

Therefore:

```text
DO NOT expose unfinished Image Metadata Viewer.
```

---

# 34. Recommendation State â€” JPG

```text
photo.jpg
JPEG â€¢ 2.4 MB

Convert to
[ PNG ]
[ WebP ]

Other actions
[ Compress ]
[ Resize ]
[ Crop ]
```

---

# 35. Recommendation State â€” WebP

```text
photo.webp
WebP â€¢ 1.8 MB

Convert to
[ JPG ]
[ PNG ]

Other actions
[ Compress ]
[ Resize ]
[ Crop ]
```

---

# 36. Conversion Output Buttons

For conversion tools where one tool supports several outputs:

Do not display:

```text
Image Convert
```

as the primary recommendation if a clearer action can be shown.

Prefer:

```text
Convert to JPG
Convert to PNG
Convert to WebP
```

or compact:

```text
Convert to

[JPG] [PNG] [WebP]
```

Each choice should resolve to:

```text
same image-convert tool
+
selected target format
```

---

# 37. Recommendation State â€” Word

If DOCX is uploaded:

```text
proposal.docx
Word Document â€¢ 1.2 MB

Recommended

[ Convert to PDF ]
```

If DOC is genuinely supported:

```text
proposal.doc

[ Convert to PDF ]
```

No fake alternatives.

---

# 38. Unsupported File

For unsupported files:

```text
We don't have a tool for this file type yet.
```

Provide useful recovery:

```text
Choose another file
Browse all tools
```

Optionally show categories.

Do not attempt random tool matching.

---

# 39. Unknown File

If file type cannot be confidently resolved:

```text
We couldn't identify this file type.
```

Allow:

```text
Choose another file
Browse tools
```

Do not route based on filename alone when contradictory strong signature evidence exists.

---

# 40. Spoofed Files

Example:

```text
malware.exe renamed to photo.jpg
```

If signature inspection shows it is not a supported image:

```text
do not recommend Image tools
```

Show controlled unsupported/invalid state.

Again, final tools remain authoritative.

---

# 41. Contradictory Signals

If:

```text
extension = .png
MIME = image/png
signature = PDF
```

prefer strong signature evidence for supported signature-detectable types.

Do not present image actions.

Document precedence rules.

---

# 42. File Type Resolution Policy

Document explicit precedence.

Recommended:

```text
1. trusted recognized signature
2. compatible browser MIME
3. extension as routing hint
```

For formats without practical bounded signature support in this ticket:

```text
MIME + extension
```

may be sufficient for recommendation only.

Again:

```text
tool validation remains authoritative
```

---

# 43. File Type Normalization

Normalize aliases.

Examples:

```text
jpeg â†’ jpg
image/jpeg â†’ jpg

image/png â†’ png
image/webp â†’ webp

application/pdf â†’ pdf

application/vnd.openxmlformats-officedocument.wordprocessingml.document
â†’ docx
```

Keep normalization centralized.

---

# 44. File Handoff â€” Important

Selecting a recommended action must NOT create this journey:

```text
Homepage
    â†“
Upload file
    â†“
Choose Compress
    â†“
Navigate to Compress
    â†“
Upload same file again
```

That is unacceptable.

The selected file should continue into the chosen tool.

---

# 45. Handoff Scope

This ticket must implement the **handoff foundation**.

`UI-FILE-WORKFLOW-001` will expand the full processing journey.

At minimum:

```text
select file
resolve action
choose action
navigate/transition to tool
tool receives selected file
```

without user re-selection where technically possible.

---

# 46. Browser File Handoff

For same-page/session client-side navigation, prefer passing the existing browser:

```text
File
```

object without uploading it to the server merely for navigation.

Do not serialize file bytes into:

```text
URL
query string
localStorage
sessionStorage
Inertia props
```

Do not put raw file content into global persisted state.

---

# 47. File Handoff Store

Evaluate the safest minimal ephemeral client mechanism.

Potential architecture:

```text
UniversalFileSession
```

or:

```text
FileHandoffContext
```

holding:

```text
File object
resolved type
selected action
selected output
```

in memory only.

Requirements:

```text
ephemeral
not persisted
not localStorage
not sessionStorage
not IndexedDB
not sent to analytics
cleared appropriately
```

Do not introduce a global state dependency merely for this.

React context/module-level ephemeral state may be sufficient.

Evaluate Inertia navigation behavior carefully.

---

# 48. Hard Refresh Behavior

Browser `File` objects cannot be safely reconstructed after a hard refresh without persistence.

Therefore:

```text
homepage â†’ tool
```

can preserve file during normal client navigation.

But if the user hard-refreshes the destination page:

```text
the file may be lost
```

The tool should gracefully return to:

```text
Choose File
```

Do not persist private files just to survive refresh.

This is acceptable.

Document it.

---

# 49. Server Tool Handoff

Do NOT upload the file to Benchly server simply because the selected eventual tool is server processed during the recommendation stage.

Preferred initial journey:

```text
file remains browser-local
    â†“
user chooses action
    â†“
existing File object handed to destination tool
    â†“
destination tool performs its normal secure upload/process flow
```

This avoids:

```text
temporary orphan uploads
duplicate uploads
premature server storage
```

---

# 50. Browser Tool Handoff

For future file-based browser tools:

```text
same File object
```

can be handed directly to the destination tool.

No server interaction should be introduced merely because the universal router exists.

---

# 51. Handoff Target Format

When selecting:

```text
PNG â†’ WebP
```

handoff must include:

```text
file
targetFormat = webp
```

The Image Convert page should initialize the relevant output selector to:

```text
WebP
```

without the user selecting it again.

Likewise:

```text
WebP â†’ JPG
```

should preselect:

```text
JPG
```

---

# 52. Handoff Tool Configuration

Only pass configuration explicitly selected on the homepage.

Do not pre-populate arbitrary processing options.

Example:

```text
target format
```

is appropriate.

Example:

```text
JPEG quality = 73
```

is not appropriate unless user chose it.

Destination tool defaults remain authoritative.

---

# 53. Existing Direct Tool URLs

Direct navigation must continue working:

```text
/image/convert
/pdf/compress
/pdf/to-word
...
```

with the existing normal upload state.

Universal handoff is additive.

---

# 54. Back Navigation

If user:

```text
Homepage
â†’ selects file
â†’ chooses action
â†’ destination tool
â†’ browser Back
```

avoid surprising persistence where practical.

The original in-memory homepage state may remain during normal SPA navigation if safe.

But:

```text
do not guarantee persistence
```

and do not introduce permanent storage.

---

# 55. Remove File

When user removes the selected file:

Clear:

```text
File object
detected format
recommendations
selected action
selected output
errors
```

Return to idle state.

---

# 56. Replace File

Allow the user to choose another file.

Replacement must fully rerun:

```text
inspection
normalization
recommendation resolution
```

Do not retain recommendations from previous file.

---

# 57. Recommendation Source of Truth

The UI should render recommendations from structured registry/resolver metadata.

Do not independently recreate compatibility maps in TypeScript.

If frontend file detection produces:

```text
png
```

it should ask/use the server-provided compatibility metadata/resolver result rather than maintain:

```text
PNG_ACTIONS = [...]
```

in React.

---

# 58. Inertia Strategy

Evaluate the cleanest integration with current Inertia architecture.

Possible approaches:

```text
A. Homepage receives normalized universal-router capability manifest through Inertia props.

B. Homepage requests a lightweight resolver endpoint after local detection.
```

Prefer the solution that:

```text
keeps ToolRegistry authoritative
avoids unnecessary network requests
does not expose sensitive metadata
is easy to cache
stays testable
```

Because tool compatibility changes infrequently, a safe manifest provided with the homepage may be preferable.

Document the chosen strategy.

---

# 59. If Using Capability Manifest

The manifest should include only safe public information.

Example:

```text
source formats
tool slug
route
operation
target formats
label
group
priority
processing mode if needed
```

No internal configuration.

---

# 60. If Using Resolver Endpoint

If a server resolver endpoint is introduced:

It must:

```text
accept normalized format metadata only
not require file upload
not receive file contents
return public capability metadata only
be rate limited appropriately if necessary
```

Do not upload the file just to ask:

```text
"What tools support PNG?"
```

---

# 61. Privacy

The recommendation stage must not transmit:

```text
file contents
document text
image pixels
EXIF
PDF contents
Word contents
file hashes
```

unless technically necessary and explicitly part of a later processing operation.

The universal router should normally need only:

```text
local inspection result
```

plus public capability metadata.

---

# 62. Filename Privacy

Avoid sending filenames to analytics.

The filename should remain UI-local unless destination processing naturally requires it as part of upload.

---

# 63. Analytics

Add privacy-safe analytics for the universal router using existing analytics architecture.

Potential events:

```text
universal_router_viewed
universal_file_selected
universal_file_detected
universal_file_unsupported
universal_action_selected
universal_file_removed
universal_file_replaced
universal_handoff_started
universal_handoff_completed
universal_handoff_failed
```

Use existing naming conventions if different.

---

# 64. Safe Analytics Properties

Allowed structural properties may include:

```text
normalized file type
file category
selected operation
selected output format
selected tool slug
processing mode
success
error category
duration bucket
size bucket
```

Prefer bucketed size rather than exact file size.

---

# 65. Analytics Must Never Include

Do NOT send:

```text
filename
file contents
file hash
document title
document text
image metadata
EXIF
GPS
raw MIME if it could expose unusual sensitive information beyond normalized supported type
full error exception
filesystem path
download capability
```

---

# 66. Homepage Tool Discovery

Keep existing category/tool discovery below the universal workspace.

The homepage still needs routes into:

```text
PDF
Image
Text
Developer
Generators
```

because many Benchly tools do not begin with file upload.

---

# 67. Non-File Tools

Do not attempt to route:

```text
JSON Formatter
JSON Validator
Base64
Unix Timestamp
Word Counter
Case Converter
Text Diff
UUID Generator
Password Generator
QR Code
```

from uploaded files unless those tools genuinely support file input.

Universal file routing is for:

```text
file-oriented tools
```

not the entire platform.

---

# 68. SEO

Preserve homepage SEO.

Update copy only where necessary to represent the new primary journey accurately.

Do not make claims such as:

```text
convert every file
supports every format
unlimited
100% offline
```

unless actually true.

---

# 69. Homepage Supporting Copy

The page may explain:

```text
Upload a supported file and Benchly will show the tools available for it.
```

This accurately describes the system.

---

# 70. Accessibility

Universal uploader must support:

```text
keyboard file selection
visible focus
screen-reader label
drag/drop as enhancement, not requirement
accessible selected-file status
accessible detection status
accessible errors
accessible recommendation groups
accessible action buttons
```

---

# 71. Detection Status

If inspection is asynchronous:

```text
Checking fileâ€¦
```

should be exposed appropriately.

Do not show fake percentage progress.

---

# 72. Recommendation Heading

Use semantic structure.

Example:

```text
h1 â€” homepage title

h2 â€” What would you like to do?

h3 â€” Convert
h3 â€” Optimize
h3 â€” Edit
```

Adapt based on actual page hierarchy.

---

# 73. Format Buttons

Output-format controls must be actual:

```text
buttons
```

or accessible links where navigation is immediate.

Do not make inaccessible clickable `<div>` elements.

---

# 74. Visual Priority

For common conversion actions, output formats should be highly scannable.

Example:

```text
Convert to

[ JPG ] [ PNG ]
```

rather than:

```text
Image Convert â€” Convert your image to another image format
```

The user already supplied the source file.

---

# 75. Tool Naming

For non-conversion actions, concise labels are preferred:

```text
Compress
Resize
Crop
Split
Rotate
OCR
Protect
Unlock
```

Tool descriptions can appear as supporting text/tooltips where helpful.

---

# 76. Icons

Reuse:

```text
Lucide React
```

if icons improve recognition.

Do not add file-format logo packages.

Simple text format badges are acceptable:

```text
PDF
JPG
PNG
WEBP
DOCX
```

---

# 77. File Format Presentation

Normalize user-facing labels:

```text
jpg â†’ JPG
jpeg â†’ JPG/JPEG as chosen convention
png â†’ PNG
webp â†’ WebP
pdf â†’ PDF
doc â†’ Word
docx â†’ Word
```

Keep technical normalized values separate from presentation labels.

---

# 78. Responsive Recommendation Grid

Mobile:

```text
single-column or compact 2-column actions
```

Desktop:

```text
compact multi-column where useful
```

Do not create huge cards for every action.

The goal is fast selection.

---

# 79. Recommendation Density

A PDF may have many actions.

Avoid creating a page containing:

```text
12 giant cards
```

Use compact grouped action controls.

Example:

```text
Convert
[ JPG ] [ Word ]

Optimize
[ Compress ] [ OCR ]

Edit
[ Split ] [ Rotate ] [ Delete Pages ] [ Extract Pages ] [ Page Numbers ]

Security
[ Protect ] [ Unlock ]
```

---

# 80. Existing Ad Foundation

Do not rebuild the advertising system.

Use:

```text
AdSlot
AdRailLayout
```

from `UI-FOUNDATION-001`.

---

# 81. Existing SiteContainer

Use the canonical:

```text
1280px SiteContainer
```

from `UI-FOUNDATION-001`.

Do not introduce another homepage width.

---

# 82. Existing Responsive Gutters

Use the canonical responsive gutters established by `UI-FOUNDATION-001`.

Do not create homepage-specific horizontal padding.

---

# 83. Existing Header/Footer

Reuse the public header/footer.

Do not redesign them again in this ticket unless a bug directly blocks the universal router.

---

# 84. Existing Workspace Primitive

Reuse:

```text
ToolWorkspace
FileToolWorkspace
FileDropZone
SelectedFile
```

where appropriate.

Extend them only when the universal router exposes a legitimate reusable requirement.

---

# 85. Existing Processing

Do not modify:

```text
QpdfProcessor
ImageProcessor
OCR pipeline
PDFâ†’Word pipeline
Wordâ†’PDF pipeline
capability downloads
private storage
cleanup
```

for routing purposes.

---

# 86. ToolRegistry Audit

Before coding, inventory all currently operational file tools.

Document for each:

```text
tool slug
category
route
input formats
output formats
operation
single/multi-file
processing mode
enabled state
should appear in universal router?
recommendation group
priority
```

This inventory becomes the basis of the capability metadata.

---

# 87. Only Operational Tools

Do not surface planned but unfinished tools.

Specifically verify status of:

```text
Image Metadata Viewer
Random String Generator
JWT Decoder
Find & Replace
Lorem Ipsum
```

Most are irrelevant to file routing anyway, but the registry must not accidentally expose unfinished tools.

---

# 88. PDF Inventory

Audit current PDF tools and decide universal-router eligibility.

Likely candidates:

```text
Split PDF
Rotate PDF
Delete Pages
Extract Pages
Protect PDF
Unlock PDF
PDF to JPG
Compress PDF
OCR PDF
PDF to Word
Add Page Numbers
```

Potential special cases:

```text
Merge PDF
JPG to PDF
Word to PDF
```

These have different source requirements.

---

# 89. JPG to PDF

For:

```text
JPG upload
```

consider recommending:

```text
Convert to PDF
```

if the existing JPGâ†’PDF tool accepts a single image.

This would produce:

```text
JPG â†’ PNG
JPG â†’ WebP
JPG â†’ PDF
```

Likewise evaluate whether PNG/WebP are accepted by the current JPGâ†’PDF implementation despite its historical name.

Do not infer.

Read the implementation.

If it accepts:

```text
JPEG/PNG/WebP
```

then registry metadata should represent actual capability rather than historical tool naming.

If it only accepts JPEG:

```text
do not advertise PNG/WebP â†’ PDF.
```

---

# 90. Word to PDF

Audit exact accepted formats.

Determine:

```text
DOC?
DOCX?
```

Do not assume both.

---

# 91. PDF to JPG

If the tool outputs:

```text
multiple JPGs
```

for multi-page PDFs, recommendation can still be:

```text
Convert to JPG
```

The destination tool remains responsible for explaining output behavior.

---

# 92. Handoff Compatibility Contract

Destination tools receiving a handoff must validate:

```text
file exists
expected source format
selected target is supported
```

If handoff metadata is invalid:

```text
ignore unsafe metadata
fall back to normal tool state
```

Do not trust client handoff state as authorization.

---

# 93. Handoff Expiration

Because handoff is memory-only:

```text
clear it after successful consumption
```

or after appropriate navigation lifecycle.

Do not leave stale files available to unrelated tools.

---

# 94. Tool Isolation

A file intended for:

```text
image-convert
```

must not accidentally appear when navigating to:

```text
pdf-compress
```

Handoff must be targeted to:

```text
specific destination tool
```

and optionally:

```text
specific target format
```

---

# 95. Handoff Failure

If destination cannot consume the handoff:

```text
show normal upload UI
```

Optionally show a safe message:

```text
Please choose your file again.
```

Do not crash.

---

# 96. No File Persistence

This ticket must NOT introduce:

```text
localStorage file persistence
sessionStorage file persistence
IndexedDB file persistence
server pre-upload storage
cloud upload storage
user file library
```

---

# 97. No Account Requirement

Universal routing must work anonymously.

Do not require:

```text
login
registration
subscription
```

That comes later.

---

# 98. No Pricing Gate

Do not introduce premium gating in this ticket.

All current tool availability behavior remains unchanged.

Future entitlement metadata can later extend the registry.

---

# 99. No Universal Processing Endpoint

Do NOT create:

```text
POST /process-file
```

that decides what to do with arbitrary files.

Each existing tool remains responsible for its own processing endpoint/workflow.

The router selects tools.

It does not become a processing god service.

---

# 100. No Generic Converter Engine

Do not merge:

```text
PDF processor
Image processor
Word processor
OCR
```

into one generic conversion engine.

Universal routing is orchestration/discovery only.

---

# 101. Tests â€” ToolRegistry

Add focused tests for file capability metadata.

Verify:

```text
supported inputs
supported outputs
operation
recommendation group
priority
enabled state
```

for operational file tools.

---

# 102. Tests â€” Resolver

Test:

```text
PDF recommendations
JPG recommendations
PNG recommendations
WebP recommendations
DOCX recommendations
DOC recommendations if supported
unsupported format
disabled tool exclusion
same-format output exclusion
priority ordering
group ordering
empty group removal
alias normalization
```

---

# 103. Tests â€” JPG/JPEG

Verify:

```text
jpg
jpeg
image/jpeg
```

resolve consistently.

Do not produce duplicate recommendations.

---

# 104. Tests â€” Same Format

Explicitly verify:

```text
PNG does not recommend PNG output
JPG does not recommend JPG output
WebP does not recommend WebP output
```

---

# 105. Tests â€” Disabled Tools

If a compatible tool is:

```text
enabled = false
```

it must not appear.

---

# 106. Tests â€” Unfinished Tools

Verify unfinished registry entries are not surfaced as operational recommendations.

---

# 107. Browser Tests â€” Detection

Test bounded local detection for:

```text
PDF
JPEG
PNG
WebP
DOCX routing hints
DOC routing hints if supported
unknown
spoofed extension
contradictory extension/signature
```

---

# 108. Browser Tests â€” Large Files

Verify file inspection reads only required bounded data.

Do not allocate the entire file merely for signature inspection.

---

# 109. Browser Tests â€” Interaction

Test:

```text
Choose File
drag/drop
multiple-file rejection
selected-file display
remove
replace
recommendations render
action selection
target format selection
unsupported state
unknown state
```

---

# 110. Browser Tests â€” Handoff

Test:

```text
homepage file selected
action selected
destination targeted
File object available to destination
target format preserved
handoff consumed
handoff cleared
wrong destination rejected
stale handoff rejected/ignored
missing handoff gracefully falls back
```

---

# 111. Browser Tests â€” Refresh Limitation

Where practical verify/document:

```text
memory-only handoff is lost on hard refresh
destination returns to normal upload state
```

This is expected behavior.

---

# 112. Browser Tests â€” Privacy

Verify:

```text
no file bytes sent during recommendation
no filename analytics
no file hash analytics
no localStorage
no sessionStorage
no IndexedDB
```

---

# 113. Analytics Tests

Verify event payloads contain only safe structural metadata.

Ensure:

```text
filename absent
file contents absent
hash absent
private metadata absent
```

---

# 114. Accessibility Tests

Where current tooling permits verify:

```text
file input label
keyboard selection
recommendation buttons
focus states
status/error semantics
group headings
```

---

# 115. Route Regression

Existing routes must continue working.

At minimum verify representative:

```text
/
/pdf
/image

/pdf/compress
/pdf/to-jpg
/pdf/to-word
/image/compress
/image/resize
/image/convert
/image/crop
```

Use actual route names/paths.

---

# 116. Direct Tool Regression

Verify users can still:

```text
open tool URL directly
select file there
process normally
download normally
```

Universal routing must not become mandatory.

---

# 117. Processing Regression

Run focused existing tests for:

```text
PDF
Image
Word
OCR
downloads
capabilities
storage
cleanup
```

where touched by handoff integration.

---

# 118. Performance

Universal file inspection should feel immediate for supported files.

Benchmark:

```text
small file
typical file
near-limit file
```

The detection stage should only read bounded bytes.

Report timing.

Do not benchmark full processing here.

---

# 119. Homepage Performance

Avoid adding large dependencies or processing libraries to the homepage bundle.

Universal routing should be lightweight.

---

# 120. Dependency Policy

Preferred:

```text
NO NEW DEPENDENCY
```

If a file detection dependency appears necessary:

```text
STOP
```

Report:

```text
package
version
purpose
bundle size
formats supported
maintenance status
security implications
why native bounded detection is insufficient
```

Wait for approval.

---

# 121. Documentation

Create:

```text
tickets/UI-TICKETS/02-UI-FILE-ROUTER/UI-FILE-ROUTER-001.md
```

Implementation record:

```text
tickets/UI-TICKETS/02-UI-FILE-ROUTER/UI-FILE-ROUTER-001-IMPLEMENTATION.md
```

Adapt only if repository ticket conventions require it.

---

# 122. Implementation Record â€” Tool Inventory

Record a table:

```text
Tool
Route
Inputs
Outputs
Operation
Single/Multi
Processing
Universal Eligible
Group
Priority
```

Include every operational file-oriented tool considered.

This becomes important future architecture documentation.

---

# 123. Implementation Record â€” Detection

Record:

```text
supported detected formats
signature detection strategy
bytes inspected
MIME handling
extension handling
signal precedence
Office routing strategy
spoof handling
unknown-file handling
```

---

# 124. Implementation Record â€” Handoff

Record:

```text
handoff mechanism
memory lifecycle
targeting strategy
target format strategy
consumption behavior
cleanup behavior
Back behavior
hard refresh behavior
privacy implications
```

---

# 125. Implementation Record â€” Recommendation

For each initial input type record the exact actions produced:

```text
PDF:
...

JPG:
...

PNG:
...

WebP:
...

DOC:
...

DOCX:
...
```

This makes future regressions easy to identify.

---

# 126. Implementation Record â€” Verification

Report:

```text
Starting Laravel tests:
Starting Laravel assertions:
Starting browser logic:

Final Laravel tests:
Final Laravel assertions:
Final browser logic:

Focused ToolRegistry:
Focused FileActionResolver:
Focused homepage:
Focused handoff:
Focused processing regression:

PDF recommendations:
JPG recommendations:
PNG recommendations:
WebP recommendations:
DOC recommendations:
DOCX recommendations:

Same-format exclusion:
Disabled-tool exclusion:
Unfinished-tool exclusion:
Spoofed-file handling:
Unknown-file handling:

File bytes sent during recommendation:
Filename analytics:
Persistent browser storage:
Premature server upload:

Normal navigation handoff:
Target-format handoff:
Hard-refresh fallback:

Small-file inspection:
Typical-file inspection:
Near-limit inspection:

TypeScript:
Pint:
Production build:
Routes:
SEO:
Sitemap:
ToolRegistry:

375px:
390px:
768px:
1024px:
1280px:
1440px:
1920px:

Browser visual QA:
```

---

# 127. Starting Baseline

Canonical baseline from `UI-FOUNDATION-001`:

```text
Laravel:
391 tests
2,396 assertions

Focused regressions:
50 tests
397 assertions

Browser logic:
142 / 142 passed

TypeScript:
passed

Production build:
passed

Pint:
passed
```

Read:

```text
tickets/UI-TICKETS/01-UI-FOUNDATION/UI-FOUNDATION-001-IMPLEMENTATION.md
```

before implementation.

Confirm the actual current repository baseline.

If it has advanced:

```text
use the latest green repository baseline
```

and document the difference.

---

# 128. Acceptance Criteria

`UI-FILE-ROUTER-001` is complete only when:

1. Homepage has a primary universal file uploader.
2. Universal uploader appears before tool/category discovery.
3. Top advertisement appears in the established position.
4. Desktop ad rails use the existing foundation.
5. Side rails remain responsive.
6. Mobile does not force side rails.
7. Canonical SiteContainer remains 1280px.
8. Existing responsive gutters are reused.
9. Existing header is reused.
10. Existing footer is reused.
11. Existing ToolWorkspace primitives are reused where appropriate.
12. File selection works.
13. Drag/drop works.
14. Multiple-file selection is handled deliberately.
15. Browser does not navigate to dropped file.
16. Selected file is displayed.
17. File can be removed.
18. File can be replaced.
19. Replacement reruns inspection.
20. Previous recommendations are cleared on replacement.
21. PDF is recognized.
22. JPEG is recognized.
23. PNG is recognized.
24. WebP is recognized.
25. DOCX is routed if supported.
26. DOC is routed only if actually supported.
27. Unknown files are handled.
28. Unsupported files are handled.
29. Spoofed supported extensions do not automatically gain supported status.
30. Strong recognized signatures take precedence over contradictory weak signals.
31. File type normalization is centralized.
32. JPG/JPEG aliases are normalized.
33. ToolRegistry remains canonical.
34. Homepage does not hardcode tool compatibility.
35. Operational file tools expose structured input metadata.
36. Conversion tools expose output metadata.
37. Operation metadata is structured.
38. Recommendation groups are structured.
39. Recommendation priorities are deterministic.
40. Disabled tools are excluded.
41. Unfinished tools are excluded.
42. Same-format conversion is excluded.
43. PNG does not offer PNG conversion.
44. JPG does not offer JPG conversion.
45. WebP does not offer WebP conversion.
46. FileActionResolver or equivalent exists.
47. Resolver does not process files.
48. Resolver does not store files.
49. Resolver returns safe public metadata.
50. PDF recommendations reflect actual tools.
51. JPG recommendations reflect actual tools.
52. PNG recommendations reflect actual tools.
53. WebP recommendations reflect actual tools.
54. Word recommendations reflect actual tools.
55. Empty recommendation groups are hidden.
56. Recommendations use compact controls.
57. Conversion outputs are easy to scan.
58. Non-conversion actions use concise labels.
59. PDF Merge is handled deliberately.
60. PDF Unlock is handled honestly.
61. Image Metadata is not exposed unless operational.
62. JPGâ†’PDF is exposed only if actual implementation supports it.
63. PNG/WebPâ†’PDF are exposed only if actual implementation supports them.
64. DOCâ†’PDF is exposed only if supported.
65. DOCXâ†’PDF is exposed only if supported.
66. UniversalFileWorkspace is reusable.
67. Homepage component is not overloaded with routing logic.
68. File recommendation stage does not upload contents unnecessarily.
69. File contents remain local during recommendation.
70. File hashes are not generated for analytics.
71. Filenames are not sent to analytics.
72. Recommendation analytics are privacy-safe.
73. Analytics use normalized structural metadata only.
74. File size is bucketed if tracked.
75. File handoff foundation exists.
76. Normal homepageâ†’tool navigation does not require file reselection where technically possible.
77. Handoff uses ephemeral memory.
78. File bytes are not placed in URLs.
79. File bytes are not placed in query strings.
80. File bytes are not placed in Inertia props.
81. File bytes are not placed in localStorage.
82. File bytes are not placed in sessionStorage.
83. File bytes are not placed in IndexedDB.
84. File is not prematurely uploaded to server.
85. Handoff is targeted to a specific destination.
86. Wrong destination cannot consume handoff.
87. Selected output format survives normal handoff.
88. Image Convert preselects handed-off target format.
89. Destination still performs authoritative validation.
90. Client handoff does not bypass security.
91. Invalid handoff metadata is ignored safely.
92. Missing handoff falls back to normal tool UI.
93. Hard refresh falls back gracefully.
94. Hard refresh does not motivate persistent private-file storage.
95. Handoff is cleared appropriately.
96. Direct tool URLs continue working.
97. Direct tool uploads continue working.
98. Existing processing remains authoritative.
99. Existing capability downloads remain unchanged.
100. Existing private storage remains unchanged.
101. Existing cleanup remains unchanged.
102. Existing rate limits remain unchanged.
103. Existing PDF validation remains unchanged.
104. Existing Image validation remains unchanged.
105. Existing Word validation remains unchanged.
106. Existing OCR validation remains unchanged.
107. Universal router does not become a generic processing endpoint.
108. Universal router does not become a generic conversion engine.
109. No account is required.
110. No subscription is required.
111. No pricing gate is introduced.
112. Category browsing remains available.
113. Non-file tools remain discoverable.
114. Homepage SEO remains valid.
115. Homepage claims remain truthful.
116. Uploader is keyboard accessible.
117. File input is labelled.
118. Drag/drop is optional enhancement.
119. Detection status is accessible.
120. Errors are accessible.
121. Recommendation groups are semantically structured.
122. Action controls are keyboard accessible.
123. No fake progress percentage is shown.
124. Mobile recommendations are usable.
125. Desktop recommendations are compact.
126. Large PDF action sets do not become giant card walls.
127. Existing ad abstraction is reused.
128. Ads do not resemble file/action controls.
129. ADS_ENABLED=false remains coherent.
130. No unnecessary homepage bundle inflation occurs.
131. File inspection reads bounded bytes.
132. Near-limit file inspection does not read entire file.
133. Detection performance is documented.
134. No substantial dependency is added without approval.
135. ToolRegistry tests pass.
136. FileActionResolver tests pass.
137. File detection tests pass.
138. Recommendation tests pass.
139. Handoff tests pass.
140. Privacy tests pass.
141. Analytics tests pass.
142. Direct-route regressions pass.
143. PDF regressions pass.
144. Image regressions pass.
145. Word regressions pass where applicable.
146. OCR regressions pass where applicable.
147. Download/capability regressions pass.
148. Full Laravel suite passes.
149. Full browser logic suite passes.
150. TypeScript passes.
151. Pint passes.
152. Production build passes.
153. Routes pass.
154. SEO verification passes.
155. Sitemap verification passes.
156. ToolRegistry verification passes.
157. Responsive layout is verified.
158. Browser visual QA status is reported truthfully.
159. Tool inventory is documented.
160. Detection policy is documented.
161. Recommendation policy is documented.
162. Handoff architecture is documented.
163. Starting baseline is recorded.
164. Final baseline is recorded.
165. Implementation record is complete.

---

# 129. Do Not Do

Do NOT:

```text
hardcode PDF actions in home.tsx
hardcode Image actions in home.tsx
create a second frontend ToolRegistry
trust file extensions as security validation
trust browser MIME as security validation
read an entire large file just to identify it
upload files merely to determine available tools
send filenames to analytics
send file contents to analytics
hash private files for analytics
store selected files in localStorage
store selected files in sessionStorage
store selected files in IndexedDB
persist selected files server-side for routing
create a universal processing endpoint
merge all processors into a generic converter
bypass existing tool validation
bypass capability security
bypass rate limits
bypass private storage
change retention policy
require accounts
add subscriptions
add pricing gates
build admin dashboard
build user dashboard
build CMS
implement unfinished tools
advertise unsupported formats
recommend same-format conversions
show fake file metadata
show fake progress
force side ads on mobile
change canonical SiteContainer
redesign header/footer again
add unnecessary dependencies
start UI-FILE-WORKFLOW-001 automatically
```

---

# 130. Expected User Journey

## PDF

```text
Homepage
   â”‚
   â–¼
Drop report.pdf
   â”‚
   â–¼
Local bounded inspection
   â”‚
   â–¼
PDF
   â”‚
   â–¼
What would you like to do?
   â”‚
   â”œâ”€â”€ Convert
   â”‚     â”œâ”€â”€ JPG
   â”‚     â””â”€â”€ Word
   â”‚
   â”œâ”€â”€ Optimize
   â”‚     â”œâ”€â”€ Compress
   â”‚     â””â”€â”€ OCR
   â”‚
   â”œâ”€â”€ Edit
   â”‚     â”œâ”€â”€ Split
   â”‚     â”œâ”€â”€ Rotate
   â”‚     â”œâ”€â”€ Delete Pages
   â”‚     â”œâ”€â”€ Extract Pages
   â”‚     â””â”€â”€ Add Page Numbers
   â”‚
   â””â”€â”€ Security
         â”œâ”€â”€ Protect
         â””â”€â”€ Unlock
```

## PNG

```text
Homepage
   â”‚
   â–¼
Drop photo.png
   â”‚
   â–¼
PNG
   â”‚
   â”œâ”€â”€ Convert to
   â”‚     â”œâ”€â”€ JPG
   â”‚     â””â”€â”€ WebP
   â”‚
   â””â”€â”€ Other actions
         â”œâ”€â”€ Compress
         â”œâ”€â”€ Resize
         â””â”€â”€ Crop
```

## DOCX

```text
Homepage
   â”‚
   â–¼
Drop proposal.docx
   â”‚
   â–¼
Word Document
   â”‚
   â–¼
Recommended
   â”‚
   â””â”€â”€ Convert to PDF
```

---

# 131. Expected Technical Flow

```text
                        User File
                            â”‚
                            â–¼
                  Browser File Inspector
                            â”‚
                  bounded inspection only
                            â”‚
                            â–¼
                    Normalized Format
                            â”‚
                            â–¼
                  Public Capability Data
                            â”‚
                     sourced from
                            â”‚
                            â–¼
                       ToolRegistry
                            â”‚
                            â–¼
                    FileActionResolver
                            â”‚
                            â–¼
                 Compatible Recommendations
                            â”‚
                            â–¼
                 UniversalFileWorkspace
                            â”‚
                            â–¼
                    User Selects Action
                            â”‚
                            â–¼
                 Ephemeral File Handoff
                            â”‚
                            â–¼
                  Existing Benchly Tool
                            â”‚
                            â–¼
                Authoritative Validation
                            â”‚
                            â–¼
                       Processing
```

---

# 132. Implementation Order

Implement in this order:

```text
1. Read UI-FOUNDATION-001 implementation record.
2. Confirm current green baseline.
3. Audit ToolRegistry.
4. Inventory every operational file-oriented tool.
5. Audit actual accepted formats for each tool.
6. Audit actual outputs for each conversion tool.
7. Audit single-file vs multi-file requirements.
8. Audit processing mode.
9. Decide universal-router eligibility.
10. Document initial capability inventory.
11. Design structured capability metadata.
12. Extend Tool/ToolRegistry safely.
13. Add input-format metadata.
14. Add output-format metadata.
15. Add operation metadata.
16. Add recommendation-group metadata.
17. Add recommendation priority.
18. Add enabled/operational filtering.
19. Implement format normalization.
20. Implement FileActionResolver.
21. Add resolver tests.
22. Decide capability-manifest vs resolver-endpoint strategy.
23. Expose only safe public metadata.
24. Implement bounded browser file inspection.
25. Implement PDF signature detection.
26. Implement JPEG signature detection.
27. Implement PNG signature detection.
28. Implement WebP signature detection.
29. Implement Word routing hints.
30. Implement signal precedence.
31. Implement spoof handling.
32. Add detection tests.
33. Implement UniversalFileWorkspace.
34. Reuse FileDropZone.
35. Reuse SelectedFile.
36. Implement idle state.
37. Implement drag/drop.
38. Implement multiple-file handling.
39. Implement inspection state.
40. Implement selected-file state.
41. Implement unsupported state.
42. Implement unknown state.
43. Implement PDF recommendation UI.
44. Implement Image recommendation UI.
45. Implement Word recommendation UI.
46. Implement same-format filtering.
47. Implement compact recommendation groups.
48. Integrate top ad.
49. Integrate left/right desktop rails.
50. Verify mobile ad behavior.
51. Implement remove file.
52. Implement replace file.
53. Design ephemeral handoff mechanism.
54. Ensure no persistent file storage.
55. Target handoff to destination tool.
56. Pass selected target format where applicable.
57. Integrate handoff into representative Image Convert destination.
58. Integrate handoff into representative PDF destination.
59. Integrate handoff into Wordâ†’PDF if appropriate.
60. Ensure destination authoritative validation remains unchanged.
61. Ensure direct tool URLs still work.
62. Add handoff tests.
63. Add privacy-safe analytics.
64. Add analytics tests.
65. Verify no filenames/content/hashes are emitted.
66. Benchmark bounded file inspection.
67. Verify homepage bundle impact.
68. Run focused ToolRegistry tests.
69. Run focused resolver tests.
70. Run browser detection tests.
71. Run browser interaction tests.
72. Run handoff tests.
73. Run privacy tests.
74. Run representative PDF regressions.
75. Run representative Image regressions.
76. Run Word regressions.
77. Run OCR regressions if relevant.
78. Run download/capability regressions.
79. Run full Laravel suite.
80. Run full browser logic suite.
81. Run TypeScript.
82. Run Pint.
83. Run production build.
84. Verify routes.
85. Verify SEO.
86. Verify sitemap.
87. Verify ToolRegistry.
88. Verify responsive layouts.
89. Run browser visual QA if available.
90. Complete implementation record.
91. Record new canonical baseline.
92. STOP.
```

---

# 133. Stop Condition

When complete:

```text
STOP
```

Do not begin the next ticket automatically.

Report:

```text
universal formats supported
ToolRegistry capability architecture
FileActionResolver architecture
exact PDF recommendations
exact JPG recommendations
exact PNG recommendations
exact WebP recommendations
exact Word recommendations
file detection strategy
signature precedence
spoof handling
unsupported-file behavior
handoff architecture
handoff destinations integrated
hard-refresh behavior
file persistence status
premature server upload status
analytics privacy
inspection performance
homepage bundle impact
starting baseline
final Laravel baseline
final browser baseline
focused test results
TypeScript
Pint
production build
routes
SEO
sitemap
responsive QA
browser visual QA
new dependencies
```

---

# Remaining UI Tickets â€” Tracking

```text
DONE
UI-FOUNDATION-001
Unified UI Foundation & Tool Shell

CURRENT
UI-FILE-ROUTER-001
Universal File Upload & Tool Recommendation

NEXT
UI-FILE-WORKFLOW-001
Unified File Processing Journey

UI-TOOLS-MIGRATION-001
Migrate Existing PDF & Image Tools

UI-NONFILE-TOOLS-001
Migrate Text, Developer & Generator Tools

UI-HOMEPAGE-001
Homepage Discovery & Conversion Refinement

UI-CATEGORIES-001
Category & Tool Discovery Refinement

UI-POLISH-001
Platform-Wide Visual & Interaction QA

â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
PUBLIC UI OVERHAUL COMPLETE
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

Then:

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
