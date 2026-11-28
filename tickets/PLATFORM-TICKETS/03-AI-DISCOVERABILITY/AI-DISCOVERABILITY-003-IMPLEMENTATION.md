# AI-DISCOVERABILITY-003 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

- `App\Support\Seo\SeoData` now carries page type, image, published/modified dates and JSON-LD. It automatically prepends `Organization` and `WebSite` to every page.
- `App\Support\Seo\StructuredData` builds `Organization`, `WebSite`, `WebPage`, `AboutPage`, `CollectionPage`, `WebApplication`, `Article`, `BreadcrumbList` and `FAQPage` objects.
- `SeoHead` renders description, robots, canonical, Open Graph, article times, Twitter card and JSON-LD scripts with `<` escaped in the JSON.
- `PublicPageController` adds `WebApplication` and breadcrumbs to tool pages, `CollectionPage` and breadcrumbs to `/pdf`, and `WebPage` to the home page.
- `PublicContentController` now supplies metadata and JSON-LD for blog, category, article and page routes, and wraps them in the public layout through the React components.
- Stored `canonical_url` and `featured_image` values are honoured when present.
- Article previews pass `noindex, nofollow, noarchive` metadata from the admin controller.
- `AboutPageSeeder` publishes `/about` with plain-language copy. `PublicContentController::about()` renders it with `AboutPage` structured data and a `/about` canonical.
- The footer now links to About.
- The style and text sizes in the content pages were brought into line with the existing public pages.

## Route

- `GET /about` → `PublicContentController::about`

## Content decisions

Per the approved scope, the About page does not mention location, funding model, retention figures or contact details. The `Organization` JSON-LD likewise omits address and contact properties.

## Verification

- `tests/Feature/AiDiscoverability/PageMetadataTest.php`: 8 passed.
  - About metadata, canonical and `AboutPage` schema.
  - Unpublished About returns 404.
  - Article metadata, dates, `Article` schema and breadcrumbs.
  - Stored canonical override.
  - Blog/category metadata and `CollectionPage`.
  - Preview `noindex`.
  - Home `Organization`/`WebSite`/`WebPage`.
  - Tool `WebApplication`/breadcrumbs.
- Raw SSR checks on `/about`: 4 JSON-LD scripts, `AboutPage`, `Organization`, canonical and `og:site_name` present.
- Raw SSR check on `/pdf/merge`: `WebApplication` and `BreadcrumbList` present.
- `php artisan test --compact`: 525 passed.
- `vendor/bin/pint --dirty --format agent`: passed.

## Deployment notes

- Run `php artisan db:seed --class=AboutPageSeeder --force` once in production.
- Run `php artisan migrate --force` before the seeders.
- `APP_URL` must be canonical; JSON-LD and canonical URLs use it.

## Limitations

- The `Organization` schema has no `sameAs` links because no verified social profiles were provided.
- The About page is CMS-managed, so edits after seeding are not overwritten by the seeder unless the seeder is run again.
