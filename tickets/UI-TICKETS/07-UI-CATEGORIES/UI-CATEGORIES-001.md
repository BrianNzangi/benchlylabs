# UI-CATEGORIES-001 — Category & Tool Discovery Refinement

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

DONE
UI-HOMEPAGE-001
```

This ticket completes the public category/discovery layer for Benchly Labs.

Target category routes:

```text
/pdf
/image
/text
/developer
/generators
```

Do not redesign individual tool workspaces.

Do not rebuild the homepage.

---

# 1. Objective

Refine every public category page into a consistent, useful tool-discovery experience.

A category page should answer:

```text
What tools are available here?
What does each tool do?
Which tool should I choose?
How do I get started?
```

without becoming:

```text
a dashboard
a giant card grid
a marketing landing page
a search engine
```

Target journey:

```text
Category Page
    ↓
Understand Category
    ↓
Scan Available Tools
    ↓
Choose Tool
    ↓
Tool Page
```

The category pages should become the canonical directory surfaces for Benchly Labs.

---

# 2. Starting Baseline

Canonical baseline after `UI-HOMEPAGE-001`:

```text
Laravel:
413 tests
2,668 assertions

Browser logic:
154 / 154

Focused homepage/public:
13 tests
154 assertions

TypeScript:
passed

Pint:
passed

Production build:
passed

Modules:
2,598

JavaScript:
817.38 kB

New dependencies:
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

Also record current:

```text
modules
CSS
JavaScript
```

If the repository has advanced:

```text
use the latest green baseline
```

If an unexplained failure exists:

```text
STOP
```

and diagnose before category work.

---

# 3. Read Previous UI Implementation Records

Read:

```text
tickets/UI-TICKETS/01-UI-FOUNDATION/UI-FOUNDATION-001-IMPLEMENTATION.md

tickets/UI-TICKETS/02-UI-FILE-ROUTER/UI-FILE-ROUTER-001-IMPLEMENTATION.md

tickets/UI-TICKETS/03-UI-FILE-WORKFLOW/UI-FILE-WORKFLOW-001-IMPLEMENTATION.md

tickets/UI-TICKETS/04-UI-TOOLS-MIGRATION/UI-TOOLS-MIGRATION-001-IMPLEMENTATION.md

tickets/UI-TICKETS/05-UI-NONFILE-TOOLS/UI-NONFILE-TOOLS-001-IMPLEMENTATION.md

tickets/UI-TICKETS/06-UI-HOMEPAGE/UI-HOMEPAGE-001-IMPLEMENTATION.md
```

Understand current:

```text
SiteContainer
category pages
ToolRegistry
tool metadata
enabled/disabled behavior
featured behavior
ToolPageShell
advertising
homepage discovery
SEO
sitemap
related tools
```

Do not recreate systems already established.

---

# 4. Audit Existing Category Pages First

Before modifying anything, document the current rendered structure of:

```text
/pdf
/image
/text
/developer
/generators
```

For each page record:

```text
title
description
breadcrumb
tool presentation
tool count
ordering
featured treatment
advertisement placement
supporting content
cross-category navigation
SEO
mobile behavior
desktop behavior
```

Include the audit in the implementation record.

---

# 5. Tool Inventory Audit

Record every operational tool currently visible by category.

Repository/ToolRegistry is authoritative.

Expected broad state:

```text
PDF:
15 operational tools

Image:
4 operational tools

Text:
4 operational tools

Developer:
4 operational tools

Generators:
3 operational tools
```

Verify actual counts.

Do not hardcode these counts into UI unless they are derived from canonical data.

---

# 6. Incomplete Tools

Known deferred roadmap tools include:

```text
Image Metadata Viewer
Find & Replace
JWT Decoder
Random String Generator
Lorem Ipsum Generator
```

Audit actual repository state.

If still incomplete/disabled:

```text
DO NOT DISPLAY
DO NOT IMPLEMENT
DO NOT SHOW "COMING SOON"
```

This ticket is not a roadmap page.

---

# 7. Category Pages Are Canonical Directories

The homepage intentionally avoids dumping all tools.

Therefore category pages should now own:

```text
complete operational tool discovery
```

for their category.

Every enabled public tool should be reasonably discoverable from its category page.

---

# 8. Server Source of Truth

Tool lists must come from:

```text
ToolRegistry
```

or the existing server-side category source.

Do not create:

```text
pdfTools = [...]
imageTools = [...]
developerTools = [...]
```

inside React.

---

# 9. Category Data Payload

Send only safe public metadata needed for discovery.

Examples:

```text
name
slug
URL
description
category
featured
processing mode if user-facing
input/output hints if already public
icon identifier if canonical
```

Do not expose:

```text
processor class
binary path
storage path
internal timeout implementation
capability internals
private feature flags
```

---

# 10. Shared Category Architecture

All five pages should use one shared category-page architecture.

Conceptually:

```text
CategoryPage
├── Breadcrumb
├── CategoryHeader
├── CategoryToolDiscovery
├── CategoryAd
├── CategorySupportingContent
├── OtherCategories
└── Footer
```

Do not blindly create these exact components if current abstractions already cover them.

---

# 11. Avoid Category-Specific Page Duplication

Do not maintain five substantially duplicated page components.

Prefer:

```text
one category page
+
registry-driven content
+
small category-specific metadata
```

where current architecture supports it.

---

# 12. Category Header

Each page should begin with:

```text
Breadcrumb

Category Name

Short useful description
```

Examples of established direction:

```text
PDF Tools

Simple tools for editing, converting and managing PDF files.
```

Equivalent category descriptions should be concise and functional.

---

# 13. Category H1

Each category page should have exactly one H1.

Examples:

```text
PDF Tools
Image Tools
Text Tools
Developer Tools
Generators
```

Use current canonical naming.

---

# 14. Category Description

Descriptions should explain actual utility.

Avoid:

```text
Discover our amazing collection...
Powerful cutting-edge...
Revolutionize your workflow...
```

Keep copy practical.

---

# 15. No Giant Category Hero

Do not introduce:

```text
large hero artwork
giant headline
huge empty whitespace
marketing CTA banner
animated illustration
gradient hero
```

The tool directory is the primary content.

---

# 16. Tool Discovery Surface

Each operational tool should have enough information to distinguish it from adjacent tools.

Minimum useful information:

```text
tool name
short description
clear navigation target
```

Optional:

```text
small icon
input/output hint
browser/private processing indicator
```

only if genuinely useful.

---

# 17. Preferred Tool Presentation

Use a clean responsive:

```text
list
compact cards
or hybrid
```

based on the existing design system.

Avoid oversized cards where:

```text
3 tools consume an entire desktop viewport
```

Users should be able to scan the category quickly.

---

# 18. Tool Card Density

Cards should not become mini landing pages.

Avoid per-card:

```text
multiple paragraphs
large illustrations
large buttons
badges everywhere
feature lists
```

A category page is for selection.

---

# 19. Entire Tool Item Navigation

Where practical, the whole tool item/card should be clickable.

Ensure nested interactive controls do not create invalid interaction patterns.

---

# 20. Tool CTA

Avoid repeating:

```text
Open Tool
Use Tool
Try Tool
```

on every card if the card itself clearly navigates.

A subtle directional affordance/icon is sufficient.

---

# 21. Tool Descriptions

Descriptions must come from canonical public metadata where possible.

Do not maintain separate category-page descriptions that can drift from:

```text
tool page
SEO
ToolRegistry
```

---

# 22. Tool Ordering

Ordering must be deterministic and server/registry-backed.

Do not rely on:

```text
object iteration accident
alphabetical frontend sort
hardcoded React arrays
random order
```

unless alphabetical order is explicitly canonical.

---

# 23. Featured Tools

Audit current `featured` metadata.

Do not automatically create a large:

```text
Featured Tools
```

section.

If featured metadata materially helps discovery:

```text
use restrained emphasis
```

without duplicating tools.

A tool should not appear once under Featured and again under All Tools unless there is a strong UX reason.

---

# 24. No Fake Popularity

Do not label tools:

```text
Popular
Trending
Most Used
Top
```

unless backed by actual usage data.

`featured` is acceptable when it is explicit product configuration.

---

# 25. Tool Grouping

PDF has enough tools that meaningful grouping may improve discovery.

Evaluate grouping for PDF.

Potential conceptual groups:

```text
Organize
Convert
Optimize
Security
```

Exact grouping must come from canonical metadata or a justified registry enhancement.

Do not hardcode category group membership into the React page.

---

# 26. PDF Grouping

Expected PDF tools span:

```text
Merge
Split
Rotate
Delete Pages
Extract Pages
Reorder Pages
Add Page Numbers

PDF to JPG
JPG to PDF
PDF to Word
Word to PDF

Compress
OCR

Protect
Unlock
```

A flat 15-item grid may be less useful than grouped discovery.

Audit current registry metadata before deciding.

---

# 27. Group Metadata

If ToolRegistry already has sufficient:

```text
operation
capability
recommendation group
```

reuse it.

If a small public:

```text
discoveryGroup
```

metadata field is genuinely required:

```text
add it server-side
```

with clear scope.

Do not build a frontend grouping map.

---

# 28. PDF Group Names

If grouping is implemented, keep names user-facing.

Preferred conceptual vocabulary:

```text
Organize
Convert
Optimize
Security
```

Do not use internal names like:

```text
mutation
transform
document_pipeline
```

---

# 29. Image Category

With approximately four operational tools:

```text
Compress Image
Resize Image
Convert Image
Crop Image
```

a simple flat discovery surface is likely sufficient.

Do not create unnecessary subcategories.

---

# 30. Text Category

With approximately four operational tools:

```text
Word Counter
Case Converter
Text Diff
Remove Duplicate Lines
```

a flat surface is likely sufficient.

Do not invent grouping for symmetry.

---

# 31. Developer Category

With approximately four operational tools:

```text
JSON Formatter
JSON Validator
Base64
Unix Timestamp
```

a flat surface is likely sufficient.

---

# 32. Generator Category

With approximately three operational tools:

```text
QR Code
UUID
Password
```

a flat surface is likely sufficient.

---

# 33. Search Decision

Do not add category search automatically.

At current counts:

```text
PDF ≈ 15
other categories ≈ 3–4
```

search may not yet improve UX.

Explicitly evaluate it.

Preferred current decision:

```text
No category search yet
```

unless repository/tool growth now justifies it.

Document the decision.

---

# 34. Filters Decision

Do not add generic:

```text
All
Free
Popular
New
Browser
Server
```

filters simply because directory pages often have filters.

At current tool counts they likely add unnecessary UI.

---

# 35. PDF Group Navigation

If PDF grouping is implemented and useful, lightweight anchors may be acceptable:

```text
Organize
Convert
Optimize
Security
```

but only if they improve scanning.

Do not create a sticky subnavigation for 15 tools unless justified.

---

# 36. Processing Indicators

Evaluate whether users benefit from seeing:

```text
Runs in your browser
```

for browser-only tools.

This is particularly relevant for:

```text
Text
Developer
Generators
```

But avoid badge clutter.

---

# 37. Privacy Indicator Rule

If processing indicators are shown:

```text
Browser
Private processing
```

must be accurate.

Do not label server-processed PDF/Image tools:

```text
Browser only
```

---

