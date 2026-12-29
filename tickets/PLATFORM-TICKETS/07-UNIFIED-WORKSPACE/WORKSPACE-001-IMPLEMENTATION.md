# WORKSPACE-001 - Implementation Record

## Outcome

Benchly Labs now uses a single unified workspace at `/workspace` for every PDF and document app. The separate `/pdf` and `/documents` landing pages were removed, document generators live inside the workspace shell, and the workspace sidebar exposes top-level task groups under **All Benchly Labs Apps By Task**.

Completed on 2026-12-28.

## Routes and URL structure

- `GET /workspace` renders the unified workspace (`tools/workspace/apps`) containing all 19 enabled apps: 16 PDF tools grouped by function plus the 3 Documents generators.
- `GET /workspace/{slug}` resolves enabled tools across both `ToolCategory::Pdf` and `ToolCategory::Documents`.
- Every `Tool::route()` now returns `/workspace/{slug}`.
- Legacy URLs return permanent `301` redirects:
  - `/pdf` -> `/workspace`
  - `/pdf/{slug}` -> `/workspace/{slug}`
  - `/documents` -> `/workspace`
  - `/documents/{slug}` -> `/workspace/{slug}`
- Existing private processing endpoints such as `POST /pdf/...` and `POST /documents/render` remain unchanged as internal action routes.
- Removed public section redirects now point legacy image/text/developer/generator paths to `/workspace`.
- Header navigation category routes, tool links, breadcrumbs, homepage links, error-page links, tool result links, handoff routes, and seeded guide/article links use `/workspace`.
- Sitemap, `llms.txt`, AI readability audit paths, and structured data use the new workspace canonical URLs.

## Workspace sidebar

- Replaced the previous guide card and `Browse categories` list with a top-level accordion titled **All Benchly Labs Apps By Task**.
- Top-level task groups:
  - Organize (4)
  - Optimize (1)
  - Convert (4)
  - Edit (4)
  - Security (2)
  - Intelligence (1)
  - Documents (3)
- Each task row shows a layered icon, task name, tool-name summary, count badge, and chevron.
- Expanding a task renders its tools inline with icon, name, description, and an **Open** link; selecting a task also filters the main workspace list to that group.
- Added the `documents` icon mapping (`FileText`) to `app-icon` metadata and updated workspace copy to reference PDF and document apps.
- Workspace search, shortcuts, and the "Every app in one place" list include the document generators.

### Sidebar spacing and alignment pass

- Increased vertical breathing room between task rows and expanded child links (`py-3`, larger spacing, larger title/description text).
- Reworked task icons so the primary icon's left edge is clean and the decorative stacked layers peek to the right, aligning the left edge of every task row with the section title.
- Expanded tool links now use the same icon rail, horizontal padding, and title column as their parent task row: icon left edges align with the task icon and the section title, while child titles align exactly under the task title (`Documents` / `Invoice Generator` / etc.). Removed the old left-border indentation that caused the misalignment.

### Browse by category section

- Added a separate **Browse by category** sidebar section with the two top-level categories:
  - **PDF Tools** (16 tools)
  - **Documents** (3 tools)
- Each category row uses the shared aligned icon/title/count/chevron pattern and expands inline on click to list every tool in that category with an **Open** link.
- Only one category dropdown is expanded at a time; clicking the active category closes it.
- Category data is supplied by `PublicPageController::workspaceCategories()` as `categories` on the workspace page and `appCategories` on tool pages, so the same category browser works in both the workspace page and the Apps overlay opened from any tool page.

### Task grouping rework

- Reworked the PDF task taxonomy in `ToolFunction` and `ToolRegistry` to match the reference task-model names:
  - **Convert** (4): PDF to JPG, JPG to PDF, Convert to Word, Word to PDF.
  - **Edit** (7): Merge PDF, Split PDF, Rotate PDF, Delete PDF Pages, Add Page Numbers, Watermark PDF, Create PDF.
  - **Compress and optimize** (1): Compress PDF.
  - **Protect** (2): Protect PDF, Unlock PDF.
  - **Extract** (2): OCR PDF, Extract PDF Pages.
  - **Create documents** (3): Invoice Generator, Receipt Generator, Quotation Generator.
