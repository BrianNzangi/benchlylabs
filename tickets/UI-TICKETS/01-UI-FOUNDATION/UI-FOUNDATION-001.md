# UI-FOUNDATION-001 â€” Benchly Unified UI Foundation & Tool Shell

## Objective

Refactor Benchly Labs' public-facing UI into a consistent, conversion-focused design system inspired by the interaction simplicity of FreeConvert, while retaining Benchly's own branding, architecture, privacy model, tools, and functionality.

Reference experience:

```text
https://www.freeconvert.com/
```

This is a UI/UX reference, NOT a request to clone FreeConvert.

The primary goals are:

```text
1. Establish one canonical site width system.
2. Establish the global public-page shell.
3. Establish consistent typography and spacing.
4. Establish reusable tool workspace layouts.
5. Establish desktop advertising rails.
6. Establish top advertising placement.
7. Establish responsive/mobile behavior.
8. Establish consistent file/text/generator tool presentation primitives.
9. Prepare the UI architecture for the Universal File Router ticket.
10. Preserve all existing tool functionality.
```

This ticket is primarily foundational.

Do NOT implement the universal homepage file-routing/recommendation engine yet.

Do NOT rewrite processing engines.

Do NOT begin dashboard/auth/pricing work.

---

# 1. Design Direction

Benchly Labs should feel like:

```text
fast
simple
focused
trustworthy
utility-first
professional
lightweight
```

The tool/workspace is the product.

The UI should make it immediately obvious:

```text
what the tool does
where the user starts
what happens next
where the result appears
```

Avoid unnecessary visual complexity.

---

# 2. Reference Principles

Take inspiration from FreeConvert's overall conversion journey:

```text
Title
Description

Advertisement

Primary workspace

Simple controls

Process

Result
```

But Benchly must retain its own:

```text
brand
typography
colors
component system
tool architecture
privacy messaging
processing model
```

Do NOT reproduce FreeConvert branding, copy, proprietary assets, or exact visual implementation.

---

# 3. Critical Requirement â€” Canonical Container Width

Introduce a reusable site-wide container component.

This is mandatory.

Suggested component:

```text
resources/js/components/layout/site-container.tsx
```

Conceptually:

```tsx
<SiteContainer>
    {children}
</SiteContainer>
```

This becomes the canonical horizontal alignment primitive for the public platform.

---

# 4. SiteContainer Responsibility

`SiteContainer` owns:

```text
maximum content width
responsive horizontal padding
horizontal centering
consistent alignment
```

It must NOT own:

```text
vertical page spacing
background
typography
tool-specific layout
advertising logic
```

---

# 5. Canonical Width

Inspect the existing application before choosing the final value.

Target a desktop content width approximately in the range:

```text
1200â€“1280px
```

A reasonable starting point is:

```text
max-width: 1280px
```

but determine the final value based on the existing header, tools and proposed advertising layout.

Once selected:

```text
ONE canonical width
```

must be used throughout the public platform.

Do not independently use:

```text
max-w-5xl
max-w-6xl
max-w-7xl
max-w-screen-xl
custom pixel widths
```

across unrelated pages.

---

# 6. Container Padding

Use responsive horizontal gutters.

Conceptually:

```text
mobile:
16px

tablet:
24px

desktop:
32px
```

Adapt to the project's Tailwind conventions.

The important requirement is consistency.

---

# 7. Container Alignment

The following should align to the same canonical container:

```text
Header
Homepage
Category pages
Tool page headers
Tool workspace layouts
Related tools
Supporting content
Footer
Blog listing
Blog articles
Static pages
Future pricing page
Future dashboard-adjacent public pages
```

Dashboard itself may later have a separate application shell.

---

# 8. Narrow Content Variant

Some content should not stretch across the entire canonical container.

Support a deliberate narrow variant if useful.

Conceptually:

```tsx
<SiteContainer size="default" />

<SiteContainer size="narrow" />
```

Possible use:

```text
articles
legal pages
long-form supporting content
```

Do not create arbitrary width variants for individual pages.

Keep variants minimal.

---

# 9. Full-Width Sections

Background sections may span the viewport.

Their inner content must still use:

```text
SiteContainer
```

Example:

```text
<section className="full-width-background">
    <SiteContainer>
        ...
    </SiteContainer>
</section>
```

This preserves alignment.

---

# 10. Remove Width Drift

Audit existing public pages for inconsistent:

```text
max-width
margin
padding
content alignment
```

Refactor them to use the canonical container where appropriate.

The objective is that moving between:

```text
/
/pdf
/image
/text
/developer
/generators
individual tools
```

does not make the site visually jump between widths.

---

# 11. Global Public Layout

Establish or refactor a reusable public layout.

Suggested architecture:

```text
PublicLayout
â”œâ”€â”€ Header
â”œâ”€â”€ Main
â”‚   â””â”€â”€ page content
â””â”€â”€ Footer
```

Do not duplicate the header/footer across pages.

---

# 12. Header

Refine the public header.

Desktop should support:

```text
Benchly Labs logo/wordmark

Tools / category navigation

PDF
Image
Text
Developer
Generators

Future:
Pricing

Optional:
Blog

Right side:
future account actions
```

Do not implement authentication in this ticket.

If account buttons do not currently exist:

```text
do not fake Sign In / Dashboard functionality
```

---

# 13. Header Simplicity

Avoid a large SaaS-style navigation bar.

The header should remain:

```text
compact
utility-oriented
easy to scan
```

Do not turn it into a marketing mega-header.

---

# 14. Mobile Header

Provide a proper mobile navigation experience.

Requirements:

```text
logo remains visible
navigation remains accessible
menu is keyboard accessible
menu can be dismissed
focus behavior is correct
no horizontal overflow
```

Use existing shadcn/Radix primitives where appropriate.