# 38. Preferred Privacy Communication

Rather than adding a badge to every tool card, consider category-level copy.

Examples:

Text/Developer/Generators:

```text
These tools run directly in your browser.
```

PDF/Image:

```text
Files are handled according to each tool's processing requirements and temporary-file policy.
```

Use only accurate claims.

---

# 39. Advertisement Placement

Category pages retain:

```text
category-inline
```

or current equivalent.

Ad should not split a tightly related tool group awkwardly.

Preferred:

```text
Category Header

Tool Discovery

Ad

Supporting Content
```

or a deliberate midpoint only if the directory is long.

---

# 40. PDF Ad Placement

Because PDF has the largest inventory, one inline ad may be placed between meaningful discovery sections if the existing advertising architecture supports it.

Do not:

```text
insert an ad after every group
insert ads between every few tools
```

---

# 41. Smaller Categories

For Image/Text/Developer/Generators, avoid placing an ad in the middle of 3–4 tool cards if that harms scanning.

Prefer after the primary directory.

---

# 42. Ad Safety

Advertisements must never look like:

```text
tool cards
tool buttons
navigation cards
```

Keep:

```text
Advertisement
```

distinction clear.

---

# 43. Category Side Rails

Do not add side rails automatically.

Audit current category-page advertising.

If the existing shared architecture already uses them appropriately:

```text
preserve
```

Otherwise:

```text
keep category-inline only
```

Document the decision.

---

# 44. Cross-Category Discovery

After the primary category content, provide a compact way to navigate to other categories.

Example:

```text
Explore more tools

Image
Text
Developer
Generators
```

Exclude the current category.

---

# 45. Cross-Category Purpose

This section should help a user who:

```text
landed on /pdf
but actually needs an image/text/developer/generator utility
```

It should not duplicate the entire header/footer.

---

# 46. Cross-Category Data

Use canonical category metadata.

Do not create five separate page-specific arrays.

---

# 47. Homepage Relationship

Category pages should complement the homepage.

Homepage:

```text
fast entry + compact discovery
```

Category:

```text
complete category inventory
```

Tool page:

```text
perform one operation
```

Maintain this separation.

---

# 48. Supporting Content

Each category may include concise supporting content where it genuinely helps.

Potential content:

```text
what the category is for
privacy/processing explanation
common use cases
supported formats where relevant
```

Do not add filler.

---

# 49. PDF Supporting Content

Useful topics may include:

```text
organizing PDFs
converting PDFs
compressing/OCR
protecting/unlocking
temporary processing
```

Keep concise.

---

# 50. Image Supporting Content

Useful topics may include:

```text
compression
resizing
format conversion
cropping
supported JPG/PNG/WebP behavior
```

Do not claim unsupported:

```text
GIF
AVIF
HEIC
TIFF
SVG
```

---

# 51. Text Supporting Content

Useful topics:

```text
counting
comparison
transformation
deduplication
browser-local processing
```

---

# 52. Developer Supporting Content

Useful topics:

```text
JSON
Base64
timestamps
browser-local processing
```

Do not mention JWT Decoder as available if incomplete.

---

# 53. Generator Supporting Content

Useful topics:

```text
QR codes
UUIDs
password generation
Web Crypto where relevant
browser-local generation
```

Do not mention incomplete Random String/Lorem tools as available.

---

# 54. SEO Content

Supporting content must serve users first.

Do not create:

```text
"Best Free Online PDF Tools 2026" keyword block
```

unless that is genuinely the page's intended content.

---

# 55. Category Metadata

Audit:

```text
title
meta description
canonical
Open Graph
robots
```

for all five routes.

---

# 56. Metadata Uniqueness

Each category page should have unique:

```text
title
description
canonical URL
```

Do not reuse PDF metadata across categories.

---

# 57. Canonical URLs

Verify:

```text
/pdf
/image
/text
/developer
/generators
```

canonicalize correctly.

Do not introduce trailing-slash inconsistencies.

---

# 58. Sitemap

All public category routes should remain in sitemap.

Do not add disabled tool URLs.

---

# 59. Structured Data

Audit existing structured data.

Do not invent:

```text
ratings
reviews
offers
pricing
```

schema.

If breadcrumb schema exists:

```text
preserve it
```

---

# 60. Breadcrumbs

Use the shared breadcrumb component.

Typical:

```text
Home / PDF
Home / Image
Home / Text
Home / Developer
Home / Generators
```

Do not hardcode visually inconsistent breadcrumbs.

---

# 61. Category Icons

If icons are used:

```text
reuse Lucide
```

Do not add a new icon dependency.

Icons should not dominate cards.

---

# 62. Tool Icons

Do not require a unique custom illustration for every tool.

Small semantic icons are enough where useful.

Text labels remain primary.

---

# 63. Card Styling

Use established UI foundation:

```text
restrained border
restrained radius
minimal/no shadow
clear hover/focus
consistent spacing
```

Avoid:

```text
giant rounded cards
glassmorphism
heavy gradients
floating panels
```

---

# 64. Hover

Desktop hover should indicate interactivity without large motion.

Do not shift cards several pixels or scale aggressively.

---

# 65. Focus

Keyboard focus must be at least as obvious as hover.

---

# 66. Tool Card Accessibility

Each tool item must have a meaningful accessible name.

Do not create duplicate nested links.

---

# 67. Description Accessibility

Description text should remain associated naturally with the tool link/card.

---

# 68. Mobile

At:

```text
375px
390px
```

category page should remain:

```text
Breadcrumb
Header
Tool Directory
Ad
Supporting Content
Other Categories
Footer
```

depending on final ordering.

No horizontal overflow.

---

# 69. Mobile Tool Cards

Prefer:

```text
single column
```

