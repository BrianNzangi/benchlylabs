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

## Notes and limitations

- Internal processing POST routes retain their existing `/pdf/...` and `/documents/render` paths to avoid breaking established request contracts; these are not public pages.
- Legacy public URLs redirect with `301` rather than returning `404` to preserve bookmarks and inbound links.
- Existing content stored in a production database may still contain old `/pdf/...` links in article/page HTML; those links resolve through the permanent redirects.