Do not add a dependency unless necessary and approved.

---

# 15. Page Background

Use a clean neutral/light background consistent with Benchly branding.

The workspace should remain visually dominant.

Avoid:

```text
heavy gradients
glassmorphism
large decorative blobs
excessive shadows
background illustrations
```

---

# 16. Typography System

Establish consistent public typography.

Define reusable conventions for:

```text
Page title
Page description
Section heading
Tool title
Tool description
Body
Supporting text
Labels
Metadata
Helper text
Errors
```

Do not allow each tool page to invent typography independently.

---

# 17. Primary Page Title

Tool titles should be prominent but not oversized.

Avoid giant marketing headings that push the workspace below the fold.

The desired hierarchy:

```text
Tool Name

One-sentence explanation

Ad

Workspace
```

The user should reach the workspace quickly.

---

# 18. Homepage Title

The homepage can use a slightly larger title than individual tool pages.

Potential direction:

```text
Tools that get the job done.
```

or the eventual file-first homepage copy introduced in the next ticket.

Do NOT finalize the universal uploader copy/behavior here.

---

# 19. Spacing System

Establish predictable vertical spacing between:

```text
header
breadcrumb
title
description
ads
workspace
privacy
results
related tools
supporting content
footer
```

Avoid both:

```text
cramped UI
```

and:

```text
huge empty marketing whitespace
```

---

# 20. Public Tool Page Anatomy

All tool pages should move toward this structure:

```text
Header

Breadcrumb

Tool Title
Short Description

Top Advertisement

Tool Workspace

Privacy Message

Result / Output

Result Advertisement
(if appropriate)

Related Tools

Supporting Content

Footer
```

Not every tool needs every block.

The structure should be reusable.

---

# 21. ToolPageShell

Introduce a reusable component.

Suggested:

```text
resources/js/components/tools/tool-page-shell.tsx
```

Conceptually:

```tsx
<ToolPageShell
    title="Compress Image"
    description="Reduce image file size..."
    breadcrumb={...}
>
    <ToolWorkspace>
        ...
    </ToolWorkspace>
</ToolPageShell>
```

Exact API should follow existing project conventions.

---

# 22. ToolPageShell Responsibilities

Own:

```text
page title placement
description placement
breadcrumb placement
ad-layout integration
canonical container alignment
workspace positioning
privacy positioning
related-content positioning
```

Do NOT make it responsible for:

```text
tool processing
tool state
upload validation
conversion logic
result logic
```

---

# 23. Tool Workspace

Introduce/refine a reusable:

```text
ToolWorkspace
```

Suggested:

```text
resources/js/components/tools/tool-workspace.tsx
```

It provides the visual surface in which tools operate.

---

# 24. Workspace Design

The workspace should be:

```text
clear
large enough to be the focal point
restrained
high contrast
responsive
```

Avoid excessive:

```text
rounded corners
nested cards
shadows
borders
```

Use one strong workspace surface rather than:

```text
card inside card inside card
```

---

# 25. Workspace States

The visual system must support:

```text
idle
input selected
configuration
processing
success
validation error
processing error
```

This ticket creates/refines the shared visual primitives.

Do not rewrite each processing engine.

---

# 26. Tool Workspace Families

Prepare the UI architecture for three workspace families:

```text
FileToolWorkspace
TextToolWorkspace
GeneratorToolWorkspace
```

These can be separate components or composable variants.

Avoid one massive component full of tool-specific conditionals.

---

# 27. FileToolWorkspace

Create/refine the shared visual foundation for file tools.

Must support:

```text
drop zone
Choose File
selected-file summary
file metadata
configuration controls
primary action
processing state
result state
download action
```

Actual universal file routing is NOT part of this ticket.

---

# 28. File Drop Zone

Standardize file upload presentation.

The drop zone should clearly show:

```text
Drop your file here

or

Choose File
```

Supporting copy may show:

```text
accepted formats
file limit
privacy message
```

where appropriate.

---

# 29. Upload Hierarchy

`Choose File` must be visually dominant.

Do not give secondary controls equal emphasis before a file is selected.

---

# 30. Drag State

Support clear drag-over feedback.

Do not use excessive animation.

---

# 31. Selected File Component

Introduce/refine a shared selected-file representation.

Suggested:

```text
SelectedFile
```

Show only useful metadata:

```text
filename
type/format
file size
dimensions where already available
page count where already available
```

Do not fabricate unavailable metadata.

---

# 32. Replace / Remove File

Where applicable provide:

```text
Remove
```

and/or:

```text
Replace
```

with consistent positioning.

---

# 33. File Privacy

File tools should consistently surface a short privacy statement.

Examples based on actual processing architecture:

Browser tool:

```text
Your file stays in your browser.
```

Server tool:

```text
Files are processed securely and automatically deleted.
```

Use the actual configured retention policy.

Do not falsely claim browser-only processing for server tools.

---

# 34. TextToolWorkspace

Create/refine the shared visual foundation for:

```text
Word Counter
Case Converter
Text Diff
Remove Duplicate Lines
Find & Replace later
JSON Formatter
JSON Validator
Base64
Unix Timestamp
```

Developer tools may use the same primitive where appropriate.

---

# 35. Text Workspace

Standardize:

```text
textarea/editor presentation
labels
helper text
action placement
result presentation
copy buttons
clear buttons
statistics
validation
```

Do not force every text tool into an identical internal layout.

---

# 36. GeneratorToolWorkspace

Prepare shared visual structure for:

```text
QR Code
UUID
Password
Random String later
Lorem Ipsum later
```

Support:

```text
configuration
generate/regenerate
result
copy
download where relevant
```

---

# 37. Primary Action

Establish one canonical primary-action style.

Examples:

```text
Choose File
Convert
Compress
Resize
Crop
Generate
Format
Validate
Remove Duplicates
```

Do not create different primary button styling per tool.

---

# 38. Secondary Actions

Standardize:

```text
Clear
Reset
Remove
Copy
Download
Use current time
Swap
```

They must remain visually subordinate to the primary action unless Download is the final successful action.

---

# 39. Success Download

For completed file operations:

```text
Download
```

may become the primary action.

This should be visually consistent across PDF and Image tools.

---

# 40. Result Presentation

Establish shared result patterns.

File result:

```text
Success state
Output filename
Output type
Output size
Useful savings/statistics
Download
Start over
```

Text result:

```text
Output area
Statistics
Copy
Download if supported
```

Generator result:

```text
Generated value
Copy
Regenerate
Download if supported
```

---

# 41. Error Presentation

Standardize:

```text
validation error
unsupported file
file too large
processing failure
browser capability error
```

Errors must:

```text
be concise
explain what happened
explain what user can do
not expose internal exceptions
```

---

# 42. Advertising Layout

Advertising is a first-class layout requirement.

Desktop target:

```text
                Tool Title
               Description

                [ TOP AD ]

â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚           â”‚  â”‚                          â”‚  â”‚           â”‚
â”‚ LEFT AD   â”‚  â”‚      TOOL WORKSPACE      â”‚  â”‚ RIGHT AD  â”‚
â”‚           â”‚  â”‚                          â”‚  â”‚           â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

---

# 43. Top Advertisement

Introduce/refine a top advertisement placement directly:

```text
below title/description
above primary workspace
```

Use existing advertising abstraction.

Do not hardcode ad-provider markup inside tool pages.

---

# 44. Ad Placement Name

Reuse existing placement if appropriate:

```text
tool-top
```

If the existing abstraction needs refinement, do so without breaking current configuration.

---

# 45. Desktop Ad Rails

Introduce reusable desktop:

```text
left rail
right rail
```

around the central tool workspace.

These should be available on:

```text
homepage universal workspace later
file tool pages
text tool pages
generator tool pages
```

where viewport width permits.

---

# 46. Ad Rail Component

Suggested abstraction:

```text
ToolAdLayout
```

or:

```text
AdRailLayout
```

Conceptually:

```tsx
<AdRailLayout
    left={<AdSlot placement="tool-left" />}
    right={<AdSlot placement="tool-right" />}
>
    <ToolWorkspace />
</AdRailLayout>
```

---

# 47. New Ad Placements

If the existing advertising configuration does not support side rails, introduce:

```text
tool-left
tool-right
```

Retain existing:

```text
homepage-inline
category-inline
tool-top
tool-result
content-inline
```

Do not rename existing placements without migration.

---

# 48. Ad Rail Width

Ads must not determine the central workspace width.

The workspace remains the priority.

Side rails should only appear when the viewport has sufficient unused horizontal space.

Do not shrink the workspace to force ads onto screen.

---

# 49. SiteContainer vs Ad Rails

This distinction is important.

The canonical:

```text
SiteContainer
```

controls normal platform content width.

Desktop advertising rails may occupy controlled space adjacent to the primary workspace.

Implement the layout deliberately so:

```text
header
titles
content
footer
```

still align consistently.

Do not simply increase random page widths to accommodate ads.

---

# 50. Wide Tool Layout

If necessary, introduce a deliberate layout primitive such as:

```text
ToolStage
```

which can safely provide:

```text
left ad rail
canonical workspace region
right ad rail
```

while preserving SiteContainer alignment for the rest of the page.

---

# 51. Side Rail Visibility

Side ads should only render/display when there is sufficient viewport width.

Example breakpoint:

```text
large desktop / xl / 2xl
```

Choose based on actual measured layout.

Do not assume a specific Tailwind breakpoint without testing.

---

# 52. Tablet

Tablet should normally show:

```text
top ad
workspace
result ad where applicable
```

No forced side rails.

---

# 53. Mobile Advertising

Mobile:

```text
Title
Description

Top Ad

Workspace

Result

Result/Content Ad

Related Tools
```

No left/right rails.

---

# 54. Advertisement Safety

Ads must never resemble:

```text
Choose File
Convert
Download
Continue
Next
Copy
Generate
```

Maintain visual separation.

---

# 55. Advertisement Labels

Use the existing advertising component's appropriate:

```text
Advertisement
```

labeling where required.

---

# 56. Layout Shift

Reserve appropriate ad space where existing architecture supports it.

Avoid significant layout movement when ads load.

---

# 57. Disabled Ads

When:

```text
ADS_ENABLED=false
```

the UI must remain coherent.

Do not leave giant empty rail columns or broken gaps.

---

# 58. Ad Provider Independence

Do not tie the UI overhaul directly to one advertising provider.

Continue using:

```text
AdSlot
config/advertising.php
```

as the abstraction.

---

# 59. Breadcrumbs

Standardize breadcrumbs.

Examples:

```text
Home / PDF / Compress PDF

Home / Image / Resize Image

Home / Developer / JSON Formatter
```

Keep them compact.

---

# 60. Category Pages

Refactor category pages to use the same:

```text
SiteContainer
header
typography
spacing
card/list primitives
footer
```

Categories:

```text
PDF
Image
Text
Developer
Generators
```

---

# 61. Category Header

Pattern:

```text
PDF Tools

