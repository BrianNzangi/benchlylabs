# AI-DISCOVERABILITY-006 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

- The guide is now linked from:
  - Desktop PDF mega menu (`Not sure which tool? Read the guide`).
  - Mobile navigation (`PDF tool guide`).
  - Site footer directory (`PDF tool guide`).
  - `/pdf` category page, in a callout above the tool catalog. The previous link buried below the catalog was removed.
- The homepage upload area link row and its "Files stay in your browser..." caption were removed at the user's request.
- Added `Page::guides()` and `Page::RESERVED_SLUGS` (`about`, `terms-of-use`, `privacy-policy`) so guide-page classification lives in one place. `llms.txt` uses it.
- The `/blog` "Start here" guide block and its `guides` prop were removed at the user's request after the first delivery, along with the unused `guide-card.tsx` component. `/blog` remains an article-only listing.
- Removed the `border-b` separator under the "Featured guides" heading on `/blog`.

## Important files

- `app/Models/Page.php`
- `app/Support/Seo/LlmsTxt.php`
- `resources/js/pages/tools/category.tsx`
- `resources/js/components/tools/universal-file-workspace.tsx`
- `resources/js/pages/content/blog.tsx`
- `resources/js/components/layout/footer.tsx`
- `resources/js/components/navigation/mega-menu.tsx`
- `resources/js/components/navigation/mobile-navigation.tsx`
- `tests/Feature/AiDiscoverability/ToolContentTest.php`

## Verification

- `php artisan test --compact tests/Feature/AiDiscoverability/ToolContentTest.php tests/Feature/AiDiscoverability/PageMetadataTest.php tests/Feature/PublicPagesTest.php tests/Feature/LegalPagesTest.php`: 42 passed, 396 assertions.
  - The guide is linked from every remaining public surface listed above.
  - `llms.txt` still lists the guide under `## Guides` and legal pages under `## Policies`.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: client and SSR builds passed.
- Live check of `GET /blog`: the Inertia props no longer contain a `guides` key.
- The production client bundle no longer contains the "Start here" guide copy.

## Deviations

- No dedicated guides index was added.
- No page taxonomy column was introduced. Guide classification currently excludes the reserved site-chrome slugs.

## Limitations

- The guide slug is hardcoded in the navigation, footer, homepage and PDF callout. Renaming the slug still requires editing those links.
- `/blog` no longer surfaces CMS guide pages; only Articles appear there.

## Deployment notes

- No database changes or seeders are required.
- Run `pnpm run build` during deployment so the navigation, footer and callout links ship.