- Removed the old Organize, Optimize, Security, Intelligence, and Create task labels from the workspace taxonomy. `ToolFunction::cases()` now orders tasks as Convert, Edit, Compress and optimize, Protect, Extract, Create documents.
- Updated workspace task groups, homepage featured groups, header mega-menu groups, and file-route recommendation groups/labels to use the same naming and grouping.
- Updated sidebar/group icon mappings for the new `extract` group and removed obsolete task icon keys.
- Updated unit/feature/static tests for the new counts, names, order, routes, and grouped tools.

### Invoice and document canvas editor - 2026-12-28

- Replaced the old side-by-side form-card + preview layout in `DocumentWorkspace` with an editable document canvas as the primary workspace surface.
- Added `resources/js/components/documents/document-canvas.tsx`:
  - White invoice/receipt/quotation sheet styled by the selected template and accent colour.
  - Inline editable title/number, logo upload area (`Add Your Logo`), business details (`Who is this from?`), customer/Bill To fields, document dates and metadata, line-item table, discount/charges, amount paid, totals, notes, terms, payment details, and type-specific sections.
  - Shared alignment and typography cues from the reference invoice layout: logo and sender at left, title/summary fields at right, dark-accent line-item header, full-width `+ Line Item` row, notes/terms at lower left and totals at lower right.
- Moved document configuration into the persistent sidebar:
  - **Template** picker with single-column template cards.
  - **Accent colour** presets plus a custom colour picker (`Custom accent colour`).
  - Logo is uploaded from the canvas `Add Your Logo` area; the duplicated sidebar logo filename/preview/Remove block was removed, with a hidden file input retained for canvas-triggered selection.
  - **Document setup** for currency and paper size.
  - **Summary** with live totals and totals breakdown.
- Extended the document schema to accept any valid 6-digit hex accent colour (`#RRGGBB`) while continuing to normalize to lowercase and reject malformed colours.
- Preserved document validation, logo type/size validation, PDF generation/flash result, print, New task reset, currency/template/paper size limits, and private `/documents/render` processing.
- Added/updated tests for custom accent colours and the editable canvas/sidebar controls.

Verification on 2026-12-28:

- Document-focused Pest suites passed (90 tests, 454 assertions at the document unit/controller/generator pass), plus the broader workspace test set passed.
- `pnpm exec tsc --noEmit`, `pnpm run build`, and `vendor/bin/pint --dirty --format agent` passed.
- Headless Chrome CDP verified:
  - Invoice workspace renders the invoice canvas with `INVOICE`, `Bill To`, logo upload target, and line-item table.
  - Template picker contains 5 invoice templates and selecting Modern updates the canvas accent.
  - Custom accent colour `#ff5500` updates the canvas and is accepted by PDF generation.
  - Logo upload previews on the canvas.
  - Invoice generated from the canvas/sidebar (`invoice-inv-001.pdf`).
  - Receipt and quotation editors render editable canvases in the workspace shell with zero console errors.
- Sticky workspace bar polish: `ToolWorkspaceHeader` now keeps its sticky positioning and includes a 24px workspace-coloured gap strip below the bar, with matching `mb-6` spacing, so the invoice canvas never touches the floating bar while scrolling.
- Template selection now uses the shared Radix `Select` dropdown (`#document-template`) instead of the stacked template cards. Options retain name, description, and miniature layout swatch, and the selected option is highlighted with a muted `bg-slate-100` background plus semibold text so the active template is obvious inside the open dropdown. Selected-state styling applies to shared select items across document setup as well.
- Document success flow now uses the shared result workflow (`ToolProgressPanel` / `ToolResultWorkspace` plus `ToolResultSidebar`) instead of the old green inline banner. Results show filename, pages, total, line items, Download action, Keep editing, New task, and Delete my files; the Print action is preserved as an additional result action. Keep editing returns to the editable canvas with the entered document content and logo preserved. New task and Delete my files reset the document and return to the canvas.
- Line-item table now contains only **Item, Qty, Unit, Rate, Amount** (plus row remove). Per-line Discount and Tax columns were removed; **Tax** rate and **Discount** controls now live in the Totals section, with tax applying to all lines and document discount using the existing document-level discount calculation.
- Replaced native dropdown selects in the document canvas with the shared shadcn/Radix `Select` primitives (`Select`, `SelectTrigger`, `SelectContent`, `SelectItem`) for the document discount type; the legacy `LineItemsEditor` discount selector was also migrated.
- Reworked the Totals section to match the reference invoice layout:
  - Subtotal row
  - Discount input group with a `Repeat2` refresh/switch button between percentage and fixed amount
  - Tax input group with the same percentage/amount switch
  - Shipping input row with currency prefix
  - Total, Amount paid/received, and balance/change rows beneath
