# ARTICLE-LIBRARY-UI-001 — Article images and admin library controls

## Status

Specification.

## Goal

Make `/admin/content/articles` usable for a real editorial library: every article has an image, the list can be filtered and paginated, times are readable, and row actions are compact and discoverable.

## Requirements

- Give every seeded article a cover image and allow admins to upload, replace or remove an article image.
- Show images in the admin table, public blog cards, category cards and the article page.
- Use the image for `og:image` and the `Article` JSON-LD image.
- Add filters: title/slug search, category, status, sort and per-page.
- Add pagination with preserved query parameters and visible counts.
- Replace raw ISO timestamps with human-readable labels.
- Add a Category column and a status pill.
- Add an Actions column with icon-only buttons and hover labels.
- Keep the actions limited to existing routes: edit, preview, publish, draft, archive.

## Acceptance criteria

- All 25 seeded articles have a unique branded SVG cover.
- Uploading an image stores it and replacing/removing it deletes the old file.
- `/blog`, `/blog/categories/{slug}` and `/blog/{slug}` show the cover.
- The admin list filters, sorts, paginates and preserves filters in the URL.
- Times read like `Sep 1, 2026 · 3 months ago`; drafts read `Not published`.
- Category and status render as pills.
- Actions are icons with accessible labels and hover tooltips.
- Full test suite, build and SSR audit pass.
