# PAGES-LISTING-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

### Pages listing

`/admin/content/pages` now uses the same admin design system as `/admin/content/articles`:

- `AdminPageHeader` with the existing description and a “New page” primary action.
- Filter panel: search by title or slug, status filter, sort (recently updated, oldest updated, title A–Z), per-page (10/20/50), Apply and Reset.
- “All pages” table card with total count and showing range.
- Columns: Title (title + slug, linking to the editor), Status, Published, Updated and Actions.
- Status badges using the shared `StatusBadge` tones: published green, draft slate, scheduled amber, archived rose.
- Human-readable published/updated dates; scheduled content shows “Scheduled for …” and unpublished content shows “Not published”.
- Row actions with the same icons and tooltips as Articles: Edit, Preview, View live (published only), Publish now, Move to draft (published/scheduled) and Archive with confirmation.
- Filtered and unfiltered empty states with reset/create links.
- Pagination identical to the Articles listing (`Page x of y` plus numbered links), preserving query parameters.

### Backend

- New `App\Http\Requests\Admin\PageIndexRequest`, mirroring `ArticleIndexRequest` without the category filter:
  - Trims `search`.
  - Validates `search` (max 100), `status`, `sort`, `per_page` and `page`.
  - Admin-only authorization.
- `ContentController::pages()` now filters by title/slug with case-insensitive `whereLike`, filters by status, applies the selected sort, paginates with `withQueryString()` and maps rows through `pageRow()`.
- `pageRow()` exposes `id`, `title`, `slug`, `status`, `status_label`, `published_at`, `published_at_human`, `updated_at`, `updated_at_human` and `public_url` (`pages.show`).
- `publishedLabel()` now accepts `Article|Page`, so both listings share the same date label logic.

### Shared component

- Extracted the row action button from `articles.tsx` into `resources/js/components/admin/action-icon.tsx`.
- Both `articles.tsx` and `pages.tsx` import it; the Articles page is visually unchanged.

## Important files

- `app/Http/Requests/Admin/PageIndexRequest.php` (new)
- `app/Http/Controllers/Admin/ContentController.php`
- `resources/js/components/admin/action-icon.tsx` (new)
- `resources/js/pages/admin/content/articles.tsx` (uses shared action icon)
- `resources/js/pages/admin/content/pages.tsx` (rewritten)
- `tests/Feature/Admin/PageIndexTest.php` (new)

## Routes, configuration and data

- No route changes.
- No database migrations.
- No configuration, environment or dependency changes.
- New Inertia props for the pages list: `filters` (`search`, `status`, `sort`, `perPage`) and `statuses`; `pages.data` rows now use the typed shape above instead of raw models.

## Security

- `PageIndexRequest::authorize()` requires `is_admin`, matching `ArticleIndexRequest`.
- Search terms are trimmed and limited to 100 characters.
- Status and sort values are restricted with `Rule::in`.
- Pagination size is limited to 10/20/50.
- Quick actions continue to use the existing admin-protected `admin.content.pages.action` route.

## Verification

- `php artisan test --compact tests/Feature/Admin/PageIndexTest.php tests/Feature/Admin/CmsTest.php tests/Feature/Admin/ContentEditorTest.php tests/Feature/Admin/ArticleIndexTest.php`: **29 passed, 365 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed.
- `pnpm run build`: client and SSR bundles built successfully.
- Inertia SSR server restarted with the new bundle.
- The full suite was not run in this session; the user should run `php artisan test --compact` to confirm.

## Limitations

- The Pages listing has no category or featured-image columns because pages have neither.
- Scheduled pages can only be moved to draft or archived from the listing; scheduling still happens in the editor.
- The UI was verified through feature tests and the production build; an authenticated browser check of `/admin/content/pages` was not performed in this session.