Simple tools for editing, converting and managing PDF files.
```

Equivalent copy for other categories.

Avoid giant hero sections.

---

# 62. Tool Cards

Standardize tool discovery cards/list items.

Each should communicate:

```text
tool name
short description
category/context where needed
```

Do not overload cards with badges and decoration.

---

# 63. Tool Card Interaction

The whole relevant card area may be clickable.

Maintain:

```text
keyboard accessibility
visible focus
clear hover state
```

---

# 64. Related Tools

Standardize related-tools presentation.

Prefer compact discovery rather than another large marketing section.

Related tools should come from:

```text
ToolRegistry
```

where currently supported.

---

# 65. Homepage Foundation

Refactor homepage styling into the new system but do NOT implement universal file detection yet.

Homepage should use:

```text
PublicLayout
SiteContainer
canonical typography
canonical spacing
ad system
tool discovery components
```

Prepare an obvious central area for the next ticket's:

```text
Universal File Upload
```

---

# 66. Homepage Future State

The architecture created here must support the next ticket producing:

```text
Title
Description

Top Ad

Left Ad | Universal File Workspace | Right Ad

Popular / Related Tools

Categories

Supporting Content
```

Do not implement MIME-to-tool recommendations yet.

---

# 67. Footer

Refine footer to use `SiteContainer`.

Potential groups:

```text
Tools
Company
Resources
Legal
```

Only include routes/features that actually exist.

Do not add fake links.

---

# 68. Footer Width

Footer inner content must align with:

```text
header
main page content
```

through `SiteContainer`.

---

# 69. Design Tokens

Audit existing Tailwind/theme variables.

Prefer existing Benchly brand tokens.

Centralize repeated public UI decisions where appropriate:

```text
background
foreground
muted
border
primary
primary foreground
destructive
radius
```

Do not hardcode arbitrary colors across components.

---

# 70. Brand Preservation

Do not replace Benchly's brand identity with FreeConvert's colors.

The reference is for:

```text
journey
layout clarity
tool prominence
advertising structure
```

not branding.

---

# 71. Border Radius

Use restrained radii.

Avoid the appearance of:

```text
everything being a large floating rounded card
```

Inputs/buttons can use the existing design system.

Workspace radius should be consistent.

---

# 72. Shadows

Use shadows sparingly.

Prefer:

```text
background contrast
border
spacing
```

before heavy shadow.

---

# 73. Icons

Continue using existing:

```text
Lucide React
```

where useful.

Do not add a second icon library.

Icons should aid scanning, not decorate every label.

---

# 74. Loading States

Standardize loading/processing visual behavior.

Avoid fake progress percentages unless actual progress is known.

Allowed:

```text
Processingâ€¦
Convertingâ€¦
Compressingâ€¦
Generatingâ€¦
```

Do not show:

```text
73%
```

unless real progress exists.

---

# 75. Disabled States

Buttons must clearly indicate disabled state.

Do not allow accidental duplicate processing.

---

# 76. Focus States

All interactive elements require visible keyboard focus.

Do not remove browser accessibility without equivalent replacement.

---

# 77. Motion

Keep motion restrained.

Respect:

```text
prefers-reduced-motion
```

where animation exists.

Do not introduce decorative animation systems.

---

# 78. Responsive Requirements

Verify at representative widths around:

```text
375px
390px
768px
1024px
1280px
1440px
1920px
```

Exact automated viewport coverage can follow existing testing capabilities.

---

# 79. Mobile

At mobile widths:

```text
no horizontal page overflow
workspace uses available width
buttons remain usable
inputs remain readable
ads do not obstruct actions
tool results remain readable
navigation remains accessible
```

---

# 80. Desktop

At desktop widths:

```text
content remains centered
workspace does not become excessively wide
ad rails appear only when appropriate
header/footer align
titles align
related content aligns
```

---

# 81. Ultra-Wide Displays

At:

```text
1920px+
```

do not stretch primary tool UI across the entire screen.

The canonical container/workspace remains controlled.

Ad rails can make use of otherwise unused space.

---

# 82. Existing Functionality

This is critical.

The UI overhaul must NOT break:

```text
PDF processing
Image processing
Text tools
Developer tools
Generators
capability downloads
private storage
cleanup
rate limits
browser-only privacy
server-side privacy
analytics
SEO
sitemap
ToolRegistry
```

---

# 83. Do Not Rewrite Processing Logic

Do not modify processing engines merely to make UI refactoring easier.

Separate:

```text
presentation
```

from:

```text
processing
```

If a processing change is genuinely required:

```text
document why
keep it minimal
add regression coverage
```

---

# 84. Incremental Migration

Do not refactor every tool blindly in one giant pass.

Establish the shared primitives first.

Then migrate representative tools to prove the architecture.

Required representative tools:

```text
1 server-side PDF tool
1 server-side Image tool
1 browser Text tool
1 browser Developer tool
1 Generator tool
```

Suggested:

```text
Compress PDF
Compress Image
Remove Duplicate Lines
JSON Formatter
UUID Generator
```

Use actual operational tools if another set better represents the current codebase.

---

# 85. Representative Migration Goal

These migrations must demonstrate that:

```text
file tools fit new shell
browser text tools fit new shell
developer tools fit new shell
generator tools fit new shell
ads fit all types
mobile works
```

Do not migrate every existing tool in this ticket unless the shared architecture makes it trivial and low-risk.

Full migration belongs in:

```text
UI-TOOLS-MIGRATION-001
```

---

# 86. Existing Tool-Specific UI

Preserve controls that are genuinely required.

Examples:

```text
PDF page selectors
image quality
crop controls
resize dimensions
JSON indentation
timestamp modes
password options
```

The new shell standardizes presentation, not functionality.

---

# 87. Accessibility

Maintain or improve:

```text
semantic headings
labels
keyboard navigation
focus visibility
ARIA where needed
error announcements
status announcements
contrast
mobile touch targets
```

---

# 88. SEO

Do not damage existing:

```text
titles
descriptions
canonical URLs
structured content
sitemap routes
```

The visual refactor must preserve server-provided SEO metadata.

---

# 89. Performance

Do not turn the UI foundation into a large client bundle.

Avoid:

```text
animation libraries
layout libraries
large component frameworks
duplicate icon packages
```

Use existing:

```text
React
Tailwind
shadcn
Radix
Lucide
```

---

# 90. Dependency Policy

Preferred:

```text
no new dependency
```

Before adding any substantial dependency:

```text
STOP
```

Report:

```text
dependency
reason
existing alternatives evaluated
bundle impact
maintenance implications
```

Wait for approval.

---

# 91. Suggested Component Structure

Evaluate the repository first, then adapt.

Conceptually:

```text
resources/js/components/
â”œâ”€â”€ layout/
â”‚   â”œâ”€â”€ public-layout.tsx
â”‚   â”œâ”€â”€ site-container.tsx
â”‚   â”œâ”€â”€ site-header.tsx
â”‚   â””â”€â”€ site-footer.tsx
â”‚
â”œâ”€â”€ ads/
â”‚   â”œâ”€â”€ ad-slot.tsx
â”‚   â””â”€â”€ ad-rail-layout.tsx
â”‚
â”œâ”€â”€ tools/
â”‚   â”œâ”€â”€ tool-page-shell.tsx
â”‚   â”œâ”€â”€ tool-workspace.tsx
â”‚   â”œâ”€â”€ file-tool-workspace.tsx
â”‚   â”œâ”€â”€ text-tool-workspace.tsx
â”‚   â”œâ”€â”€ generator-tool-workspace.tsx
â”‚   â”œâ”€â”€ file-drop-zone.tsx
â”‚   â”œâ”€â”€ selected-file.tsx
â”‚   â”œâ”€â”€ tool-result.tsx
â”‚   â”œâ”€â”€ tool-error.tsx
â”‚   â”œâ”€â”€ privacy-notice.tsx
â”‚   â””â”€â”€ related-tools.tsx
â”‚
â””â”€â”€ navigation/
    â””â”€â”€ breadcrumbs.tsx