unless a compact two-column pattern remains highly readable.

Tool names/descriptions must not be squeezed.

---

# 70. Tablet

At:

```text
768px
1024px
```

tool directory may use:

```text
2 columns
```

where appropriate.

PDF groups should remain visually distinct.

---

# 71. Desktop

At:

```text
1280px
1440px
1920px
```

directory should be easy to scan without excessively wide text.

---

# 72. Canonical Container

Preserve:

```text
SiteContainer
1280px
```

Do not stretch category content to viewport width.

---

# 73. Long Tool Names

Verify long names such as:

```text
Remove Duplicate Lines
Unix Timestamp Converter
Reorder PDF Pages
```

do not cause layout issues.

---

# 74. Description Length

Tool descriptions should remain concise.

If canonical descriptions vary significantly in length:

```text
do not truncate important meaning just to force equal card heights
```

but avoid unnecessary visual instability.

---

# 75. Empty Category

Build a safe empty state even though current categories have tools.

If registry returns no enabled tools:

```text
No tools are available in this category right now.
```

Do not crash.

Do not render an empty grid.

---

# 76. Disabled Tool

Disabled tool must disappear from public category discovery unless existing product policy explicitly shows maintenance state.

Current preferred behavior:

```text
do not show
```

---

# 77. Maintenance State

Do not introduce maintenance badges/system during this ticket.

---

# 78. Featured State

If `featured` is used visually:

```text
do not equate it with popularity
```

It means product-selected emphasis only.

---

# 79. Category Counts

Avoid prominent:

```text
15 tools
4 tools
```

counts unless they add useful context.

If shown, derive them dynamically.

Do not hardcode.

---

# 80. File-First Entry from Categories

Evaluate whether PDF/Image category pages benefit from a compact file-selection entry.

Do NOT automatically embed the full homepage universal router.

Preferred scope:

```text
category pages remain directories
```

because tool pages already handle files.

If a compact file-first affordance is already present:

```text
audit before removing
```

Do not duplicate the homepage architecture unnecessarily.

---

# 81. Text/Developer/Generator Categories

Do not add file upload UI to these categories.

---

# 82. Search Query Parameters

Since category search is not expected, do not introduce:

```text
?q=
?filter=
?sort=
```

without need.

---

# 83. Sorting

Do not add user-controlled sorting.

Registry order should remain canonical.

---

# 84. Pagination

Do not paginate 3–15 tools.

---

# 85. Lazy Loading

Do not add complex lazy-loading architecture for small tool lists.

---

# 86. Analytics

Category analytics may safely track:

```text
category viewed
tool selected
tool slug
category
discovery group
```

Do not track unnecessary identifying information.

---

# 87. Category Click Analytics

If existing analytics support tool navigation events:

```text
reuse them
```

Do not introduce duplicate event systems.

---

# 88. No Content Analytics

Category pages do not need file/text content analytics.

Do not expand analytics scope.

---

# 89. Navigation Integrity

Every category tool link must point to its canonical route.

Do not reconstruct URLs if canonical route metadata exists.

---

# 90. Tool Registry Integrity

Verify each operational tool has:

```text
category
name
slug
description
URL
enabled state
ordering
```

and any new discovery metadata if required.

---

# 91. Registry Changes

Registry changes should be minimal.

Acceptable example:

```text
discoveryGroup
```

for PDF grouping if current metadata cannot safely express it.

Do not turn ToolRegistry into a CMS.

---

# 92. CMS Deferred

Editable category copy/tool ordering belongs to later CMS/admin work if desired.

Do not build database-backed category management now.

---

# 93. Auth Deferred

No category feature should require:

```text
login
account
subscription
```

---

# 94. Pricing Deferred

Do not add:

```text
Free
Pro
Premium
Upgrade
```

badges.

---

# 95. Processing Limits

Do not put every processing limit on category cards.

Detailed limits belong on tool pages.

---

# 96. Input/Output Hints

If useful, compact hints may appear:

```text
PDF → JPG
JPG / PNG / WebP
Text
JSON
```

but avoid badge overload.

---

# 97. User-Facing Processing Mode

If displayed, use understandable language.

Prefer:

```text
Runs in your browser
```

over:

```text
processing_mode=browser
```

---

# 98. Privacy

Text/Developer/Generator category-level privacy copy can truthfully say browser processing remains local.

Do not overgeneralize this statement to PDF/Image.

---

# 99. PDF/Image Privacy

Use accurate category wording.

Do not imply:

```text
all PDF/Image processing stays in browser
```

because server processing exists.

---

# 100. Existing Tool Privacy

Do not change individual tool privacy behavior.

---

# 101. Existing Tool UI

Do not change individual tool configuration/results during this ticket unless fixing a regression caused by category navigation.

---

# 102. Homepage

Do not change homepage discovery unless necessary to keep category navigation consistent.

Any homepage change must be minimal and documented.

---

# 103. Header

Do not redesign header.

---

# 104. Footer

Do not redesign footer.

---

# 105. Waitlist

Do not alter waitlist.

Run regression tests because shared public layout may be touched.

---

# 106. Advertising Infrastructure

Do not change:

```text
config/advertising.php
provider abstraction
publisher IDs
```

unless a genuine category placement bug exists.

---

# 107. No New Dependencies

Expected:

```text
NO NEW DEPENDENCIES
```

If a substantial dependency appears necessary:

```text
STOP
```

Report:

```text
package
version
purpose
why existing stack is insufficient
bundle impact
maintenance status
security implications
alternatives
```

Wait for approval.

---

# 108. Performance

Category pages are mostly static metadata.

They should remain lightweight.

Do not add:

```text
large client state
heavy filtering library
search library
animation library
virtualization library
```

---