- Reworked the percentage/amount switches to preserve the equivalent numeric value using the active currency's precision; percentage tax and fixed tax operate at document level while legacy per-line tax calculations remain compatible when no document tax is set.
- Added `documentTax` to the document schema, authoritative calculator, live browser calculator, and totals tests (percentage and fixed tax allocation across lines).
- Shipping maps to the `Shipping` charge entry, with additional custom charges still supported below it.

### Signature template, document fonts and table amount fix - 2026-12-28

- Renamed the `standard` template display name from **Standard** to **Signature** (id remains `standard` for backward compatibility) and redesigned its rendered PDF layout:
  - Full-bleed soft header panel with logo/company details on the left and right.
  - Recipient block on the left below the logo; title, invoice number and metadata stacked at right.
  - Clean item table with Description / Qty / Rate / Amount columns and row rules, without Discount/Tax columns.
  - Accent-coloured Total emphasis and muted subtotal/discount rows, with payment sections below.
  - Added PDF rectangle operator support for the header panel while keeping continuation pages compatible.
- Added selectable document fonts matching the embedded fonts available in Create PDF:
  - Inter, Lora, JetBrains Mono, and DejaVu Sans fallback.
  - Added `documents.generation.fonts` configuration, validation via `fontFamily` on the document schema, Python renderer font selection/embedding names, sidebar font dropdown, and live canvas font preview.
  - New documents default to Inter; existing fixture payloads without `fontFamily` still render with DejaVu fallback.
- Fixed table Amount column semantics: line rows now display gross `quantity × rate` (`grossMinor`) and are not affected by document-level Discount or Tax controls in Totals; those controls affect only totals.
- Updated render model tests, document schema/font tests, generator tests, and temporary render verification assets.
- Result workspace polish: removed the redundant Print action block below the result file table (and the always-disabled Print action from the editor sidebar), and applied the same sticky result-bar gap treatment (`mb-6` + 24px `bg-workspace` strip) used by the floating workspace bar so the result table maintains a consistent gap while scrolling.

## Document generator workspace shell

- Wrapped `DocumentWorkspace` (Invoice, Receipt, Quotation) in `ToolWorkbench` with the shared Apps rail, persistent sidebar, workspace header, and inline form handling.
- Document pages now use `AppLayout showHeader={false} showFooter={false}` and receive `appGroups` plus `fileActionManifest` from `PublicPageController`.
- Sidebar contains:
  - Primary **Download PDF** action.
  - **Print** and **New task** actions.
  - Document summary (type/number, template, paper size, currency, live total).
  - Privacy note.
- Workspace header shows the generator name, current document summary, busy state, New task, and download action.
- Generator editing, validation, preview, document rendering, and `POST /documents/render` behavior remain intact.
- All existing document generator fields, templates, currency support, logo upload, and validation rules are unchanged.

## Important files

- `routes/web.php`
- `app/Http/Controllers/PublicPageController.php`
- `app/Support/Tools/Tool.php`
- `app/Support/Tools/ToolRegistry.php`
- `app/Support/Navigation/MainNavigation.php`
- `app/Support/Seo/LlmsTxt.php`
- `app/Console/Commands/AuditAiReadability.php`
- `resources/js/pages/tools/workspace/apps.tsx` (moved from `pages/tools/pdf/apps.tsx`)
- `resources/js/components/tools/tool-apps-sidebar.tsx`
- `resources/js/components/tools/tool-apps-workspace.tsx`
- `resources/js/components/tools/tool-workbench.tsx`
- `resources/js/components/documents/document-workspace.tsx`
- `resources/js/lib/tool-apps.ts`
- `database/seeders/*` internal `/workspace` links
- `tests/Feature/CategoryDiscoveryTest.php`
- `tests/Feature/DocumentGeneratorsTest.php`
- `tests/Feature/PublicPagesTest.php`
- `tests/Feature/ToolWorkbenchTest.php`
- `tests/Unit/ToolRegistryTest.php`

