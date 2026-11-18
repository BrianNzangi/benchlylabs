# UI-HOMEPAGE-001 — Homepage Discovery & Conversion Refinement

## Status

```text
CURRENT TICKET
```

Completed prerequisites:

```text
DONE
UI-FOUNDATION-001

DONE
UI-FILE-ROUTER-001

DONE
UI-FILE-WORKFLOW-001

DONE
UI-TOOLS-MIGRATION-001

DONE
UI-NONFILE-TOOLS-001
```

This ticket completes the Benchly Labs homepage experience around the file-first architecture already implemented.

Do not rebuild the file router.

Do not turn the homepage into a generic tools-directory landing page.

---

# 1. Objective

Refine the homepage into a focused entry point for Benchly Labs.

The primary journey remains:

```text
Arrive
    ↓
Choose / Drop File
    ↓
Detect
    ↓
Recommend Compatible Actions
    ↓
Choose Action
    ↓
Memory-Only Handoff
    ↓
Tool
```

The secondary journey supports users who:

```text
do not have a file
want a Text tool
want a Developer tool
want a Generator
want to browse available tools
```

The homepage should balance:

```text
immediate utility
tool discovery
trust
privacy
monetization
SEO
waitlist conversion
```

without becoming long, noisy, or marketing-heavy.

---

# 2. Starting Baseline

Canonical baseline after `UI-NONFILE-TOOLS-001`:

```text
Laravel:
408 tests
2,631 assertions

Browser logic:
154 / 154

Focused non-file regressions:
67 tests
610 assertions

TypeScript:
passed

Pint:
passed

Production build:
passed

Modules:
2,597

CSS:
60.22 kB

JS:
816.23 kB

New dependencies:
none

Server processing introduced by previous ticket:
none

Browser visual QA:
pending
```

Before implementation run:

```text
full Laravel suite
full browser logic suite
TypeScript
Pint
production build
```

Record the latest green starting baseline.

If an unexplained failure exists:

```text
STOP
```

Resolve or classify it before homepage implementation.

---

# 3. Read Previous UI Implementation Records

Read:

```text
tickets/UI-TICKETS/01-UI-FOUNDATION/UI-FOUNDATION-001-IMPLEMENTATION.md

tickets/UI-TICKETS/02-UI-FILE-ROUTER/UI-FILE-ROUTER-001-IMPLEMENTATION.md

tickets/UI-TICKETS/03-UI-FILE-WORKFLOW/UI-FILE-WORKFLOW-001-IMPLEMENTATION.md

tickets/UI-TICKETS/04-UI-TOOLS-MIGRATION/UI-TOOLS-MIGRATION-001-IMPLEMENTATION.md

tickets/UI-TICKETS/05-UI-NONFILE-TOOLS/UI-NONFILE-TOOLS-001-IMPLEMENTATION.md
```

Understand the current:

```text
homepage
universal file workspace
FileActionResolver
ToolRegistry
file handoff
ToolPageShell
SiteContainer
advertising
waitlist
privacy messaging
category routes
tool routes
analytics conventions
```

Do not implement from stale ticket assumptions.

---

# 4. Audit Current Homepage First

Before changing the homepage, document its current sections in rendered order.

Audit:

```text
header
intro/title
file workspace
action recommendations
inline advertisement
benefit/privacy content
waitlist
footer
any remaining supporting content
```

Also identify:

```text
mobile behavior
desktop behavior
empty state
file-selected state
unsupported-file state
unknown-file state
recommendation state
```

Put the audit in the implementation record.

---

# 5. Homepage Product Principle

The homepage is primarily:

```text
a tool
```

not:

```text
a brochure
```

A visitor should be able to begin using Benchly Labs immediately.

The homepage must not require scrolling through marketing content before reaching the primary interaction.

---

# 6. Primary Above-the-Fold Structure

Target hierarchy:

```text
Header

Short Introduction

Universal File Workspace

Contextual File Actions
(only after file selection)

Inline Ad

Trust / Privacy

Secondary Tool Discovery

Waitlist

Supporting SEO Content
(if justified)

Footer
```

Exact spacing should follow the design system.

---

# 7. Short Introduction

Keep the introduction compact.

Do not restore a huge marketing hero.

Recommended conceptual structure:

```text
Tools that get the job done.

Fast, simple tools for PDFs, images, developers and everyday work.
```

The existing copy may already have been shortened.

Audit first.

Do not change copy merely to match this example if the current version is already better and aligned.

---

# 8. No Giant Hero

Do not introduce:

```text
full-screen hero
giant 72px headline
large illustration
browser mockup
floating cards
gradient mesh
animated background
huge CTA section
```

The primary CTA is the tool itself.

---

# 9. Universal File Workspace

The homepage file workspace remains the main interaction.

Preserve:

```text
drag and drop
file picker
PDF detection
JPEG detection
PNG detection
WebP detection
DOCX routing
bounded local inspection
spoof protection
unsupported handling
unknown handling
registry-backed recommendations
memory-only handoff
```

Do not rewrite detection logic.

---

# 10. File Workspace Empty State

The empty state should be immediately understandable.

Conceptually:

```text
Drop a file here

or

[Choose File]

PDF, JPG, PNG, WebP, DOCX
```

Use actual supported formats from canonical configuration/logic where practical.

Do not hardcode a stale format list if existing architecture already exposes it.

---

# 11. File Workspace Visual Weight

The upload workspace should be:

```text
obvious
large enough to feel primary
compact enough that supporting content remains discoverable
```

Do not restore the previously removed:

```text
large outer card
heavy shadow
nested upload card
```

The compact inner file-selection box remains the preferred direction.

---

# 12. Selected File State

After file selection show:

```text
filename
normalized format
size
Replace
Remove
```

using the established selected-file presentation.

Do not duplicate another homepage-specific selected-file component if the shared primitive works.

---

# 13. Recommendation State

After detection:

```text
Selected File
    ↓
Compatible Actions
```

Recommendations must come from:

```text
FileActionResolver
+
ToolRegistry
```

No hardcoded homepage tool maps.

---

# 14. Recommendation Grouping

Preserve deterministic grouping.

Possible PDF groups:

```text
Convert
Optimize
Edit
Security
Other
```

Possible Image groups:

```text
Convert
Optimize
Edit
```

Only render groups that actually contain actions.

Do not display empty headings.

---

# 15. Recommendation Density

The homepage should not become a grid of 15 PDF actions after upload.

Use the established action-selection UX to keep the recommendation surface compact.

The user should be able to answer:

```text
What do you want to do with this file?
```

without being overwhelmed.

---

# 16. Recommended / Common Action

If the current resolver supports a clear first/default action:

```text
it may receive stronger visual priority
```

but do not introduce subjective frontend ranking.

Ordering must remain registry/resolver-backed.

---

# 17. Conversion Outputs

For conversion tools, prefer output-oriented language where useful.

Example:

```text
Convert to JPG
Convert to Word
Convert to WebP
```

rather than forcing the user to reason about internal tool names.

Use actual resolver metadata.

---

# 18. Same-Format Protection

Continue excluding:

```text
PNG → PNG
JPG → JPG
WebP → WebP
```

Do not regress this while refining recommendation UI.

---

# 19. Multi-File Actions

The completed migration approved:

```text
Merge PDF
JPG to PDF
```

for first-file handoff.

Homepage behavior may therefore offer them when compatible.

The destination must continue communicating:

```text
first file selected
add more files
```

Do not imply a single PDF can be merged by itself.

Do not imply one JPG is necessarily the final multi-image set.

---

# 20. DOCX

DOCX should continue routing to actual compatible Word-to-PDF functionality.

Do not expand homepage Office support to:

```text
DOC
XLS
XLSX
PPT
PPTX
ODT
```

unless the operational registry genuinely supports them.

---

# 21. Unsupported File State

If a file is recognized as unsupported:

```text
show a clear controlled message
```

Example:

```text
This file type isn't supported yet.
```

Provide:

```text
Choose another file
```

Do not fake recommendations.

---

# 22. Unknown File State

If type cannot be safely determined:

```text
do not guess from filename alone
```

Follow the existing router's security policy.

Provide a safe recovery path.

---

# 23. Spoofed File State

If signature/extension/MIME conflict triggers existing rejection:

```text
preserve it
```

Do not weaken detection to improve conversion rate.

---

# 24. Router Privacy

Before action selection:

```text
file stays local
```

according to the established router architecture.

Do not upload files simply to identify compatible tools.

---

# 25. Handoff

Preserve the established memory-only handoff.

Do not:

```text
pre-upload
persist File
put file in URL
put file in Inertia props
store File in localStorage
store File in sessionStorage
store File in IndexedDB
```

---

# 26. File Selection Analytics

Analytics must remain structural.

Allowed:

```text
normalized format
size bucket
recommendation group
selected operation
handoff origin
supported/unsupported state
```

Never emit:

```text
filename
file contents
file hash
document text
EXIF
GPS
capability
```

---

# 27. Inline Advertisement

Preserve the existing homepage inline advertisement after the file workspace.

The ad must remain clearly separated from:

```text
Choose File
file recommendations
action selector
```

It must never resemble a tool action.

---

# 28. Homepage Side Rails

The homepage should use the existing ad-rail architecture only if it already does so cleanly and without harming the file-first layout.

Do not add side rails merely because tool pages have them.

Audit current behavior.

If homepage currently uses the canonical rail shell:

```text
preserve it
```

If it currently intentionally does not:

```text
do not force it
```

Document the decision.

---

# 29. Advertising Constraints

No:

```text
popup ads
interstitial ads
fake download ads
sticky bottom ads covering controls
ad between file and recommendations
ad between recommendation and navigation
```

---

# 30. Trust / Privacy Section

The homepage currently contains original benefit/privacy content including:

```text
Your file stays under your control.
```

Preserve this section.

Refine only if necessary for:

```text
clarity
spacing
hierarchy
accuracy
```

Do not replace it with generic marketing claims.

---

# 31. Privacy Accuracy

The homepage must distinguish:

```text
routing/detection
```

from:

```text
actual processing
```

Accurate concept:

```text
Benchly can inspect enough of the file locally to suggest compatible tools.

When a server-processed tool is chosen, that tool may securely upload the file for temporary processing.
```

Do not claim:

```text
all Benchly file processing happens locally
```

because that is false.

---

# 32. Benefit Content

Keep benefits concrete.

Good themes:

```text
fast access
simple workflows
privacy-aware handling
no account required for current public tools
purpose-built utilities
```

Avoid:

```text
world-class
revolutionary
AI-powered
best-in-class
industry-leading
```

unless objectively supported and necessary.

---

# 33. Waitlist

Preserve the waitlist directly after the established trust/privacy content.

Current behavior:

```text
email normalization
email validation
unique storage
repeat submissions succeed
no duplicate rows
5 attempts/minute
no external email provider
```

Do not rewrite backend waitlist architecture.

---

# 34. Waitlist Purpose

Refine the waitlist copy if needed so the reason to subscribe is clear.

The user should understand they are signing up for:

```text
Benchly Labs updates / new tools / product updates
```

Use current product intent and existing copy.

Do not promise:

```text
daily emails
discounts
launch date
premium access
```

unless actually decided.

---

# 35. Waitlist Form

Keep it compact:

```text
Email
[Join waitlist]
```

or the current equivalent.

Do not add:

```text
name
company
job title
phone
country
```

---

# 36. Waitlist Success

Success should be:

```text
clear
inline
non-disruptive
```

No modal required.

Repeated submission of the same normalized email should remain successful/idempotent.

---

# 37. Waitlist Error

Validation and rate-limit errors must remain controlled.

Do not expose:

```text
database errors
SQL
stack traces
internal validation structure
```

---

# 38. Secondary Tool Discovery

The homepage currently removed:

```text
Popular Tools
Browse by Category
PDF tool listings
```

Do NOT restore those old sections in their previous form.

However, users without files still need a deliberate path to:

```text
Text
Developer
Generators
```

and broader tool discovery.

Implement a compact secondary discovery surface.

---

# 39. Discovery Principle

Secondary discovery should answer:

```text
Don't have a file?
```

or the equivalent product question.

It should not compete visually with the universal file workspace.

---

# 40. Preferred Discovery Direction

Create a compact section such as:

```text
Other tools

Text
Count, compare and transform text.

Developer
Format, validate, encode and convert developer data.

Generators
Create QR codes, UUIDs and secure passwords.
```

Each category links to its category page.

PDF and Image may also be included if the resulting section remains compact and useful.

Do not automatically include all five categories simply for symmetry.

Audit navigation/header discoverability first.

---

# 41. No Homepage Tool Dump

Do not render:

```text
30 tool cards
15 PDF links
all image tools
all developer tools
```

on the homepage.

Tool directories belong to category pages.

---

# 42. Optional Small Tool Shortcuts

If evidence from the current design shows category links alone are too abstract, a very small set of shortcuts may be used.

Constraints:

```text
registry-backed
operational tools only
maximum approximately 3–6
secondary to file workspace
not called "Popular" unless actual popularity data exists
```

Prefer:

```text
Common browser tools
```

or similar factual wording.

Do not invent popularity.

---

# 43. Tool Shortcut Selection

If shortcuts are used, derive them from explicit registry metadata such as:

```text
featured
```

Do not hardcode arbitrary homepage favorites in React.

---

# 44. Search

Do NOT add homepage tool search automatically.

Current tool count does not necessarily justify another prominent homepage control.

Search/filter discovery can be evaluated in:

```text
UI-CATEGORIES-001
```

Only add homepage search if repository/product evidence strongly justifies it.

Document the decision.

---

# 45. Supporting SEO Content

Add or refine homepage supporting content only where it helps both:

```text
users
search engines
```

Do not create filler paragraphs.

---

# 46. SEO Content Topics

Potential concise topics:

```text
What is Benchly Labs?
How file tools work
Privacy and temporary processing
Browser-based text/developer/generator tools
Supported file types
```

Use only sections that add real information.

---

# 47. SEO Content Length

Homepage should remain focused.

Do not add:

```text
2,000-word homepage article
```

just for SEO.

Prefer concise, useful sections.

---

# 48. SEO Accuracy

Do not claim support for tools/formats that do not exist.

Repository/ToolRegistry remains authoritative.

---

# 49. Homepage Heading Structure

Ensure logical heading hierarchy.

Conceptually:

```text
H1:
primary homepage proposition

H2:
secondary discovery
privacy/how it works
supporting content

H3:
only where genuinely nested
```

Do not use heading levels for visual styling alone.

---

# 50. Homepage H1

There should be one clear H1.

Do not create multiple H1s across:

```text
hero
file workspace
SEO content
```

---

# 51. Homepage Metadata

Audit existing:

```text
title
meta description
canonical
Open Graph metadata
```

Preserve or refine only where needed.

Do not keyword-stuff.

---

# 52. Structured Data

Audit current structured data.

Do not add speculative:

```text
SoftwareApplication
Product
Review
AggregateRating
```

schema unless it accurately describes the page and required fields are real.

If existing WebSite/Organization-style schema exists and is valid:

```text
preserve it
```

---

# 53. Sitemap

Homepage remains included through existing sitemap architecture.

Do not create duplicate homepage entries.

---

# 54. Header

Do not redesign the global header.

Only make minimal homepage-specific adjustments if absolutely required.

Navigation should continue providing access to major categories.

---

# 55. Footer

Do not redesign the global footer.

Preserve existing:

```text
navigation
legal links
brand information
```

where present.

---

# 56. Category Navigation

Ensure homepage provides a reasonable route to:

```text
PDF
Image
Text
Developer
Generators
```

through some combination of:

```text
header
secondary discovery
footer
```

Do not duplicate all navigation in every section.

---

# 57. Mobile Homepage

At:

```text
375px
390px
```

the primary sequence should remain:

```text
Header
Short Intro
File Workspace
Recommendations when active
Inline Ad
Trust/Privacy
Secondary Discovery
Waitlist
Supporting Content
Footer
```

No horizontal overflow.

---

# 58. Mobile File Workspace

Ensure:

```text
dropzone fits
filename does not overflow
Replace/Remove usable
action selector usable
recommendation labels wrap correctly
```

---

# 59. Mobile Ads

No desktop side rails.

Inline advertisement must not dominate the viewport or be mistaken for the primary action.

---

# 60. Tablet

At:

```text
768px
1024px
```

avoid awkward giant whitespace between:

```text
file workspace
trust content
discovery
waitlist
```

---

# 61. Desktop

At:

```text
1280px
1440px
1920px
```

the file workspace remains the focal point.

Do not spread homepage content so widely that the primary interaction loses cohesion.

---

# 62. Ultra-Wide

At 1920px:

```text
canonical container remains 1280px
```

unless the existing ad shell intentionally uses space outside it.

Do not stretch main homepage content to viewport width.

---

# 63. Accessibility — File Workspace

Preserve:

```text
keyboard file picker
dropzone label
focus visibility
selected-file announcement
error announcement
recommendation keyboard access
```

---

# 64. Accessibility — Discovery

Category/tool discovery links must have descriptive accessible names.

Avoid:

```text
Learn more
Explore
Open
```

without context.

Prefer:

```text
Browse Developer tools
Browse Text tools
```

or clear visible equivalents.

---

# 65. Accessibility — Waitlist

Ensure:

```text
email label
autocomplete=email
keyboard submit
validation announcement
success announcement
rate-limit error announcement
```

where consistent with current implementation.

---

# 66. Accessibility — Ads

Ads should not interrupt keyboard sequence between related tool controls.

Do not place focusable ad content inside the logical file-selection/action group.

---

# 67. Motion

Do not introduce unnecessary homepage animation.

No:

```text
animated gradient
floating file icons
continuous marquee
auto-rotating tool carousel
```

Respect reduced-motion preferences for any existing transitions.

---

# 68. Performance

Homepage is a high-traffic entry point.

Avoid increasing initial bundle materially.

Do not add:

```text
carousel dependency
animation library
search dependency
homepage-only state library
```

---

# 69. Production Bundle Baseline

Starting known bundle:

```text
Modules:
2,597

CSS:
60.22 kB

JS:
816.23 kB
```

Record final:

```text
modules
CSS
JS
```

Investigate material unexplained growth.

---

# 70. Images / Illustrations

Do not add stock imagery or decorative illustrations simply to fill space.

The product interaction is the visual focus.