```

Do NOT create empty abstractions just to match this tree.

Only create components with real reuse.

---

# 92. SiteContainer Tests

Verify:

```text
default canonical width
responsive padding
centering
className composition if supported
narrow variant if implemented
no accidental tool-specific styles
```

---

# 93. Layout Tests

Verify representative pages use:

```text
PublicLayout
SiteContainer
```

where expected.

---

# 94. Ad Tests

Verify:

```text
tool-top renders correctly
tool-left supported
tool-right supported
ads disabled safely
side rails hidden at insufficient widths
workspace remains usable
ads do not replace controls
```

Do not test third-party ad rendering if unavailable.

Test Benchly's layout contract.

---

# 95. Tool Shell Tests

Verify:

```text
title
description
breadcrumb
workspace
privacy
related tools
ads
children rendering
```

---

# 96. Regression Tests

Run all existing tests.

Pay special attention to:

```text
tool routes
processing POSTs
downloads
ToolRegistry
SEO
sitemap
browser tools
analytics
```

No functionality regression is acceptable.

---

# 97. Visual QA

If controllable browser access exists, inspect:

```text
Homepage
PDF category
Image category
Text category
Developer category
Generators category

Representative PDF tool
Representative Image tool
Representative Text tool
Representative Developer tool
Representative Generator tool
```

At:

```text
mobile
tablet
desktop
wide desktop
```

---

# 98. Browser QA Checklist

Verify:

```text
header alignment
footer alignment
container alignment
title alignment
workspace alignment
ad alignment
top ad placement
left/right ad rails
side rails disappear appropriately
mobile navigation
workspace states
buttons
inputs
errors
results
privacy messages
related tools
no horizontal overflow
no layout jumping between pages
```

---

# 99. Screenshot Comparison

If browser tooling permits, capture representative screenshots for implementation documentation.

Do not claim screenshot/visual QA if browser access is unavailable.

If unavailable report:

```text
Browser visual QA: pending
```

---

# 100. Documentation

Create:

```text
tickets/UI-TICKETS/01-UI-FOUNDATION/UI-FOUNDATION-001.md
```

Implementation record:

```text
tickets/UI-TICKETS/01-UI-FOUNDATION/UI-FOUNDATION-001-IMPLEMENTATION.md
```

Adapt folder naming to existing repository convention if necessary.

---

# 101. Implementation Record â€” Design

Record:

```text
Canonical SiteContainer width:
Mobile gutter:
Tablet gutter:
Desktop gutter:

Narrow width:
(if implemented)

Header height/behavior:
Mobile navigation:

Tool workspace max width:
Tool workspace behavior:

Ad top placement:
Ad left placement:
Ad right placement:
Side-ad breakpoint:

Mobile ad behavior:

Primary button convention:
Secondary button convention:

Workspace radius:
Border strategy:
Shadow strategy:

Typography hierarchy:
```

---

# 102. Implementation Record â€” Components

List:

```text
components created
components refactored
components removed
components consolidated
```

Explain why each reusable primitive exists.

---

# 103. Implementation Record â€” Migration

Record representative tools migrated:

```text
PDF:
Image:
Text:
Developer:
Generator:
```

For each:

```text
processing behavior unchanged:
route unchanged:
privacy behavior unchanged:
analytics behavior unchanged:
```

---

# 104. Implementation Record â€” Verification

Report:

```text
Canonical starting Laravel baseline:
Canonical starting assertions:
Canonical starting browser baseline:

New Laravel baseline:
New assertions:
New browser baseline:

Focused UI tests:

Pint:
TypeScript:
Production build:

Routes:
ToolRegistry:
Sitemap:
SEO:

PDF representative regression:
Image representative regression:
Text representative regression:
Developer representative regression:
Generator representative regression:

Ads disabled:
Top ad:
Left ad:
Right ad:
Responsive ad behavior:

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

# 105. Current Starting Baseline

