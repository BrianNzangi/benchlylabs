# PUBLIC-PAGE-ROUTING-001 — Pages directory, about alias and branded errors

## Request

Source: user request on 28 November 2026 about `https://benchlylabs.test/pages`.

- `/pages` renders 404 Not Found.
- Define how `/pages/about` should behave when a page is deleted or unpublished.

## Accepted scope

- `GET /pages` permanently redirects (301) to `/`.
- `GET /pages/about` permanently redirects (301) to `/about`, making `/about` the single canonical URL.
- Other published pages continue to be served at `/pages/{slug}`.
- Unpublished or archived pages keep returning 404, stay out of `sitemap.xml`, and are not redirected.
- Laravel 404, 403, 500 and 503 responses render a branded Inertia error page for public requests.

## Deferred

- A public `/pages` index listing every standalone page.
- Stored redirects/aliases for renamed slugs.
- `410 Gone` responses for archived content.