---

# 71. Icons

Use existing:

```text
Lucide
```

icons where helpful.

Do not add an icon package.

Icons should support comprehension rather than decorate every line.

---

# 72. Category Discovery Icons

If category links use icons:

```text
PDF
Image
Text
Developer
Generators
```

use existing icon library.

Do not create custom SVG icon infrastructure unnecessarily.

---

# 73. Loading

Homepage file detection is local and should generally be fast.

If asynchronous state is visible:

```text
Inspecting file…
```

is acceptable.

Do not add artificial loading.

---

# 74. Recommendation Transition

After detection, recommendation appearance should not cause an excessive layout jump.

Prefer stable spacing and contained expansion.

---

# 75. Replace File

Homepage Replace must:

```text
clear old detection
clear old recommendations
clear old errors
inspect new file
show new compatible actions
```

---

# 76. Remove File

Homepage Remove must:

```text
clear selected File
clear format
clear recommendations
clear errors
restore empty file workspace
```

---

# 77. Choosing Action

Action selection should:

```text
create canonical memory-only handoff
navigate to correct tool
preserve target format where relevant
preserve acceptedTargets where relevant
```

Do not duplicate handoff construction logic.

---

# 78. Double Navigation Protection

Rapid repeated activation of the same recommendation should not create:

```text
duplicate navigation
corrupted handoff
```

Use existing navigation state/guard patterns where needed.

---

# 79. Back Navigation

Verify:

```text
Homepage
→ Tool
→ Back
```

remains safe.

Do not introduce persistent file storage merely to restore the previous selection.

---

# 80. Waitlist + File State

Submitting the waitlist must not unexpectedly clear:

```text
selected file
recommendations
```

unless page architecture currently requires a full reload.

Prefer preserving local file state.

If Inertia form behavior already preserves it:

```text
retain that behavior
```

---

# 81. Waitlist Submission

Avoid a full-page navigation/reload if current implementation already submits cleanly inline.

Do not rewrite working submission solely for this ticket.

---

# 82. Error Boundaries

A waitlist error must not break the file workspace.

A file-router error must not break the waitlist.

Keep these concerns isolated.

---

# 83. Homepage State Separation

Avoid one giant homepage state object controlling:

```text
file
recommendations
ads
waitlist
discovery
SEO content
```

Keep component responsibilities separated.

---

# 84. Component Boundaries

Potential homepage structure:

```text
HomePage
├── HomeIntro
├── UniversalFileWorkspace
├── HomeInlineAd
├── HomeTrust
├── HomeToolDiscovery
├── WaitlistSignup
└── HomeSupportingContent
```

Do not blindly implement these exact names.

Reuse existing components and extract only justified boundaries.

---

# 85. UniversalFileWorkspace

Keep file logic inside the established file workspace architecture.

Do not move detection/resolver logic into the homepage component for convenience.

---

# 86. Discovery Component

If adding secondary discovery, it should receive registry-backed/category data rather than owning a hardcoded tool catalog.

Static category metadata is acceptable where category definitions are already canonical.

---

# 87. Server Source of Truth

Laravel/ToolRegistry remains source of truth for:

```text
enabled tools
categories
tool URLs
SEO
capabilities
```

React should not become a second product catalog.

---

# 88. Homepage Data Payload

Do not send the entire internal ToolRegistry to the browser if the homepage needs only a small subset.

Expose only the safe metadata needed for:

```text
discovery
recommendations
navigation
```

---

# 89. Security

Do not expose internal:

```text
processor class
binary path
server limits not intended for users
storage path
capability implementation
feature flags containing secrets
```

through homepage props.

---

# 90. Waitlist Security

Preserve:

```text
CSRF
server validation
normalization
unique constraint
rate limiting
```

Do not rely solely on frontend validation.

---

# 91. Waitlist Email Storage

Do not alter schema unless required.

Do not add:

```text
tracking profile
IP storage
user agent storage
marketing metadata
```

during this ticket.

---

# 92. Privacy Claims

Review homepage claims against actual architecture.

Correct any claim that suggests:

```text
server-processed files never leave browser
all files are processed locally
files are never temporarily stored
```

if such claim exists.

Do not weaken truthful privacy messaging unnecessarily.

---

# 93. No Authentication CTA

Do not add:

```text
Sign up
Log in
Create account
```

as homepage primary CTAs.

Auth is not implemented yet.

The waitlist remains the current email capture mechanism.

---

# 94. No Pricing CTA

Do not add:

```text
Upgrade
Go Pro
See pricing
Start free trial
```

Pricing/billing are not implemented yet.

---

# 95. No Fake Premium Labels

Do not mark tools:

```text
Pro
Premium
Free
```

before entitlements exist.

---

# 96. No Fake Usage Claims

Do not add unsupported claims such as:

```text
10 million files processed
100,000 users
#1 PDF tool
trusted by thousands
```

unless backed by real product data.

---

# 97. No Fake Testimonials

Do not add testimonials.

---

# 98. No Fake Ratings

Do not add star ratings/review schema.

---

# 99. No Fake Popularity

Do not label tools:

```text
Popular
Trending
Most Used
```

without actual analytics supporting that label.

---

# 100. Discovery Without Popularity Claims

Use factual grouping:

```text
Text tools
Developer tools
Generators
```

or registry-backed:

```text
Featured
```

if `featured` is explicitly configured.

---

# 101. Content Voice

Keep homepage copy:

```text
short
clear
functional
confident
non-hyped
```

Benchly Labs should feel like a utility product.

---

# 102. Existing Brand

Do not introduce a new visual brand.

Preserve established:

```text
typography
spacing
border radius
buttons
backgrounds
brand colors
```

from the UI foundation.

---

# 103. Empty Homepage

The page should still make sense before:

```text
file selection
waitlist interaction
```

No blank areas waiting for dynamic content.

---

# 104. File Recommendation Error

If resolver unexpectedly returns no actions for a supported file:

```text
show a controlled fallback
```

Do not render an empty recommendation dropdown.

Potential:

```text
No compatible actions are available for this file right now.
```

Allow replacing/removing file.

---

# 105. Resolver Remains Deterministic

Do not reorder returned actions client-side based on:

```text
randomness
current viewport
hardcoded arrays
component order
```