## Verification

- Full Pest suite: **791 tests passed, 7,696 assertions**.
- `pnpm exec tsc --noEmit` passed.
- `pnpm run build` passed (client and SSR).
- `vendor/bin/pint --dirty --format agent` passed.
- Headless Chrome CDP verification passed with zero console errors:
  - `/workspace` renders **All Benchly Labs Apps By Task** with all seven groups.
  - Documents group expands to Invoice Generator, Receipt Generator, and Quotation Generator; links point to `/workspace/...`.
  - Selecting Documents filters the workspace to the three generators.
  - Invoice Generator opens in the workspace shell with Apps rail and sidebar, and generated an invoice PDF (`invoice-inv-001.pdf`) from the sidebar download action.
  - Receipt Generator and Quotation Generator render in the workspace shell.
  - `/pdf` and `/documents/invoice-generator` redirect to the workspace routes.
  - Existing PDF tool `/workspace/merge` still renders in the shared workspace shell.
- Visual screenshots reviewed for the workspace task sidebar and invoice editor shell.

### Dark mode workspace and paper surfaces - 2026-12-28

- Fixed the tool workspace background in dark mode by introducing a `--workspace-bg` token (`#F5F5F5` light / `#0F1015` dark) used by `.bg-workspace`, including sticky gap strips on the workspace header and result bar.
- Added a `.paper-surface` token scope that restores the light palette for document canvases, PDF editor pages, page thumbnails, and document previews. Paper surfaces stay white with accurate dark-on-white text in both themes.
- Adapted translucent white controls and hover states to use `bg-(--surface)/...` / `hover:bg-(--surface)/...`, and kept number badges, tooltips and skipped-page labels dark in dark mode.
- Updated brand, Create PDF and document generator regression assertions; verified dark workspace, Create PDF and invoice canvas screenshots with zero console errors.

### Apps sidebar toggle and mobile drawer - 2026-12-29

- Moved the "Your apps" navigation into a sidebar controlled by a new sidebar icon button placed to the right of the theme switcher in the workspace and tool page headers.
- Desktop workspace: sidebar is open by default, collapses/expands with the header icon or Apps rail button, and updates the grid columns accordingly.
- Smaller devices: the apps sidebar is hidden by default and opens as a fixed overlay drawer with a backdrop, close button, and Escape-key dismissal.
- Tool pages: the header sidebar icon opens the unified apps workspace and shows the apps sidebar as a drawer on smaller screens; closing the drawer keeps the apps workspace open, and links still navigate normally.
- Added `SidebarLeft` icon support from the existing Hugeicons package and updated workspace/sidebar regression assertions.

### Tool controls sidebar drawer - 2026-12-29

- Extended the header sidebar toggle to the tool controls sidebar (`ToolSidebar` / `ToolResultSidebar`):
  - Desktop: tool settings sidebar is visible by default, collapses/expands from the header icon, and the workspace grid expands to fill the space.
  - Smaller devices: tool controls are hidden by default and open as a fixed left drawer with backdrop, close button, and Escape-key dismissal instead of stacking above the workspace.
  - The rail Apps button still opens the unified apps workspace, where the apps sidebar remains a drawer on smaller devices.
- Added `id="tool-sidebar"` to both tool sidebar variants for header aria-controls wiring and updated workbench tests.

## Notes and limitations

- Internal processing POST routes retain their existing `/pdf/...` and `/documents/render` paths to avoid breaking established request contracts; these are not public pages.
- Legacy public URLs redirect with `301` rather than returning `404` to preserve bookmarks and inbound links.
- Existing content stored in a production database may still contain old `/pdf/...` links in article/page HTML; those links resolve through the permanent redirects.
