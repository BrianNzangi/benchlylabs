# AI-DISCOVERABILITY-005 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

- The shared `ToolFaq` component now renders `FAQPage` JSON-LD from the same FAQ array it displays. Visible copy and structured data cannot drift.
- `ToolFaq` builds an absolute `@id` from the shared `appUrl` prop and the current path.
- `MergeSupportingContent` now uses `ToolFaq` instead of duplicating the FAQ markup.
- The Create PDF page gained five visible FAQs covering page limits, images, when uploads happen, deletion and moving elements.
- All 16 PDF tool pages render a visible FAQ block and therefore FAQ structured data.
- `GuidePageSeeder` publishes the answer-shaped guide "Which free PDF tool do I need?" with a decision table, task-by-task guidance and links to every tool.
- The guide is a CMS Page at `/pages/choose-the-right-pdf-tool`, so it needs no author user and can be edited in the admin.
- `llms.txt` now classifies published pages: the guide appears under `## Guides`, while terms and privacy remain under `## Policies`.
- The PDF category page links to the guide.

## Important files

- `resources/js/components/tools/tool-supporting-content.tsx`
- `resources/js/components/tools/pdf/merge-supporting-content.tsx`
- `resources/js/pages/tools/pdf/create.tsx`
- `resources/js/pages/tools/category.tsx`
- `database/seeders/GuidePageSeeder.php` (new)
- `app/Support/Seo/LlmsTxt.php`
- `app/Console/Commands/AuditAiReadability.php`

## Verification

- `tests/Feature/AiDiscoverability/ToolContentTest.php`: 3 passed.
  - Guide metadata, canonical and tool links.
  - Guide under `## Guides`, legal pages under `## Policies`.
  - `ToolFaq` renders `FAQPage` and every tool page uses the shared FAQ component.
- `php artisan seo:audit --url=https://benchlylabs.test`: `/pdf/merge` contains `"@type":"FAQPage"`.
- Raw SSR check on `/pdf/merge`: `FAQPage` and the first FAQ question are present.
- Raw SSR check on the guide: canonical URL and `/pdf/merge` link are present.
- `php artisan test --compact`: 525 passed.
- `vendor/bin/pint --dirty --format agent`: passed.

## Deviations

- The planned PHP `ToolContent` registry was not introduced. The existing pages already contained rich guidance and FAQs, so the structured data is now derived from the visible FAQ data through `ToolFaq`. This avoids maintaining a second copy of every answer in PHP.
- The cornerstone content is a CMS Page rather than a blog article, because articles require an author user and the guide does not need an author box.
- `tests/Feature/ToolWorkbenchTest.php` now asserts the shared `ToolFaq` component and a representative question instead of the literal "Frequently asked questions" heading, which moved into the shared component.

## Deployment notes

- Run `php artisan db:seed --class=GuidePageSeeder --force` once in production.
- The guide is editable at `/admin/content/pages` after seeding.
- The `FAQPage` script is rendered in the page body through SSR. If SSR is unavailable, the script is still produced by the client, but crawlers that do not execute JavaScript will not see it.

## Limitations

- FAQ answers that are React nodes rather than plain strings are omitted from `FAQPage`, because schema answers must be text. All current tool FAQs are strings.
- The guide's FAQ section is plain Markdown and does not emit a separate `FAQPage`; only the tool pages do.
- There is no automated test for the guide copy after an editor changes it in the CMS.