---

# 106. Recommendation Labels

Ensure labels are user-facing.

Avoid internal names such as:

```text
pdf-to-jpg-v2
image_transform
ocr_pdf_action
```

Use registry metadata.

---

# 107. Recommendation Navigation

Use existing named URLs/routes.

Do not reconstruct route strings from slugs when canonical URLs are already available.

---

# 108. Recommendation Disabled State

Do not show disabled/unavailable tools as actionable recommendations.

---

# 109. Category Discovery Disabled State

Do not link to empty/incomplete categories.

All current major categories should have operational tools, but verify.

---

# 110. Supporting Content and Ads

If supporting SEO content includes a content-inline ad:

```text
keep it between informational sections
```

not inside:

```text
paragraph
heading
list
```

and not immediately adjacent to a misleading CTA.

---

# 111. Footer Spacing

Ensure supporting content/waitlist does not create excessive whitespace before footer.

---

# 112. Testing — Starting Baseline

Record:

```text
Laravel
assertions
browser logic
TypeScript
Pint
production build
modules
CSS
JS
```

before implementation.

---

# 113. Testing — Homepage Route

Verify:

```text
GET /
200
correct Inertia page
correct safe props
```

---

# 114. Testing — Homepage SEO

Verify:

```text
title
description
canonical
robots behavior
structured metadata if present
```

---

# 115. Testing — File Empty State

Verify:

```text
no file
normal file workspace
no fake recommendation
```

---

# 116. Testing — PDF

Verify:

```text
valid PDF
detected
compatible actions returned
groups deterministic
disabled tools absent
```

---

# 117. Testing — JPEG

Verify:

```text
JPEG detection
compatible Image actions
same-format conversion excluded
```

---

# 118. Testing — PNG

Verify:

```text
PNG detection
compatible actions
PNG→PNG excluded
```

---

# 119. Testing — WebP

Verify:

```text
WebP detection
compatible actions
WebP→WebP excluded
```

---

# 120. Testing — DOCX

Verify:

```text
DOCX routing
Word to PDF recommendation
```

according to actual support.

---

# 121. Testing — Unsupported File

Verify:

```text
controlled unsupported state
no fake tool actions
Replace/Remove available
```

---

# 122. Testing — Spoofed File

Preserve existing signature/security tests.

Do not weaken them.

---

# 123. Testing — Replace

Verify:

```text
File A
→ recommendations A
→ Replace
→ File B
→ recommendations B
```

No stale actions.

---

# 124. Testing — Remove

Verify:

```text
selected file
→ Remove
→ empty state
```

No stale recommendation/error.

---

# 125. Testing — Handoff

Verify:

```text
Homepage
→ compatible action
→ canonical handoff
→ destination
```

No second upload.

---

# 126. Testing — Conversion Target

Verify:

```text
PNG
→ Convert to WebP
→ Image Convert
→ WebP preselected
```

Preserve existing behavior.

---

# 127. Testing — Multi-File First Handoff

Verify approved behavior:

```text
PDF
→ Merge PDF
→ first PDF selected
→ Add more PDFs

JPG
→ JPG to PDF
→ first image selected
→ Add more images
```

---

# 128. Testing — No File Persistence

Verify architecture continues avoiding:

```text
localStorage
sessionStorage
IndexedDB
URL
query
Inertia props
database
server upload before tool processing
```

---

# 129. Testing — Discovery

Verify secondary discovery:

```text
only operational categories/tools
correct URLs
keyboard accessible
```

No incomplete tools.

---

# 130. Testing — Waitlist

Verify:

```text
normalization
valid email
invalid email
unique storage
repeat submission
5/minute rate limit
success state
error state
```

---

# 131. Testing — Waitlist/File Isolation

Where practical verify waitlist interaction does not corrupt homepage file-router state.

---

# 132. Testing — Analytics Privacy

Verify homepage/router analytics exclude:

```text
filename
file content
file hash
email
```

Waitlist email must not be added to generic analytics.

---

# 133. Testing — Ads

Verify:

```text
inline ad location
ad visually distinct
ad does not interrupt file→action flow
```

If homepage rails exist, verify established rail behavior.

---

# 134. Testing — Header/Footer

Run regression coverage where available.

Homepage changes must not break global navigation.

---

# 135. Testing — Responsive

Static/component-level verification at:

```text
375px
390px
768px
1024px
1280px
1440px
1920px
```

Verify both:

```text
empty homepage
selected-file/recommendation homepage
```

---

# 136. Testing — Mobile

Specifically inspect:

```text
H1 wrapping
intro width
dropzone
selected filename
Replace/Remove
action selector
inline ad
trust section
discovery
waitlist form
supporting content
footer
```

---

# 137. Testing — Desktop

Inspect:

```text
content width
file workspace prominence
recommendation density
ad placement
section spacing
discovery hierarchy
waitlist hierarchy
```

---

# 138. Testing — Long Filename

Verify a long safe filename:

```text
does not cause horizontal overflow
```

Display truncation is acceptable.

Do not mutate the actual File name used by processing.

---

# 139. Testing — Large File Error

Existing size-limit handling must remain controlled.

Do not start server upload.

---

# 140. Testing — Keyboard

Verify:

```text
Choose File
Replace
Remove
recommendation selector
recommendation action
discovery links
waitlist input
waitlist submit
```

are keyboard usable.

---

# 141. Testing — Accessibility

Verify:

```text
one H1
logical heading order
labels
focus visibility
errors announced
waitlist success announced
file state understandable
```

---

# 142. Testing — Full Regression

Run:

```text
full Laravel
full browser logic
file-router tests
file-workflow tests
PDF/Image migration regressions
non-file migration regressions
waitlist regressions
```

---

# 143. Testing — Build

Run:

```text
TypeScript
Pint
production build
routes
sitemap
SEO verification
ToolRegistry verification
FileActionResolver verification
```

---

# 144. Browser Visual QA

If browser/computer-use runtime remains unavailable:

```text
Browser visual QA:
pending
```

Do not report static responsive review as live browser QA.

---

# 145. Documentation

Create:

```text
tickets/UI-TICKETS/06-UI-HOMEPAGE/UI-HOMEPAGE-001.md
```

Create:

```text
tickets/UI-TICKETS/06-UI-HOMEPAGE/UI-HOMEPAGE-001-IMPLEMENTATION.md
```

Follow repository naming conventions if needed.

---

# 146. Implementation Record — Before/After Structure

Document rendered homepage section order:

```text
BEFORE

1.
2.
3.
...

AFTER

1.
2.
3.
...
```

Explain each structural change.

---

# 147. Implementation Record — Discovery

Document:

```text
secondary discovery approach
categories shown
whether shortcuts are used
how data is sourced
why homepage search was or was not added
```

---

# 148. Implementation Record — Router

Document:

```text
detection logic changed:
resolver changed:
handoff changed:
storage changed:
supported formats changed:
recommendation ordering changed:
```

Expected:

```text
mostly No
```

unless a legitimate bug is discovered.

---

# 149. Implementation Record — Privacy

Explicitly report:

```text
Pre-tool upload introduced:
File persistence introduced:
Filename analytics:
File hash analytics:
File content analytics:
Waitlist email in analytics:
```

Expected:

```text
No
```

---

# 150. Implementation Record — Waitlist

Report:

```text
position
normalization
validation
unique behavior
repeat behavior
rate limit
external provider
migration/schema changes
```

---

# 151. Implementation Record — Advertising

Report:

```text
homepage inline ad:
homepage side rails:
file/action separation:
mobile behavior:
```

---

# 152. Implementation Record — Final Verification

Report:

```text
Starting Laravel:
Starting assertions:
Starting browser logic:

Final Laravel:
Final assertions:
Final browser logic:

Focused homepage Laravel:
Focused homepage browser:

Homepage route:
Homepage SEO:
Homepage structured data:
Sitemap:

PDF routing:
JPEG routing:
PNG routing:
WebP routing:
DOCX routing:

Unsupported:
Unknown:
Spoofed:

Replace:
Remove:

Homepage→tool:
Conversion target:
Merge first-file handoff:
JPG→PDF first-file handoff:

File persistence:
Premature upload:

Discovery:
Incomplete tools exposed:

Waitlist:
Waitlist/file state isolation:

Analytics privacy:
Filename analytics:
File hash analytics:
File content analytics:
Waitlist email analytics:

Inline ad:
Homepage rails:

375px empty:
375px selected:
390px empty:
390px selected:
768px:
1024px:
1280px:
1440px:
1920px:

Keyboard:
Accessibility:

Starting modules:
Final modules:

Starting CSS:
Final CSS:

Starting JS:
Final JS:

TypeScript:
Pint:
Production build:
Routes:
ToolRegistry:
FileActionResolver:

Browser visual QA:

New dependencies:
```

---

# 153. Acceptance Criteria

`UI-HOMEPAGE-001` is complete only when:

1. All previous UI implementation records are read.
2. Current homepage is audited before changes.
3. Current green baseline is confirmed.
4. Homepage remains primarily a functional tool.
5. Homepage does not become a brochure-first experience.
6. Short introduction remains above file workspace.
7. Giant marketing hero is not introduced.
8. File workspace remains above the fold under normal desktop conditions.
9. File workspace remains the primary homepage CTA.
10. Existing compact dropzone direction is preserved.
11. Large outer dropzone card is not restored.
12. Heavy upload-card shadow is not restored.
13. PDF local detection remains.
14. JPEG local detection remains.
15. PNG local detection remains.
16. WebP local detection remains.
17. DOCX routing remains.
18. Bounded inspection remains.
19. Spoof protection remains.
20. Unsupported handling remains safe.
21. Unknown handling remains safe.
22. Router remains registry-backed.
23. Resolver remains source of compatible actions.
24. ToolRegistry remains source of operational tools.
25. Frontend compatibility maps are not introduced.
26. Recommendation ordering remains deterministic.
27. Empty recommendation groups are not rendered.
28. Disabled tools are not recommended.
29. Incomplete tools are not recommended.
30. Same-format image conversion remains excluded.
31. Conversion target labels remain user-facing.
32. Multi-file first-file handoff remains supported as approved.
33. Merge PDF first-file handoff remains clear.
34. JPG-to-PDF first-file handoff remains clear.
35. DOCX is not expanded to unsupported Office formats.
36. Selected-file presentation is consistent.
37. Replace works.
38. Remove works.
39. Replace clears stale recommendations.
40. Remove clears stale recommendations.
41. Long filenames do not overflow page.
42. Handoff remains memory-only.
43. Files are not pre-uploaded.
44. Files are not stored in localStorage.
45. Files are not stored in sessionStorage.
46. Files are not stored in IndexedDB.
47. Files are not stored in URL.
48. Files are not stored in query parameters.
49. Files are not stored in Inertia props.
50. File contents are not stored in database.
51. Homepage→tool handoff works.
52. Conversion target handoff works.
53. Multi-file first-file handoff works.
54. Rapid action activation does not corrupt handoff.
55. Back navigation remains safe.
56. File-selection analytics remain structural.
57. Filenames remain excluded from analytics.
58. File hashes remain excluded from analytics.
59. File contents remain excluded from analytics.
60. EXIF/GPS remain excluded from analytics.
61. Inline advertisement remains.
62. Inline advertisement remains after file workspace.
63. Advertisement does not interrupt file→action flow.
64. Advertisement cannot be mistaken for tool action.
65. Homepage side-rail decision is explicit.
66. Homepage does not gain unnecessary side rails.
67. No popup ads are introduced.
68. No interstitial ads are introduced.
69. No fake download ads are introduced.
70. Trust/privacy content remains.
71. “Your file stays under your control.” section remains or is accurately refined.
72. Privacy claims accurately distinguish routing from processing.
73. Homepage does not falsely claim all processing is local.
74. Benefits remain concrete.
75. Unsupported hype claims are not introduced.
76. Waitlist remains after trust/privacy content.
77. Waitlist remains compact.
78. Waitlist email normalization remains.
79. Waitlist server validation remains.
80. Waitlist unique storage remains.
81. Repeat waitlist submission remains idempotent.
82. Waitlist rate limit remains five attempts/minute.
83. No external waitlist provider is introduced.
84. No unnecessary waitlist fields are introduced.
85. Waitlist success remains inline/controlled.
86. Waitlist errors remain controlled.
87. Waitlist does not expose backend internals.
88. Waitlist interaction does not unnecessarily destroy file state.
89. Secondary discovery is implemented deliberately.
90. Secondary discovery remains subordinate to file workspace.
91. Secondary discovery provides a path to non-file tools.
92. Old Popular Tools section is not restored.
93. Old Browse by Category section is not restored in its previous form.
94. Homepage PDF tool dump is not restored.
95. Homepage does not render all tools.
96. Category/tool discovery is compact.
97. Discovery uses operational tools/categories only.
98. Discovery does not expose incomplete roadmap tools.
99. Popularity claims are not invented.
100. Trending claims are not invented.
101. Usage claims are not invented.
102. Testimonials are not invented.
103. Ratings are not invented.
104. If tool shortcuts are used, they are registry-backed.
105. If tool shortcuts are used, they remain limited.
106. Homepage search is not added without justification.
107. Search decision is documented.
108. Supporting SEO content is useful rather than filler.
109. Homepage does not become a long SEO article.
110. SEO content reflects actual capabilities.
111. One H1 is present.
112. Heading hierarchy is logical.
113. Homepage title remains accurate.
114. Meta description remains accurate.
115. Canonical behavior remains correct.
116. Robots behavior remains correct.
117. Structured data remains accurate.
118. Fake Product/Review schema is not introduced.
119. Sitemap remains correct.
120. Header is not unnecessarily redesigned.
121. Footer is not unnecessarily redesigned.
122. Major categories remain discoverable.
123. Navigation is not duplicated excessively.
124. SiteContainer remains canonical.
125. Main content remains 1280px canonical width.
126. Main content does not stretch across ultra-wide viewport.
127. Mobile layout remains file-first.
128. Mobile dropzone remains usable.
129. Mobile selected file remains usable.
130. Mobile recommendations remain usable.
131. Mobile inline ad does not dominate workflow.
132. Mobile trust content remains readable.
133. Mobile discovery remains usable.
134. Mobile waitlist remains usable.
135. Tablet spacing remains controlled.
136. Desktop file workspace remains focal.
137. Ultra-wide layout remains contained.
138. Keyboard file selection works.
139. Keyboard Replace works.
140. Keyboard Remove works.
141. Keyboard recommendation selection works.
142. Discovery links are keyboard accessible.
143. Waitlist is keyboard accessible.
144. Focus remains visible.
145. File errors are accessible.
146. Waitlist errors are accessible.
147. Waitlist success is accessible.
148. Ads do not disrupt logical keyboard order.
149. Unnecessary animation is not introduced.
150. Auto-rotating carousel is not introduced.
151. Marquee is not introduced.
152. Animation dependency is not introduced.
153. Carousel dependency is not introduced.
154. Homepage state library is not introduced.
155. Stock imagery is not introduced unnecessarily.
156. Decorative illustrations are not introduced unnecessarily.
157. Existing icon library is reused.
158. File detection does not gain artificial delay.
159. Recommendation appearance avoids excessive layout shift.
160. Homepage component does not become a state god component.
161. File logic remains in file workspace architecture.
162. Discovery logic remains separated from file logic.
163. Waitlist remains isolated from file logic.
164. Server remains source of truth for tool metadata.
165. Homepage does not receive unnecessary internal registry data.
166. Internal processor metadata is not exposed.
167. Internal binary paths are not exposed.
168. Storage paths are not exposed.
169. Waitlist CSRF remains.
170. Waitlist rate limiting remains.
171. Waitlist unique constraint remains.
172. Waitlist schema is not unnecessarily expanded.
173. IP tracking is not added to waitlist.
174. User-agent tracking is not added to waitlist.
175. Authentication CTA is not introduced.
176. Pricing CTA is not introduced.
177. Premium labels are not introduced.
178. Subscription labels are not introduced.
179. Unsupported usage statistics are not introduced.
180. Empty homepage state remains complete.
181. Resolver-empty fallback is controlled.
182. Recommendation labels are user-facing.
183. Recommendation navigation uses canonical URLs.
184. Disabled recommendations are absent.
185. Supporting-content ads remain appropriately placed.
186. Footer spacing remains controlled.
187. Homepage route test passes.
188. Homepage SEO tests pass.
189. PDF router tests pass.
190. JPEG router tests pass.
191. PNG router tests pass.
192. WebP router tests pass.
193. DOCX router tests pass.
194. Unsupported-file tests pass.
195. Spoof tests pass.
196. Replace tests pass.
197. Remove tests pass.
198. Handoff tests pass.
199. Target-preselection tests pass.
200. Merge first-file handoff tests pass.
201. JPG-to-PDF first-file handoff tests pass.
202. Persistence/privacy tests pass.
203. Discovery tests pass.
204. Waitlist tests pass.
205. Waitlist/file-isolation tests pass where practical.
206. Analytics privacy tests pass.
207. Advertisement regressions pass.
208. Header/footer regressions pass where available.
209. 375px empty-state static verification is complete.
210. 375px selected-state static verification is complete.
211. 390px empty-state static verification is complete.
212. 390px selected-state static verification is complete.
213. 768px verification is complete.
214. 1024px verification is complete.
215. 1280px verification is complete.
216. 1440px verification is complete.
217. 1920px verification is complete.
218. No horizontal page overflow is introduced.
219. Full Laravel suite passes.
220. Full browser logic suite passes.
221. File workflow regressions pass.
222. PDF/Image migration regressions pass.
223. Non-file migration regressions pass.
224. TypeScript passes.
225. Pint passes.
226. Production build passes.
227. Routes pass.
228. Sitemap passes.
229. ToolRegistry verification passes.
230. FileActionResolver verification passes.
231. Starting bundle is documented.
232. Final bundle is documented.
233. Material unexplained bundle growth is investigated.
234. Browser visual QA status is reported truthfully.
235. No new substantial dependency is added without approval.
236. Implementation record is complete.

---

# 154. Do Not Do

Do NOT:

```text
rebuild the file router
rebuild FileActionResolver
rebuild ToolRegistry
create frontend compatibility maps
create another handoff system

pre-upload files
persist File objects
store Files in browser persistence
store Files in URLs
store Files in Inertia props

weaken signature detection
weaken spoof protection
guess unsupported formats

restore giant marketing hero
restore old Popular Tools section
restore old Browse by Category section unchanged
restore homepage PDF tool dump
render every tool on homepage

add fake popularity
add fake trending labels
add fake user counts
add fake processed-file counts
add fake testimonials
add fake ratings

add huge SEO article
keyword-stuff homepage

add unsupported Office formats
add incomplete tools
implement missing tools

add homepage search without justification

add auth CTA
add pricing CTA
add upgrade CTA
add premium labels
add free/pro labels

add popup ads
add interstitial ads
add fake download ads
place ad between file and recommendations

remove waitlist
move waitlist without reason
change waitlist persistence
change waitlist rate limit
add external email provider
add extra personal-data fields
store IP/user-agent for waitlist

claim all file processing is browser-local
claim files are never uploaded when server tools exist

add stock imagery
add decorative illustration system
add animation library
add carousel dependency
add state-management dependency

redesign global header
redesign global footer
change canonical SiteContainer
change 1280px width

break PDF/Image workflow
break non-file tool routes
break Start Again
break Change Action

rename public routes
change SEO unnecessarily

start UI-CATEGORIES-001 automatically
```

---

# 155. Implementation Order

Implement in this order:

```text
1. Read all five previous UI implementation records.
2. Run full Laravel baseline.
3. Run browser logic baseline.
4. Run TypeScript.
5. Run Pint.
6. Run production build.
7. Record starting tests and bundle.
8. Audit current homepage rendered structure.
9. Audit current mobile homepage.
10. Audit current desktop homepage.
11. Audit UniversalFileWorkspace.
12. Audit FileActionResolver data.
13. Audit homepage ads.
14. Audit trust/privacy content.
15. Audit waitlist.
16. Audit header/category discoverability.
17. Audit current homepage SEO.
18. Define final homepage section hierarchy.
19. Keep short introduction.
20. Preserve compact file workspace.
21. Refine empty state if needed.
22. Refine selected-file state if needed.
23. Refine recommendation presentation if needed.
24. Verify deterministic grouping.
25. Verify conversion labels.
26. Verify same-format exclusions.
27. Verify multi-file first-file actions.
28. Refine unsupported/unknown fallback if needed.
29. Preserve inline ad.
30. Make explicit homepage side-rail decision.
31. Refine trust/privacy section.
32. Verify privacy claims against actual architecture.
33. Preserve/refine waitlist presentation.
34. Keep waitlist backend unchanged.
35. Design compact secondary discovery.
36. Source discovery from canonical metadata.
37. Decide whether category-only discovery is sufficient.
38. If shortcuts are necessary, keep them small and registry-backed.
39. Explicitly decide against/for homepage search.
40. Add/refine concise supporting SEO content only if useful.
41. Verify heading hierarchy.
42. Verify metadata.
43. Verify structured data.
44. Verify sitemap.
45. Verify mobile layout.
46. Verify tablet layout.
47. Verify desktop layout.
48. Verify ultra-wide containment.
49. Verify accessibility.
50. Verify keyboard flow.
51. Verify file-router privacy.
52. Verify analytics privacy.
53. Verify waitlist/file state isolation.
54. Run homepage route tests.
55. Run PDF router tests.
56. Run JPEG router tests.
57. Run PNG router tests.
58. Run WebP router tests.
59. Run DOCX router tests.
60. Run unsupported/spoof tests.
61. Run Replace/Remove tests.
62. Run handoff tests.
63. Run target-preselection tests.
64. Run multi-file first-handoff tests.
65. Run persistence/privacy tests.
66. Run discovery tests.
67. Run waitlist tests.
68. Run analytics privacy tests.
69. Run ad regressions.
70. Run file workflow regressions.
71. Run PDF/Image migration regressions.
72. Run non-file migration regressions.
73. Verify 375px empty.
74. Verify 375px selected.
75. Verify 390px empty.
76. Verify 390px selected.
77. Verify 768px.
78. Verify 1024px.
79. Verify 1280px.
80. Verify 1440px.
81. Verify 1920px.
82. Run full Laravel suite.
83. Run full browser logic suite.
84. Run TypeScript.
85. Run Pint.
86. Run production build.
87. Record final bundle.
88. Verify routes.
89. Verify SEO.
90. Verify sitemap.
91. Verify ToolRegistry.
92. Verify FileActionResolver.
93. Run live browser QA if available.
94. Document before/after homepage structure.
95. Document discovery decision.
96. Document search decision.
97. Document advertising decision.
98. Document privacy verification.
99. Document waitlist verification.
100. Record final canonical baseline.
101. STOP.
```

---

# 156. Stop Condition

When all requirements and verification pass:

```text
STOP
```

Do not begin:

```text
UI-CATEGORIES-001
```

Final report must include:

```text
starting baseline
final baseline

homepage before structure
homepage after structure

primary file journey
secondary discovery journey

file workspace changes
recommendation changes
resolver changes
ToolRegistry changes
handoff changes

PDF
JPEG
PNG
WebP
DOCX
unsupported
spoofed

Merge first-file handoff
JPG-to-PDF first-file handoff

discovery approach
categories shown
tool shortcuts shown
search decision

trust/privacy
privacy claim verification

waitlist
waitlist backend changes
waitlist/file state isolation

homepage advertising
side-rail decision

SEO content
metadata
structured data
sitemap

analytics privacy
file persistence
premature upload

375px empty
375px selected
390px empty
390px selected
768px
1024px
1280px
1440px
1920px

keyboard
accessibility

starting modules
final modules
starting CSS
final CSS
starting JS
final JS

Laravel tests
Laravel assertions
browser logic tests
focused homepage tests

TypeScript
Pint
production build
routes
ToolRegistry
FileActionResolver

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

DONE
UI-FILE-WORKFLOW-001
Unified File Processing Journey

DONE
UI-TOOLS-MIGRATION-001
Migrate Existing PDF & Image Tools

DONE
UI-NONFILE-TOOLS-001
Migrate Text, Developer & Generator Tools

CURRENT
UI-HOMEPAGE-001
Homepage Discovery & Conversion Refinement

NEXT
UI-CATEGORIES-001
Category & Tool Discovery Refinement

THEN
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
