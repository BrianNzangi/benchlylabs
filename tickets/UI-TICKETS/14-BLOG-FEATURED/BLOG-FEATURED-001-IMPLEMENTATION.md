# BLOG-FEATURED-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

### Blog page

- `/blog` no longer renders the category pill navigation or the paginated 12-per-page all-articles grid.
- The page now renders:
  - A **Featured guides** section with up to three public featured articles, newest first.
  - One **section per category**, with the category name and description on the left and an “All articles (N) →” link to `/blog/categories/{slug}` on the right, followed by the three newest articles in that category.
- Empty categories are hidden from the page.
- The empty state is still shown when there is nothing to list.
- Category pages (`/blog/categories/{slug}`) are unchanged.
- SEO metadata for `/blog` is unchanged (`CollectionPage` + breadcrumbs), and the canonical is always `https://benchlylabs.test/blog`.

### Featured articles

- `articles.featured` boolean column, default `false`, indexed.
- `Article` casts `featured` to boolean.
- The article editor’s **Publishing** panel now has a “Feature on blog” checkbox with a hint that featured articles appear in the Featured guides row. The flag saves with the normal form, including “Publish now” and “Save as draft”.
- Pages (`kind="page"`) do not render the control and ignore the field server-side.
- Only public (published and past publication time) articles are eligible for the featured row.
- The three seeded features are `what-is-a-pdf`, `merge-pdfs-without-losing-quality` and `make-scanned-pdf-searchable`.

### Query shape

`PublicContentController::blog()` now:

- Loads up to three featured public articles with their category.
- Loads categories with `withCount` of public articles and their three newest public articles via a limited eager load.
- Maps articles to the shared `ArticleCardData` shape through `articleCards()`, so full article bodies and SEO fields are no longer serialized into the page props.

## Important files

- `database/migrations/2026_11_28_184744_add_featured_to_articles_table.php` (new)
- `app/Models/Article.php`
- `app/Http/Controllers/PublicContentController.php`
- `app/Http/Controllers/Admin/ContentController.php`
- `resources/js/pages/content/blog.tsx`
- `resources/js/components/admin/content-editor.tsx`
- `database/seeders/ArticleLibrarySeeder.php`
- `tests/Feature/EditorialLibraryTest.php`
- `tests/Feature/Admin/ContentEditorTest.php`
- `tests/Feature/Admin/ArticleImageTest.php`

## Routes and configuration

- No route changes.
- No new configuration or environment variables.
- `/blog` props are now `featured` and `categories`; the previous `articles` paginator prop is gone.
- Each category prop is `{name, slug, description, public_articles_count, articles}`.
- Each article card prop is `{id, title, slug, excerpt, featured_image_url, category}`.

## Security and data handling

- The featured flag is validated as `nullable|boolean` on article create/update only.
- Omitting the field leaves the stored value unchanged, so API/older requests cannot accidentally clear it.
- Public featured queries reuse the existing `public()` scope, so drafts, scheduled, archived and future-dated articles never leak into the featured row.
- No new authorization surface: the existing admin middleware and controller rules still guard the editor.

## Verification

- `php artisan migrate`: added `articles.featured` with its index.
- `php artisan db:seed --class=ArticleLibrarySeeder`: updated the 25 existing articles and set exactly three featured slugs.
- `php artisan test --compact tests/Feature/EditorialLibraryTest.php tests/Feature/Admin/ContentEditorTest.php tests/Feature/Admin/ArticleImageTest.php tests/Feature/AiDiscoverability/PageMetadataTest.php`: **37 passed, 722 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: client and SSR bundles built successfully.
- Restarted the Inertia SSR server so it loaded the new bundle, then `php artisan seo:audit --url=https://benchlylabs.test`: **all 7 checks passed**.
- Live checks on `https://benchlylabs.test/blog`: HTTP 200 with SSR markup (`data-server-rendered="true"`); rendered HTML contains “Featured guides”, all five category headings, category links and “All articles (…)”; the old “Article categories” pill nav is gone. Page props contain three featured articles (`make-scanned-pdf-searchable`, `merge-pdfs-without-losing-quality`, `what-is-a-pdf`) and five category sections with counts of 5.
- The full suite was not run in this session; the user should run `php artisan test --compact` to confirm.

## Production requirements

- Run `php artisan migrate`.
- Run `php artisan db:seed --class=ArticleLibrarySeeder` to flag the three seeded articles on an existing installation (the seeder is idempotent and preserves custom cover images).
- Rebuild frontend assets with `pnpm run build`.
- Restart the Inertia SSR process (`php artisan inertia:stop-ssr` then `php artisan inertia:start-ssr`) so it serves the new bundle.

## Test adjustments

- `EditorialLibraryTest` now asserts the featured row, the per-category article lists and the removal of the `articles` paginator prop. Added coverage for the three seeded featured slugs and for excluding unpublished featured articles.
- `ContentEditorTest` covers saving/toggling the flag and leaving it unchanged when omitted.
- `ArticleImageTest` now reads the cover URL from `categories.0.articles.0.featured_image_url`, matching the new blog prop shape.
- The stale static card assertions in `EditorialLibraryTest` were aligned with the current `ArticleCard` markup: the subtitle uses `text-brand-accent`, and the card now uses rounded corners. The three-column, shared-card and `SiteContainer` assertions remain.

## Limitations and deviations

- Public articles without a category are no longer listed on `/blog` unless they are featured. They remain reachable by direct URL and on the article page. Seeded content and normal editorial use require categories.
- The featured row is capped at three newest public featured articles; marking more than three is allowed but only the newest three display.
- Featured articles can also appear inside their category’s three-card section; the row is a highlight, not an exclusion.
- There is no featured indicator in the admin article table; the control lives in the editor as requested.