# 109. Bundle Baseline

Record starting:

```text
modules
CSS
JS
```

Known prior build:

```text
Modules:
2,598

JavaScript:
817.38 kB
```

Record actual CSS from the current build rather than assuming the previous value.

---

# 110. Server Rendering / Inertia

Preserve current Laravel/Inertia architecture.

Do not introduce client-side routing architecture.

---

# 111. Tests — Baseline

Run and record:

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

---

# 112. Tests — Category Routes

Verify:

```text
GET /pdf
GET /image
GET /text
GET /developer
GET /generators
```

all return correct public category pages.

---

# 113. Tests — Category Identity

For each route verify:

```text
correct category
correct H1/title data
correct description
correct tools
```

---

# 114. Tests — Tool Inventory

Verify exact enabled operational inventory by category.

Do not merely test:

```text
count > 0
```

Include meaningful registry assertions.

---

# 115. Tests — Disabled Tools

Verify disabled/incomplete tools do not appear.

At minimum audit:

```text
Image Metadata Viewer
Find & Replace
JWT Decoder
Random String
Lorem Ipsum
```

according to actual repository state.

---

# 116. Tests — Canonical URLs

Verify tool links use correct canonical routes.

---

# 117. Tests — Ordering

Verify deterministic tool ordering.

If PDF grouping is implemented:

```text
group order
tool order within groups
```

must be deterministic.

---

# 118. Tests — No Duplicate Tools

If grouping/featured treatment exists:

```text
same tool must not accidentally render twice
```

unless duplication is explicitly intentional and justified.

Preferred:

```text
one appearance
```

---

# 119. Tests — PDF

Verify all operational PDF tools appear exactly as intended.

Expected audit list:

```text
Merge PDF
Split PDF
Rotate PDF
Delete Pages
Extract Pages
Protect PDF
Unlock PDF
PDF to JPG
JPG to PDF
Compress PDF
OCR PDF
PDF to Word
Word to PDF
Reorder PDF Pages
Add Page Numbers
```

Use actual registry.

---

# 120. Tests — Image

Expected:

```text
Compress Image
Resize Image
Convert Image
Crop Image
```

Use actual registry.

---

# 121. Tests — Text

Expected:

```text
Word Counter
Case Converter
Text Diff
Remove Duplicate Lines
```

Use actual registry.

---

# 122. Tests — Developer

Expected:

```text
JSON Formatter
JSON Validator
Base64
Unix Timestamp
```

Use actual registry.

---

# 123. Tests — Generators

Expected:

```text
QR Code
UUID
Password
```

Use actual registry.

---

# 124. Tests — Empty State

Create a focused test for category page behavior when no enabled tools are provided if architecture makes this practical.

---

# 125. Tests — Metadata

Verify unique category:

```text
title
description
canonical
```

for all five pages.

---

# 126. Tests — Sitemap

Verify all category routes remain present.

Verify disabled tools remain absent.

---

# 127. Tests — Breadcrumb

Verify correct category breadcrumb data.

---

# 128. Tests — Cross-Category Navigation

Verify:

```text
other categories present
current category excluded
URLs correct
```

if this section is implemented.

---

# 129. Tests — Advertising

Verify category ad placement remains correct.

Do not rely only on snapshots if structural assertions are possible.

---

# 130. Tests — Privacy Copy

Verify browser-only category privacy messaging is not accidentally used on PDF/Image.

---

# 131. Tests — Analytics

Verify safe category/tool-selection metadata only.

No content-bearing analytics introduced.

---

# 132. Tests — Responsive Static Review

Verify source/layout behavior for:

```text
375px
390px
768px
1024px
1280px
1440px
1920px
```

At minimum inspect:

```text
PDF
Text
Developer
Generators
```

and Image if its layout differs.

---

# 133. Tests — Mobile PDF

PDF is the highest-density page.

Verify:

```text
group headings if present
15 tool items
long names
descriptions
advertisement
supporting content
other categories
```

remain usable.

---

# 134. Tests — Mobile Smaller Category

Verify at least one 3–4 tool category.

No excessive empty space.

---

# 135. Tests — Keyboard

Verify:

```text
breadcrumbs
tool links/cards
cross-category links
```

are keyboard accessible with visible focus.

---

# 136. Tests — Heading Hierarchy

Verify:

```text
one H1
logical H2/H3 structure
```

especially if PDF groups are introduced.

---

# 137. Tests — Full Regression

Run:

```text
full Laravel suite
full browser logic suite

homepage regressions
file-router regressions
file-workflow regressions
PDF/Image migration regressions
non-file migration regressions
waitlist regressions
```

---

# 138. Tests — Build

Run:

```text
TypeScript
Pint
production build
routes
sitemap
SEO verification
ToolRegistry verification
```

---

# 139. Browser Visual QA

If the environment still exposes no browser surface:

```text
Browser visual QA:
pending
```

Do not claim live viewport verification.

Report static responsive review separately.

---

# 140. Documentation

Create:

```text
tickets/UI-TICKETS/07-UI-CATEGORIES/UI-CATEGORIES-001.md
```

Create:

```text
tickets/UI-TICKETS/07-UI-CATEGORIES/UI-CATEGORIES-001-IMPLEMENTATION.md
```

Follow actual repository conventions if necessary.

---

# 141. Implementation Record — Before Audit

Include a table:

```text
Category
Route
Operational Tools
Current Layout
Current Grouping
Current Ad Placement
Current Supporting Content
Current SEO State
```

---

# 142. Implementation Record — Final Inventory

Include:

```text
Category
Operational Count
Tools
Excluded Tools
Grouping
Ordering Source
```

---

# 143. Implementation Record — Architecture

Document:

```text
shared category components reused
shared category components added
registry changes
new public metadata
grouping implementation
cross-category navigation source
```

---

# 144. Implementation Record — Decisions

Explicitly document:

```text
PDF grouping:
Search:
Filters:
Sorting:
Pagination:
Featured treatment:
Processing/privacy indicators:
Category side rails:
File-first category entry:
Cross-category discovery:
```

For each:

```text
implemented / not implemented
reason
```

---

# 145. Implementation Record — Privacy

Report:

```text
Text browser-only claim:
Developer browser-only claim:
Generator browser-only claim:
PDF browser-only claim:
Image browser-only claim:
```

Expected:

```text
Text:
accurate if used

Developer:
accurate if used

Generators:
accurate if used

PDF:
must NOT claim universal browser-only processing

Image:
must NOT claim universal browser-only processing
```

---

# 146. Implementation Record — Final Verification

Report:

```text
Starting Laravel:
Starting assertions:
Starting browser logic:

Final Laravel:
Final assertions:
Final browser logic:

Focused category Laravel:
Focused category browser:

PDF route:
PDF tool count:
PDF grouping:
PDF ordering:

Image route:
Image tool count:

Text route:
Text tool count:

Developer route:
Developer tool count:

Generators route:
Generator tool count:

Incomplete tools exposed:

Search:
Filters:
Sorting:
Pagination:

Cross-category discovery:
Current category exclusion:

Category ads:
Category side rails:

PDF privacy:
Image privacy:
Text privacy:
Developer privacy:
Generator privacy:

PDF SEO:
Image SEO:
Text SEO:
Developer SEO:
Generator SEO:

Sitemap:
Breadcrumbs:
Tool canonical URLs:

375px:
390px:
768px:
1024px:
1280px:
1440px:
1920px:

Keyboard:
Accessibility:
Heading hierarchy:

Homepage regression:
File router regression:
File workflow regression:
File tool regression:
Non-file regression:
Waitlist regression:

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

Browser visual QA:

New dependencies:
```

---

# 147. Acceptance Criteria

`UI-CATEGORIES-001` is complete only when:

1. All previous UI implementation records are read.
2. Current green baseline is confirmed.
3. All five category pages are audited before implementation.
4. Operational tool inventory is audited from ToolRegistry.
5. PDF category inventory is correct.
6. Image category inventory is correct.
7. Text category inventory is correct.
8. Developer category inventory is correct.
9. Generator category inventory is correct.
10. Incomplete tools are identified.
11. Incomplete tools are not displayed.
12. Incomplete tools are not implemented.
13. Incomplete tools are not shown as Coming Soon.
14. Category pages remain canonical directories.
15. Every enabled public tool is discoverable from its category.
16. Tool lists remain server/registry-backed.
17. Frontend tool inventory arrays are not introduced.
18. Public category payload remains minimal.
19. Processor internals are not exposed.
20. Storage internals are not exposed.
21. Capability internals are not exposed.
22. Shared category architecture is used.
23. Five duplicated category implementations are avoided.
24. Each category has a breadcrumb.
25. Each category has exactly one H1.
26. Category title is correct.
27. Category description is concise and functional.
28. Giant category heroes are not introduced.
29. Category illustrations are not introduced unnecessarily.
30. Tool directory remains primary content.
31. Each tool has a name.
32. Each tool has a useful short description.
33. Each tool has a canonical navigation target.
34. Tool cards/items remain compact.
35. Tool cards do not become mini landing pages.
36. Tool navigation is clear.
37. Tool descriptions use canonical metadata where possible.
38. Tool ordering is deterministic.
39. Frontend accidental alphabetical sorting is not introduced.
40. Fake popularity is not introduced.
41. Fake trending labels are not introduced.
42. Featured is not presented as popularity.
43. Featured treatment does not unnecessarily duplicate tools.
44. PDF grouping is explicitly evaluated.
45. PDF grouping decision is documented.
46. PDF grouping, if implemented, is registry/server-backed.
47. PDF grouping is not hardcoded in React.
48. PDF group names are user-facing.
49. PDF group order is deterministic.
50. PDF tool order within groups is deterministic.
51. Image remains simple unless grouping is genuinely useful.
52. Text remains simple unless grouping is genuinely useful.
53. Developer remains simple unless grouping is genuinely useful.
54. Generators remain simple unless grouping is genuinely useful.
55. Search is explicitly evaluated.
56. Search decision is documented.
57. Search is not added without justification.
58. Filters are not added without justification.
59. Free/Pro filter is not introduced.
60. Popular filter is not introduced.
61. Browser/server filter is not introduced unnecessarily.
62. User sorting is not introduced unnecessarily.
63. Pagination is not introduced.
64. Complex lazy loading is not introduced.
65. PDF anchor navigation is only added if useful.
66. Processing indicators are explicitly evaluated.
67. Privacy indicators are accurate if shown.
68. Browser-only claims are accurate.
69. PDF is not falsely labelled browser-only.
70. Image is not falsely labelled browser-only.
71. Text browser-local processing remains accurately represented.
72. Developer browser-local processing remains accurately represented.
73. Generator browser-local processing remains accurately represented.
74. Category advertisement placement is deliberate.
75. Ads do not masquerade as tools.
76. Ads do not unnecessarily split small tool directories.
77. PDF is not overloaded with repeated ads.
78. Category side-rail decision is explicit.
79. Side rails are not added merely for symmetry.
80. Cross-category discovery is implemented deliberately.
81. Current category is excluded from cross-category links.
82. Cross-category links use canonical routes.
83. Cross-category metadata is canonical.
84. Cross-category section does not become another full directory.
85. Homepage/category/tool responsibilities remain distinct.
86. Supporting content is useful.
87. Supporting content is not filler.
88. PDF content reflects actual capabilities.
89. Image content reflects actual supported formats.
90. Text content reflects actual tools.
91. Developer content does not advertise JWT if unavailable.
92. Generator content does not advertise deferred generators.
93. SEO content is not keyword stuffing.
94. Each category has unique title metadata.
95. Each category has unique description metadata.
96. Each category canonical is correct.
97. Category robots behavior remains correct.
98. Category routes remain in sitemap.
99. Disabled tools remain absent from sitemap.
100. Fake ratings schema is not introduced.
101. Fake review schema is not introduced.
102. Fake pricing schema is not introduced.
103. Breadcrumb schema is preserved if existing.
104. Shared breadcrumbs are used.
105. New icon dependency is not introduced.
106. Lucide is reused where icons are useful.
107. Custom illustration infrastructure is not introduced.
108. Card styling follows UI foundation.
109. Heavy gradients are not introduced.
110. Glassmorphism is not introduced.
111. Giant radii are not introduced.
112. Heavy shadows are not introduced.
113. Hover state remains restrained.
114. Focus state is clear.
115. Tool links have meaningful accessible names.
116. Invalid nested interactive elements are avoided.
117. Tool descriptions remain readable.
118. Mobile category pages are single-column or equivalently readable.
119. Mobile PDF directory remains scannable.
120. Mobile smaller categories avoid excessive whitespace.
121. Tablet layouts remain balanced.
122. Desktop directories remain scannable.
123. SiteContainer remains 1280px.
124. Ultra-wide content remains contained.
125. Long tool names do not break layout.
126. Long descriptions do not break layout.
127. Empty category has a safe state.
128. Empty category does not render an empty grid.
129. Disabled tools do not appear publicly.
130. Maintenance system is not introduced.
131. Tool counts, if shown, are dynamic.
132. Full homepage file router is not unnecessarily embedded into categories.
133. Text category has no file upload.
134. Developer category has no file upload.
135. Generator category has no file upload.
136. Search query parameters are not introduced unnecessarily.
137. Filter query parameters are not introduced unnecessarily.
138. Sorting query parameters are not introduced unnecessarily.
139. Category analytics remain structural.
140. Content-bearing analytics are not introduced.
141. Tool selection analytics reuse existing conventions.
142. Tool links use canonical URLs.
143. ToolRegistry remains technical source of truth.
144. Registry changes remain minimal.
145. ToolRegistry is not converted into a CMS.
146. Database-backed category management is not introduced.
147. Authentication is not introduced.
148. Subscription gating is not introduced.
149. Pricing badges are not introduced.
150. Premium badges are not introduced.
151. Detailed processing limits remain on tool pages.
152. Input/output hints remain restrained if used.
153. Existing tool privacy behavior is unchanged.
154. Individual tool UI is not redesigned.
155. Homepage is not redesigned.
156. Header is not redesigned.
157. Footer is not redesigned.
158. Waitlist behavior remains unchanged.
159. Advertising provider architecture remains unchanged.
160. No substantial dependency is added without approval.
161. No search library is added.
162. No filtering library is added.
163. No animation library is added.
164. No virtualization library is added.
165. Category pages remain lightweight.
166. Laravel/Inertia architecture remains.
167. `/pdf` passes.
168. `/image` passes.
169. `/text` passes.
170. `/developer` passes.
171. `/generators` passes.
172. Correct category identity is returned for `/pdf`.
173. Correct category identity is returned for `/image`.
174. Correct category identity is returned for `/text`.
175. Correct category identity is returned for `/developer`.
176. Correct category identity is returned for `/generators`.
177. Exact enabled tool inventory tests pass.
178. Disabled/incomplete tool tests pass.
179. Canonical tool URL tests pass.
180. Ordering tests pass.
181. No duplicate-tool tests pass.
182. PDF inventory tests pass.
183. Image inventory tests pass.
184. Text inventory tests pass.
185. Developer inventory tests pass.
186. Generator inventory tests pass.
187. Empty-state test passes where practical.
188. Metadata tests pass.
189. Sitemap tests pass.
190. Breadcrumb tests pass.
191. Cross-category navigation tests pass.
192. Advertising regressions pass.
193. Privacy-copy tests pass.
194. Analytics privacy tests pass.
195. 375px static verification is complete.
196. 390px static verification is complete.
197. 768px static verification is complete.
198. 1024px static verification is complete.
199. 1280px static verification is complete.
200. 1440px static verification is complete.
201. 1920px static verification is complete.
202. No horizontal page overflow is introduced.
203. Keyboard navigation is verified.
204. Focus behavior is verified.
205. Heading hierarchy is verified.
206. Homepage regressions pass.
207. File-router regressions pass.
208. File-workflow regressions pass.
209. PDF/Image tool regressions pass.
210. Non-file tool regressions pass.
211. Waitlist regressions pass.
212. Full Laravel suite passes.
213. Full browser logic suite passes.
214. TypeScript passes.
215. Pint passes.
216. Production build passes.
217. Routes pass.
218. Sitemap passes.
219. SEO verification passes.
220. ToolRegistry verification passes.
221. Starting bundle is documented.
222. Final bundle is documented.
223. Material unexplained bundle growth is investigated.
224. Browser visual QA status is reported truthfully.
225. Implementation record is complete.

---

# 148. Do Not Do

Do NOT:

```text
implement new tools
implement incomplete roadmap tools
show incomplete tools
show Coming Soon tools

create frontend tool arrays
create frontend category catalogs
duplicate ToolRegistry

redesign individual tool pages
redesign file workflow
redesign homepage
redesign header
redesign footer

add giant category hero
add illustrations
add marketing banners
add giant CTA blocks

add fake popularity
add fake trending
add fake ratings
add fake reviews
add fake user counts

add search without justification
add filters without justification
add sorting
add pagination
add lazy-loading architecture

add Free/Pro/Premium labels
add subscription gating
add authentication

claim PDF is browser-only
claim Image is browser-only

add repeated ads between every tool group
make ads look like tool cards

hardcode PDF groups in React
hardcode tool ordering in React

add database CMS for categories
turn ToolRegistry into CMS

add Monaco
add search library
add filtering library
add animation library
add virtualization library
add state-management dependency

change processing engines
change file validation
change file storage
change retention
change cleanup
change capabilities
change rate limits
change timeouts

change waitlist
change advertising provider
change public routes unnecessarily
change SEO unnecessarily

start UI-POLISH-001 automatically
```

---

# 149. Implementation Order

Implement in this order:

```text
1. Read all previous UI implementation records.
2. Run full Laravel baseline.
3. Run browser logic baseline.
4. Run TypeScript.
5. Run Pint.
6. Run production build.
7. Record starting bundle.
8. Audit /pdf.
9. Audit /image.
10. Audit /text.
11. Audit /developer.
12. Audit /generators.
13. Inventory all operational tools from ToolRegistry.
14. Identify incomplete/disabled tools.
15. Audit category metadata.
16. Audit category SEO.
17. Audit category ads.
18. Audit mobile category layouts.
19. Audit desktop category layouts.
20. Define shared category structure.
21. Reuse/extract shared category primitives only where justified.
22. Standardize category header.
23. Standardize tool discovery item/card.
24. Standardize category advertisement placement.
25. Evaluate PDF grouping.
26. Use existing registry metadata if sufficient.
27. If necessary, add minimal server-side discovery grouping metadata.
28. Do not create frontend grouping map.
29. Implement/refine PDF directory.
30. Implement/refine Image directory.
31. Implement/refine Text directory.
32. Implement/refine Developer directory.
33. Implement/refine Generator directory.
34. Evaluate featured treatment.
35. Avoid duplicate featured/all-tool rendering.
36. Evaluate search.
37. Prefer no search unless justified.
38. Evaluate filters.
39. Prefer no filters.
40. Evaluate processing/privacy indicators.
41. Ensure all claims are accurate.
42. Implement/refine cross-category discovery.
43. Exclude current category.
44. Add/refine supporting content where useful.
45. Verify no incomplete tools are mentioned.
46. Verify category metadata.
47. Verify canonical URLs.
48. Verify sitemap.
49. Verify breadcrumbs.
50. Verify category analytics.
51. Verify advertisement safety.
52. Verify empty-category behavior.
53. Run category route tests.
54. Run category inventory tests.
55. Run disabled/incomplete tool tests.
56. Run ordering tests.
57. Run duplicate-tool tests.
58. Run canonical URL tests.
59. Run metadata tests.
60. Run sitemap tests.
61. Run breadcrumb tests.
62. Run cross-category tests.
63. Run advertising tests.
64. Run privacy-copy tests.
65. Run analytics privacy tests.
66. Verify 375px PDF.
67. Verify 375px smaller category.
68. Verify 390px PDF.
69. Verify 390px smaller category.
70. Verify 768px.
71. Verify 1024px.
72. Verify 1280px.
73. Verify 1440px.
74. Verify 1920px.
75. Verify keyboard navigation.
76. Verify focus states.
77. Verify heading hierarchy.
78. Run homepage regressions.
79. Run file-router regressions.
80. Run file-workflow regressions.
81. Run PDF/Image migration regressions.
82. Run non-file migration regressions.
83. Run waitlist regressions.
84. Run full Laravel suite.
85. Run full browser logic suite.
86. Run TypeScript.
87. Run Pint.
88. Run production build.
89. Record final bundle.
90. Verify routes.
91. Verify sitemap.
92. Verify SEO.
93. Verify ToolRegistry.
94. Run live browser QA if available.
95. Document before audit.
96. Document final inventory.
97. Document PDF grouping decision.
98. Document search decision.
99. Document filter decision.
100. Document privacy-indicator decision.
101. Document advertising decision.
102. Document responsive verification.
103. Record final canonical baseline.
104. STOP.
```

---

# 150. Stop Condition

When all requirements and verification pass:

```text
STOP
```

Do not begin:

```text
UI-POLISH-001
```

Final report must include:

```text
starting baseline
final baseline

category audit before implementation

PDF
route
tool count
tools
grouping
ordering
privacy wording
advertising

Image
route
tool count
tools
grouping
ordering
privacy wording
advertising

Text
route
tool count
tools
grouping
ordering
privacy wording
advertising

Developer
route
tool count
tools
grouping
ordering
privacy wording
advertising

Generators
route
tool count
tools
grouping
ordering
privacy wording
advertising

excluded/incomplete tools

shared category components
ToolRegistry changes
new public metadata

featured decision
search decision
filters decision
sorting decision
pagination decision
processing/privacy indicator decision
category side-rail decision
file-first category decision

cross-category discovery

SEO
canonical URLs
sitemap
breadcrumbs

analytics privacy

375px
390px
768px
1024px
1280px
1440px
1920px

keyboard
focus
heading hierarchy

homepage regression
file-router regression
file-workflow regression
file-tool regression
non-file regression
waitlist regression

starting modules
final modules
starting CSS
final CSS
starting JS
final JS

Laravel tests
Laravel assertions
browser logic tests
focused category tests

TypeScript
Pint
production build
routes
sitemap
ToolRegistry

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

DONE
UI-HOMEPAGE-001
Homepage Discovery & Conversion Refinement

CURRENT
UI-CATEGORIES-001
Category & Tool Discovery Refinement

NEXT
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