Current reported canonical baseline after `TEXT-REMOVE-DUPLICATE-LINES-001`:

```text
Laravel:
390 tests
2,378 assertions

Browser processing:
142 passed
```

Verify these against the repository before implementation.

If repository state has advanced:

```text
use the actual current green baseline
```

and document it.

---

# 106. Acceptance Criteria

`UI-FOUNDATION-001` is complete only when:

1. A canonical `SiteContainer` exists.
2. SiteContainer controls public content width.
3. SiteContainer controls responsive horizontal gutters.
4. SiteContainer is centered.
5. Canonical desktop width is documented.
6. Mobile gutter is documented.
7. Tablet gutter is documented.
8. Desktop gutter is documented.
9. Arbitrary width drift is removed from representative public pages.
10. Header uses SiteContainer.
11. Footer uses SiteContainer.
12. Homepage uses SiteContainer.
13. Category pages use SiteContainer.
14. Tool shells align with SiteContainer.
15. Related content aligns consistently.
16. Full-width sections retain SiteContainer internally.
17. Narrow content variant is added only if genuinely required.
18. PublicLayout is reusable.
19. Header is reusable.
20. Footer is reusable.
21. Mobile navigation works.
22. Mobile navigation is accessible.
23. Header remains compact.
24. No fake account functionality is added.
25. Typography hierarchy is standardized.
26. Page titles are consistent.
27. Tool descriptions are consistent.
28. Section headings are consistent.
29. Helper text is consistent.
30. Error text is consistent.
31. Vertical spacing is standardized.
32. ToolPageShell exists or equivalent reusable abstraction exists.
33. ToolPageShell does not own processing logic.
34. ToolWorkspace exists or equivalent reusable abstraction exists.
35. Workspace is the page focal point.
36. Workspace supports idle state.
37. Workspace supports configured/input state.
38. Workspace supports processing state.
39. Workspace supports success state.
40. Workspace supports validation errors.
41. Workspace supports processing errors.
42. File tool visual primitive exists.
43. Text tool visual primitive exists.
44. Generator visual primitive exists.
45. Architecture avoids a tool-specific god component.
46. File drop zone is standardized.
47. Choose File is visually dominant.
48. Drag state is standardized.
49. Selected file presentation is standardized.
50. Remove/replace presentation is standardized.
51. Browser-processing privacy message is accurate.
52. Server-processing privacy message is accurate.
53. Text editor presentation is standardized.
54. Text result presentation is standardized.
55. Generator result presentation is standardized.
56. Primary action style is consistent.
57. Secondary action style is consistent.
58. Final Download can become primary after success.
59. File result presentation is consistent.
60. Text result presentation is consistent.
61. Generator result presentation is consistent.
62. Error presentation is consistent.
63. Internal exceptions are not exposed.
64. Top ad appears below title/description.
65. Top ad appears above workspace.
66. Existing AdSlot abstraction is reused.
67. Left ad placement exists.
68. Right ad placement exists.
69. Side rails are reusable.
70. Side rails only appear when viewport allows.
71. Workspace is not compressed merely to show ads.
72. Side rails disappear on smaller screens.
73. Mobile does not show side rails.
74. Tablet does not force side rails.
75. Ads-disabled mode remains coherent.
76. Ads do not resemble primary controls.
77. Ads do not sit inside input controls.
78. Ads do not sit inside results.
79. Ads do not separate a result value from its action.
80. Ad provider remains abstracted.
81. Ad layout minimizes layout shift.
82. Breadcrumbs are standardized.
83. PDF category uses shared layout.
84. Image category uses shared layout.
85. Text category uses shared layout.
86. Developer category uses shared layout.
87. Generators category uses shared layout.
88. Category typography is consistent.
89. Tool discovery presentation is consistent.
90. Related tools presentation is consistent.
91. Homepage is prepared for Universal File Router.
92. Universal File Router is NOT implemented yet.
93. MIME-to-tool recommendation is NOT implemented yet.
94. Footer is aligned.
95. Footer contains no fake routes.
96. Existing brand colors are preserved/refined.
97. FreeConvert branding is not copied.
98. Existing design tokens are reused where appropriate.
99. Arbitrary repeated colors are reduced.
100. Border radius is restrained.
101. Shadows are restrained.
102. Lucide remains the icon system.
103. No unnecessary icon dependency is introduced.
104. Fake progress is not introduced.
105. Loading states are standardized.
106. Disabled states are clear.
107. Focus states are visible.
108. Reduced-motion behavior is respected where applicable.
109. 375px layout is usable.
110. 390px layout is usable.
111. 768px layout is usable.
112. 1024px layout is usable.
113. 1280px layout is usable.
114. 1440px layout is usable.
115. 1920px layout remains controlled.
116. No mobile horizontal overflow exists.
117. Tool workspace does not become excessively wide.
118. Header/footer do not jump widths between pages.
119. Existing PDF processing remains functional.
120. Existing Image processing remains functional.
121. Existing Text processing remains functional.
122. Existing Developer tools remain functional.
123. Existing Generators remain functional.
124. Existing capability downloads remain functional.
125. Private storage behavior remains unchanged.
126. Cleanup behavior remains unchanged.
127. Rate limits remain unchanged.
128. Browser privacy boundaries remain unchanged.
129. Server privacy boundaries remain unchanged.
130. Analytics remain safe.
131. SEO remains intact.
132. Sitemap remains intact.
133. ToolRegistry remains intact.
134. Processing engines are not unnecessarily rewritten.
135. At least one PDF tool proves the new shell.
136. At least one Image tool proves the new shell.
137. At least one Text tool proves the new shell.
138. At least one Developer tool proves the new shell.
139. At least one Generator proves the new shell.
140. Representative tools retain existing functionality.
141. Representative routes remain unchanged.
142. Representative analytics remain unchanged.
143. Representative privacy behavior remains unchanged.
144. Semantic heading hierarchy remains valid.
145. Inputs remain labelled.
146. Buttons remain keyboard accessible.
147. Errors remain accessible.
148. Status messages remain accessible.
149. Touch targets remain usable.
150. No major unnecessary dependency is added.
151. Public bundle is not unnecessarily inflated.
152. Full existing Laravel suite passes.
153. Full browser logic suite passes.
154. Focused UI tests pass.
155. Pint passes.
156. TypeScript passes.
157. Production build passes.
158. Routes pass.
159. ToolRegistry verification passes.
160. Sitemap verification passes.
161. SEO verification passes.
162. Canonical starting baseline is recorded.
163. New canonical baseline is recorded.
164. Implementation record is complete.
165. Browser visual QA status is reported truthfully.

