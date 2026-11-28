# PUBLIC-PAGE-ROUTING-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

- `GET /pages` returns a permanent 301 redirect to `/`. There is no public pages directory; `sitemap.xml`, `llms.txt` and the CMS remain the discovery paths.
- `GET /pages/about` returns a permanent 301 redirect to `/about`. `/about` is the single canonical URL, matching the existing `sitemap.xml` behaviour that already excluded the about page from `/pages/...`.
- Route registration order keeps the exact `/pages` and `/pages/about` routes ahead of the `/pages/{slug}` wildcard, so the redirects win.
- All other published pages still resolve at `/pages/{slug}`.
- Draft, scheduled and archived pages still return 404 because the public scope filters them out. They are not redirected to the homepage, avoiding soft-404s for search engines.
- Public 404, 403, 500 and 503 responses now render the `error` Inertia component with the existing public header, footer and consent banner. The page is marked `noindex, nofollow`, shows the status code, and offers links back to the homepage and PDF tools.
- JSON requests, non-GET requests and `/admin/*` or `/api/*` paths keep the framework's default error handling.
- The redirect helper closure moved above the `/pages` routes so it is defined before use.

## Important files

- `routes/web.php`
- `app/Providers/AppServiceProvider.php`
- `resources/js/pages/error.tsx` (new)
- `tests/Feature/PublicPagesTest.php`
- `tests/Feature/AiDiscoverability/PageMetadataTest.php`

## Verification

- `php artisan test --compact tests/Feature/PublicPagesTest.php tests/Feature/AiDiscoverability/PageMetadataTest.php`: 34 passed, 295 assertions.
  - `/pages` and `/pages/about` return 301 to `/` and `/about`.
  - An archived page returns 404 and renders the `error` component with `status` 404.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: passed for both the client and SSR builds.
- Live Herd check:
  - `GET http://benchlylabs.test/pages` → 301 → `https://benchlylabs.test/`.
  - `GET http://benchlylabs.test/pages/about` → 301 → `https://benchlylabs.test/about`.
  - `GET http://benchlylabs.test/nope-xyz` → 404 with `data-page` component `error` and prop `status` 404.

## Deviations

- No public pages index was built; the request was interpreted as routing hygiene rather than a new listing page.
- No redirect table was introduced. The about alias is a single explicit route because it is the only promoted page with a short public URL today.

## Limitations

- Renaming a page slug still breaks existing links; there is no slug-history redirect.
- Archived pages return 404 rather than 410.
- The branded error component relies on client-side rendering unless SSR is running.

## Deployment notes

- No database changes or seeders are required.
- Clear the route cache after deploying: `php artisan route:clear` (or run the normal deployment cache rebuild).
- The error page is shipped in the production build; run `pnpm run build` during deployment as usual.
