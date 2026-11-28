# BLOG-LISTING-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

- Added `resources/js/components/content/article-card.tsx` as the shared listing card.
- Card structure:
  - Rectangular surface with a border, no shadow and no rounded corners.
  - Inset 16:9 image (`aspect-video`), square-cornered, reducing the card height while keeping a wide rectangular look.
  - Bold title and muted subtitle; the subtitle falls back to the category name, then the excerpt, then “PDF guide”.
  - Dark mode uses the existing `bg-white` → `--surface` and slate palette overrides.
- Updated `/blog` to use `grid gap-5 sm:grid-cols-2 lg:grid-cols-3` and the shared card.
- Updated `/blog/categories/{slug}` to use the same grid and card. The category query now eager-loads the article category so the subtitle is available.
- Both listing pages now use the default site width through `SiteContainer` (`max-w-7xl`, `px-4 sm:px-6 lg:px-8`) instead of the previous `max-w-5xl` wrapper.
- The image and title both link to the article; the image link is hidden from the tab order to avoid duplicate focus stops.

## Important files

- `resources/js/components/content/article-card.tsx` (new)
- `resources/js/pages/content/blog.tsx`
- `resources/js/pages/content/category.tsx`
- `app/Http/Controllers/PublicContentController.php`
- `tests/Feature/EditorialLibraryTest.php`

## Verification

- `tests/Feature/EditorialLibraryTest.php`: 9 passed, including a static assertion that both listing pages use `ArticleCard`, `SiteContainer` and `lg:grid-cols-3`, and that the card includes the 16:9 image and rectangular border without rounded corners or shadow.
- Full suite: **547 passed, 4,764 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: client and SSR bundles succeeded.
- `php artisan seo:audit --url=https://benchlylabs.test`: all 7 checks passed.
- Live checks: `/blog` and `/blog/categories/pdf-basics` render `lg:grid-cols-3`, `aspect-video`, the default `max-w-7xl` container, and card markup with `border bg-white` but no rounded corners or shadow.

## Limitations

- The generated SVG covers are 16:9 and now match the card frame exactly. Uploaded images should be 16:9 for an exact fit; other ratios are cropped with `object-cover`.
- The card subtitle is the category name; the excerpt is still used on the article page and in metadata.
- The grid becomes two columns on small/medium screens and one column on phones, by design.