---

# 107. Do Not Do

Do NOT:

```text
implement universal file routing yet
implement MIME recommendation engine yet
upload homepage files to server merely for detection
rewrite PDF processors
rewrite Image processors
rewrite browser tools
change file-retention policy
change security boundaries
change rate limits without reason
implement auth
implement user dashboard
implement admin dashboard
implement subscriptions
implement billing
implement pricing
implement CMS
implement API keys
implement cloud storage
implement batch processing
add fake account buttons
add fake progress percentages
copy FreeConvert branding
copy FreeConvert proprietary assets
copy FreeConvert source code
add large animation dependency
add another icon library
add another UI framework
add arbitrary page widths
hardcode ad provider markup
force desktop ads onto tablet/mobile
allow ads to squeeze the workspace
break existing tools
start UI-FILE-ROUTER-001 automatically
```

---

# 108. Expected Layout Architecture

```text
                         Browser
                            â”‚
                            â–¼
                     â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                     â”‚ PublicLayout â”‚
                     â””â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”˜
                            â”‚
             â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
             â–¼              â–¼              â–¼
          Header           Main          Footer
             â”‚              â”‚              â”‚
             â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â”‚
                            â–¼
                     SiteContainer
                            â”‚
                            â–¼
                      Page Header
                  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
                  â”‚ Breadcrumb     â”‚
                  â”‚ Title          â”‚
                  â”‚ Description    â”‚
                  â””â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                          â”‚
                          â–¼
                      Top Ad
                          â”‚
                          â–¼
                 Desktop Tool Stage
                          â”‚
           â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
           â–¼              â–¼              â–¼
       Left Ad       ToolWorkspace    Right Ad
                          â”‚
             â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¼â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
             â–¼            â–¼            â–¼
           File          Text       Generator
         Workspace     Workspace     Workspace
                          â”‚
                          â–¼
                       Result
                          â”‚
                          â–¼
                    Privacy Notice
                          â”‚
                          â–¼
                    Related Tools
                          â”‚
                          â–¼
                 Supporting Content
```

---

# 109. Implementation Order

Implement in this order:

```text
1. Audit existing public layout.
2. Audit existing width/max-width usage.
3. Audit existing header/footer.
4. Audit existing AdSlot implementation.
5. Audit representative tool page structures.
6. Confirm canonical starting test baseline.
7. Define canonical SiteContainer width.
8. Define responsive gutters.
9. Implement SiteContainer.
10. Refactor PublicLayout.
11. Refactor Header.
12. Refactor mobile navigation.
13. Refactor Footer.
14. Define typography hierarchy.
15. Define vertical spacing conventions.
16. Implement/refactor Breadcrumbs.
17. Implement ToolPageShell.
18. Implement ToolWorkspace.
19. Implement FileToolWorkspace primitives.
20. Implement FileDropZone.
21. Implement SelectedFile.
22. Implement TextToolWorkspace primitives.
23. Implement GeneratorToolWorkspace primitives.
24. Standardize primary actions.
25. Standardize secondary actions.
26. Standardize result states.
27. Standardize error states.
28. Implement/refactor top ad placement.
29. Implement left ad placement.
30. Implement right ad placement.
31. Implement responsive AdRailLayout.
32. Verify ADS_ENABLED=false.
33. Refactor homepage foundation.
34. Refactor category page foundation.
35. Standardize tool discovery cards.
36. Standardize related tools.
37. Migrate representative PDF tool.
38. Migrate representative Image tool.
39. Migrate representative Text tool.
40. Migrate representative Developer tool.
41. Migrate representative Generator tool.
42. Verify processing regressions.
43. Verify privacy regressions.
44. Verify analytics regressions.
45. Verify SEO.
46. Verify sitemap.
47. Verify ToolRegistry.
48. Test responsive widths.
49. Run browser visual QA if available.
50. Run full Laravel suite.
51. Run browser logic suite.
52. Run focused UI tests.
53. Run Pint.
54. Run TypeScript.
55. Run production build.
56. Record new canonical baseline.
57. Complete implementation documentation.
58. STOP.
```

---

# 110. Stop Condition

After all verification passes:

```text
STOP
```

Do not automatically start the next UI ticket.

Report:

```text
canonical SiteContainer width
responsive gutters
layout components created
tool components created
ad architecture
side-ad breakpoint
mobile ad behavior
representative tools migrated
existing processing regressions
privacy regressions
analytics regressions
canonical starting baseline
new canonical baseline
focused UI tests
Laravel suite
browser suite
Pint
TypeScript
production build
responsive QA
browser visual QA
```

---

# Remaining UI / Platform Tickets â€” Tracking

After `UI-FOUNDATION-001`, track the work in this order:

## UI-02 â€” UI-FILE-ROUTER-001
Universal File Upload & Tool Recommendation

