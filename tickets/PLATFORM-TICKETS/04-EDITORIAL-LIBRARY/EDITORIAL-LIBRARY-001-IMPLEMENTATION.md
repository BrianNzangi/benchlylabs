# EDITORIAL-LIBRARY-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

### Categories

`ContentCategorySeeder` seeds five categories and removes the empty placeholder:

| ID | Name | Slug |
| --- | --- | --- |
| 2 | PDF Basics | `pdf-basics` |
| 3 | Organize & Merge | `organize-merge` |
| 4 | Compress & Convert | `compress-convert` |
| 5 | Edit & Secure | `edit-secure` |
| 6 | OCR & Scans | `ocr-scans` |

The placeholder `ad` / `ds` category was deleted because it had no articles. The seeder only deletes it when `whereDoesntHave('articles')` is true.

### Articles

`ArticleLibrarySeeder` publishes 25 articles, five per category. Bodies live in `database/seeders/articles/<category>/<slug>.md`; the seeder reads them and upserts by slug.

- Author: the first administrator (`Benchly Labs Admin`, id 1).
- Status: published.
- Publish dates: staggered from 1 September 2026 to 17 November 2026.
- Featured image and canonical URL: null.
- Every article has a unique SEO title, SEO description, excerpt and “Last reviewed” line.
- Body length ranges from roughly 800 to 1,150 words, with headings, step-by-step guidance, comparison or limits tables, common mistakes and FAQ sections.
- All 25 article slugs are referenced by at least one sibling article.
- All 16 PDF tool routes are linked from the library.

### Blog discoverability

`PublicContentController::blog` now passes categories with public article counts, and `/blog` renders a category link row with counts. This prevents the category pages from being orphaned.

## Important files

- `database/seeders/ContentCategorySeeder.php`
- `database/seeders/ArticleLibrarySeeder.php`
- `database/seeders/articles/**/*.md` (25 files)
- `app/Http/Controllers/PublicContentController.php`
- `resources/js/pages/content/blog.tsx`
- `tests/Feature/EditorialLibraryTest.php`

## Commands

```bash
php artisan db:seed --class=ContentCategorySeeder
php artisan db:seed --class=ArticleLibrarySeeder
```

In production, add `--force`.

## Verification

Database after seeding:

- 5 categories, IDs 2–6.
- 25 articles.
- 5 articles per category.
- 1 distinct author.
- Published dates from 2026-09-01 to 2026-11-17.

Tests:

- `tests/Feature/EditorialLibraryTest.php`: 6 passed.
  - Five categories, 25 published articles, five per category, all attributed to the admin.
  - Idempotent re-run.
  - Placeholder cleanup.
  - Complete metadata, body length above 600 words, tool link and review line.
  - `/blog` with 12 articles and five category links; article and category routes.
  - Sitemap and `llms.txt` inclusion.
- Full suite: 532 passed, 4,492 assertions.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: client and SSR bundles succeeded.
- `php artisan seo:audit --url=https://benchlylabs.test`: all 7 checks passed.
- Live checks: `/blog` SSR includes all five categories and counts; `/blog/what-is-a-pdf` SSR includes the `Article` schema and sibling links.

## Limitations and deviations

- The library was delivered as one ticket rather than separate tickets per category.
- Articles are roughly 800–1,150 words, below the 1,200–1,800 target discussed in planning. They remain structured, practical and non-stub; the test enforces a 600-word minimum.
- Re-running `ArticleLibrarySeeder` overwrites edits made to the seeded articles in the admin. The Markdown files are the intended source of truth for seeded content.
- The `DatabaseSeeder` was not changed. The new seeders must be run explicitly.
- The category `public_articles_count` is computed with a `public()` scope count; drafts are excluded.
