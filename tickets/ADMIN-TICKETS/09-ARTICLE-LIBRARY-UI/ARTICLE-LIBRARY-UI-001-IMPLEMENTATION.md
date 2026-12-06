# ARTICLE-LIBRARY-UI-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

### Article images

- Added an `articles` filesystem disk rooted at `public/uploads/articles`, matching the existing `ads` upload pattern and requiring no storage symlink.
- Added `featured_image_url` to `Article` as an appended accessor. Relative paths resolve through `asset('uploads/articles/...')`, so local HTTPS pages do not emit mixed-content image URLs.
- Added `ArticleCoverGenerator`, producing a 1200×675 SVG per article: category palette, gradient, abstract document shapes, category label, wrapped title and Benchly Labs footer.
- Updated `ArticleLibrarySeeder` to generate a cover for every seeded article. It preserves a custom uploaded image on re-seed and regenerates only when the image is null or still the generated cover.
- Added image upload, preview, replace and remove controls to the article editor. Validation accepts JPEG, PNG and WebP up to 4 MB.
- Old image files are deleted after a successful update, matching the advertisement upload pattern.
- Public blog cards, category cards and the article page now show the cover. The URL is also used for `og:image` and the `Article` JSON-LD image.

### Admin article list

- New `ArticleIndexRequest` validates `search`, `category`, `status`, `sort`, `per_page` and `page`.
- `ContentController::articles()` now filters by title/slug (case-insensitive, trimmed), category and status; sorts by recently updated, oldest updated or title; paginates 10/20/50 with `withQueryString()`.
- Each row includes image URL, category, status/label, human published and updated labels, and the public article URL.
- Human labels use `M j, Y` only (for example `Nov 17, 2026`). Scheduled articles read `Scheduled for …`; drafts read `Not published`. Relative time was removed after review.
- Rebuilt `resources/js/pages/admin/content/articles.tsx` with:
  - GET filter bar: search, category, status, sort, per page, Apply, Reset.
  - Table columns: Image, Title, Category, Status, Published, Updated, Actions.
  - Category pill and status pills (emerald published, slate draft, amber scheduled, rose archived).
  - Pagination with page links, current page, totals and “Showing X–Y”.
  - Empty states for no articles and no filter matches.
- Actions are icon-only with `aria-label`, native `title` and a styled hover/focus tooltip:
  - Edit, Preview, View live (published), Publish now, Move to draft, Archive.
  - Archive asks for confirmation.
  - No delete action was added because no article delete route exists.

### Shared UI

- Extracted the users-page `StatusBadge` into `resources/js/components/admin/status-badge.tsx` and reused it on both the users and articles pages.

## Important files

- `config/filesystems.php`
- `app/Models/Article.php`
- `app/Services/Content/ArticleCoverGenerator.php` (new)
- `database/seeders/ArticleLibrarySeeder.php`
- `app/Http/Requests/Admin/ArticleIndexRequest.php` (new)
- `app/Http/Controllers/Admin/ContentController.php`
- `app/Http/Controllers/PublicContentController.php`
- `resources/js/components/admin/content-editor.tsx`
- `resources/js/components/admin/status-badge.tsx` (new)
- `resources/js/pages/admin/content/articles.tsx`
- `resources/js/pages/content/blog.tsx`
- `resources/js/pages/content/category.tsx`
- `resources/js/pages/content/article.tsx`
- `tests/Feature/Admin/ArticleIndexTest.php` (new)
- `tests/Feature/Admin/ArticleImageTest.php` (new)
- `tests/Feature/EditorialLibraryTest.php`

## Routes and actions

No routes were added. The icon actions use the existing:
- `GET /admin/content/articles/{article}/edit`
- `GET /admin/content/articles/{article}/preview`
- `POST /admin/content/articles/{article}/publish`
- `POST /admin/content/articles/{article}/draft`
- `POST /admin/content/articles/{article}/archive`

## Configuration and deployment

- Added `filesystems.disks.articles`.
- Added `/public/uploads/articles` to `.gitignore`; covers are generated at seed time.
- Run `php artisan db:seed --class=ArticleLibrarySeeder --force` after deploying to generate the 25 SVG covers.
- Ensure `public/uploads/articles` is writable by the application user.
- No migration is required; `articles.featured_image` already existed.

## Verification

- `php artisan test --compact`: **547 passed, 4,761 assertions**.
- `tests/Feature/Admin/ArticleIndexTest.php`: 6 passed.
  - Search by title and slug, trimming, category and status filters.
  - Pagination at 10 per page and preserved `search`/`per_page` query parameters.
  - Title and recently-updated sorting.
  - Human date labels, category/status/image props, scheduled/draft labels.  - Overlong search validation and admin authorization.
- `tests/Feature/Admin/ArticleImageTest.php`: 6 passed.
  - Upload, replace (old file deleted), remove (file deleted).
  - Non-image and over-4 MB rejection.
  - Public blog and article image/SEO image props.
- `tests/Feature/EditorialLibraryTest.php`: 8 passed, including every seeded article having an existing SVG cover and custom covers surviving a re-seed.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: client and SSR bundles succeeded.
- `php artisan inertia:check-ssr`: running.
- `php artisan seo:audit --url=https://benchlylabs.test`: all 7 checks passed.
- Live checks: blog cards and article hero render HTTPS cover URLs; `/uploads/articles/covers/what-is-a-pdf.svg` returns 200.

## Limitations

- There is no article delete action or route; archive is the destructive action currently available.
- Archive uses `window.confirm` rather than a custom dialog.
- Hover labels use `title` plus a styled tooltip; native `title` remains the fallback if the tooltip is clipped by the table’s horizontal scroll container.
- Generated covers are SVG graphics, not photographs. Uploading a replacement is supported when a photographic or custom image is preferred.
- Re-running the seeder preserves a custom uploaded image but regenerates the cover if the image was removed (null), which restores the “every article has an image” state.

## Follow-up - 28 November 2026

- Published and Updated now render absolute dates only (for example, `Nov 17, 2026`); relative wording such as `3 minutes ago` was removed.
- `ArticleIndexTest` asserts the `M j, Y` format.
- Full suite re-run: 547 passed, 4,761 assertions.