```text
Homepage file-first experience
Drag/drop or Choose File immediately
Client-side safe file inspection where possible
File type / MIME / extension resolution
ToolRegistry capability metadata
FileActionResolver
PDF action recommendations
JPG/PNG/WebP action recommendations
Word â†’ PDF recommendation
Compatible output formats
Compatible operations
No same-format conversion recommendation
Unsupported-file handling
Existing-file handoff architecture
No duplicate upload
Top + left + right ads around homepage workspace
Mobile file-first experience
Privacy/security boundaries
```

This is the most important ticket after Foundation.

---

## UI-03 â€” UI-FILE-WORKFLOW-001
Unified File Processing Journey

```text
Selected file state
Choose operation
Choose output
Configure options
Process
Result
Download
Start again
Change operation
File handoff between homepage and tool
Browser-processing handoff
Server-processing handoff
Capability security
No unnecessary re-upload
Processing/error/retry states
```

This turns the router into a complete conversion journey.

---

## UI-04 â€” UI-TOOLS-MIGRATION-001
Migrate Existing PDF & Image Tools

```text
Move all operational PDF tools to new ToolPageShell
Move all operational Image tools to new ToolPageShell
Standardize upload states
Standardize configuration
Standardize processing
Standardize results
Standardize downloads
Standardize errors
Standardize privacy
Standardize advertising
Preserve processing engines
Preserve routes
Preserve SEO
Preserve security
```

---

## UI-05 â€” UI-NONFILE-TOOLS-001
Text, Developer & Generator UI Migration

```text
Word Counter
Case Converter
Text Diff
Remove Duplicate Lines
JSON Formatter
JSON Validator
Base64
Unix Timestamp
QR Code
UUID
Password Generator
remaining operational browser tools

Standardize:
input
configuration
actions
results
copy
download
clear/reset
privacy
ads
responsive layout
```

---

## UI-06 â€” UI-HOMEPAGE-001
Homepage Discovery & Conversion Refinement

```text
Finalize homepage after File Router exists
Universal uploader as primary CTA
Popular tools
Tool categories
Recently/popular discovery strategy
Conversion-focused hierarchy
Supporting SEO content
Trust/privacy messaging
Responsive advertising
Footer discovery
No giant marketing hero
```

---

## UI-07 â€” UI-CATEGORIES-001
Category & Tool Discovery Refinement

```text
PDF
Image
Text
Developer
Generators

Consistent category headers
Tool discovery
Popular tools
Related tools
Search/filter only if justified
SEO content
Ad placement
Mobile refinement
```

---

## UI-08 â€” UI-POLISH-001
Platform-Wide Visual & Interaction QA

```text
Spacing audit
Typography audit
Container-width audit
Responsive audit
Button audit
Form-control audit
Workspace audit
Ad audit
Accessibility audit
Loading-state audit
Error-state audit
Success-state audit
Mobile audit
Tablet audit
Desktop audit
Ultra-wide audit
Cross-tool consistency
Visual regression cleanup
```

At the end of this ticket:

```text
PUBLIC UI OVERHAUL COMPLETE
```

Then move to the platform layer.

---

# After UI â€” Platform Roadmap

## PLATFORM-01 â€” ADMIN-FOUNDATION-001

```text
Admin authentication/authorization
Admin shell
Admin navigation
Overview foundation
Audit infrastructure
```

## PLATFORM-02 â€” ADMIN-ANALYTICS-001

```text
Tool usage
Popular tools
Category usage
Success/failure
Processing duration
Downloads
Visitors/users
Conversion metrics
Operational analytics
```

## PLATFORM-03 â€” CMS-001

```text
Pages
Blog/articles
Draft/published
Scheduling
Categories/tags
Authors
Featured media
SEO metadata
Slugs
```

## PLATFORM-04 â€” AUTH-001

```text
User registration
Login
Password reset
Email verification
Account security
```

## PLATFORM-05 â€” USER-DASHBOARD-001

Lightweight:

```text
Overview
Plan
Usage
Favorites
Recent activity/history where privacy permits
Subscription
Account
```

No unnecessary heavy SaaS dashboard.

## PLATFORM-06 â€” PLANS-ENTITLEMENTS-001

```text
Anonymous capabilities
Free capabilities
Paid capabilities
Tool limits
File limits
Usage limits
Ads/no-ads
Premium capabilities
Batch capabilities
Entitlement service
```

## PLATFORM-07 â€” ADMIN-USERS-001

```text
Users
Account status
Plan
Usage
Subscription
Registration
Last activity
Administrative actions
```

## PLATFORM-08 â€” ADMIN-SUBSCRIPTIONS-001

```text
Subscriptions
Plans
Revenue
Renewals
Cancellations
Failed payments
Billing events
Audit history
```

## PLATFORM-09 â€” PRICING-001

```text
Pricing strategy
Pricing page
Plan comparison
Free vs paid positioning
Upgrade journey
Entitlement presentation
```

## PLATFORM-10 â€” BILLING-001

```text
Payment provider
Checkout
Subscription creation
Renewals
Cancellation
Payment webhooks
Idempotency
Invoices/receipts
Entitlement synchronization
Admin billing visibility
User subscription management
```

Recommended immediate sequence:

```text
UI-FOUNDATION-001        â† NOW
        â†“
UI-FILE-ROUTER-001
        â†“
UI-FILE-WORKFLOW-001
        â†“
UI-TOOLS-MIGRATION-001
        â†“
UI-NONFILE-TOOLS-001
        â†“
UI-HOMEPAGE-001
        â†“
UI-CATEGORIES-001
        â†“
UI-POLISH-001
        â†“
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
PUBLIC PRODUCT UI COMPLETE
â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        â†“
ADMIN / CMS
        â†“
AUTH + LIGHT USER DASHBOARD
        â†“
PLANS + ENTITLEMENTS
        â†“
PRICING
        â†“
BILLING
```
