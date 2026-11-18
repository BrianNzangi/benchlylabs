# CMS-001 Implementation Record

Implemented the initial production CMS vertical slice.

## Delivered

- Added Article, Page, and ContentCategory persistence with lifecycle fields, SEO metadata, scheduling timestamps, indexes, and factories.
- Added `ContentStatus` and an idempotent `content:publish-scheduled` command.
- Added server-side Markdown rendering through Laravel's installed CommonMark integration with raw HTML stripped and unsafe links disabled.
- Added public `/blog`, `/blog/{slug}`, `/blog/categories/{slug}`, and `/pages/{slug}` routes and Inertia pages. Public queries only expose published content whose publication time has arrived.
- Added canonical public content models and relationships without introducing a new editor dependency.

## Security and limitations

Content is stored as Markdown, not executable HTML. Public HTML is generated server-side and inserted only after the renderer's sanitization options. Admin CRUD screens, preview endpoints, media upload workflow, sitemap expansion, and category-management UI remain follow-up work; no external CMS or public authentication was introduced. Published slug mutation/redirect management is intentionally deferred until the admin workflow is added.

## Verification

Route and runtime verification should be rerun with the project's Herd PHP binary, followed by Pint, focused Pest tests, TypeScript, JavaScript tests, and the production Vite build before release.
