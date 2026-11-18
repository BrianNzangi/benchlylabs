# PDF-ONLY-SITE-001 — Implementation Record

## Status

```text
COMPLETE
```

Completed: 2026-11-11

## Delivered Scope

The public application is now a PDF-tools-only site. All image, text, developer, and generator tool surfaces were deleted, along with the public pricing page, end-user authentication, dashboard, favorites, account settings, email verification, password recovery, and the waitlist. The blog, CMS pages, and administrator workspace remain.

## Architecture Decisions

### PDF-only catalog

- `ToolCategory` now contains only `Pdf`.
- `ToolRegistry` contains the 15 PDF tools; 10 remain featured.
- `MainNavigation` exposes a single PDF category with three discovery groups: Organize, Convert, and Optimize & Secure.
- `FileActionResolver` supports only `pdf`, `jpg`, and `docx` inputs. JPG and DOCX route exclusively to JPG-to-PDF and Word-to-PDF.
- The homepage file router accepts `.pdf`, `.jpg`, `.jpeg`, and `.docx` only. PNG and WebP are rejected as unsupported.
- `PublicPageController` renders only the homepage, PDF category, PDF tools, blog/CMS pages, sitemap, and robots rules.

### Pricing

- The public `/pricing` route, controller, Inertia page, presentation types, and `PlanPresentationService` were removed.
- Administrator subscription and plan-grant screens remain functional.
- Entitlement resolution services, plan catalog, and subscription backend remain for administration.

### Authentication and accounts

- Only `/admin/login`, `/admin/logout`, and the protected `/admin/*` area remain.
- Public registration, login, password reset, email verification, account settings, dashboard, favorites, and logout routes and implementations were removed.
- Guest redirects now always target `admin.login`.
- `HandleInertiaRequests` no longer shares `auth`, `favoriteToolKeys`, or `entitlements`. Administrator identity continues to be supplied explicitly by admin controllers.
- Ad slots are no longer entitlement-gated; they render whenever a configured placement exists, with `data-ad-enabled` reflecting configuration.
- `CreateAdmin` was added so a fresh environment can provision the first administrator without public registration:
  - `php artisan admin:create {name} {email}`
  - Prompts for a password when `--password` is not supplied.
  - Requires a 12-character mixed-case password containing a number.
  - Creates a verified administrator.

### Redirects

Removed GET URLs return HTTP 301 through named route closures (POST requests are no longer redirected):

| Removed URL | Destination |
| --- | --- |
| `/pricing`, `/signup`, `/login`, `/register`, `/forgot-password`, `/reset-password/*`, `/verify-email/*`, `/account/*`, `/dashboard/*` | `/` |
| `/image/*`, `/text/*`, `/developer/*`, `/generators/*` | `/pdf` |

## Important Files

### Created

- `app/Console/Commands/CreateAdmin.php`
- `tickets/PLATFORM-TICKETS/01-PDF-ONLY-SITE/PDF-ONLY-SITE-001.md`
- `tickets/PLATFORM-TICKETS/01-PDF-ONLY-SITE/PDF-ONLY-SITE-001-IMPLEMENTATION.md`

### Modified

- `app/Support/Tools/ToolCategory.php`
- `app/Support/Tools/ToolRegistry.php`
- `app/Support/Navigation/MainNavigation.php`
- `app/Support/Tools/FileActionResolver.php`
- `app/Http/Controllers/PublicPageController.php`
- `app/Http/Middleware/HandleInertiaRequests.php`
- `app/Providers/AppServiceProvider.php`
- `app/Models/User.php`
- `bootstrap/app.php`
- `routes/web.php`
- `config/tools.php`
- `.env.example`
- `resources/js/components/layout/header.tsx`
- `resources/js/components/layout/footer.tsx`
- `resources/js/components/navigation/mobile-navigation.tsx`
- `resources/js/components/ads/ad-slot.tsx`
- `resources/js/components/ads/ad-rail-layout.tsx`
- `resources/js/components/tools/tool-page-shell.tsx`
- `resources/js/components/tools/tool-workspace.tsx`
- `resources/js/components/tools/universal-file-workspace.tsx`
- `resources/js/lib/file-router.ts`
- `resources/js/pages/home.tsx`
- `resources/js/pages/tools/category.tsx`
- `resources/js/types/index.ts`

### Deleted — Backend

- All image tool controllers, requests, actions, services, contracts, and the `ValidImage` rule.
- `PricingController` and `PlanPresentationService`.
- Public authentication controllers, dashboard controller, favorites controller, waitlist controller, and waitlist request.
- `UserFavoriteTool` and `WaitlistSubscriber` models and their factory.
- `config/image.php`, `config/text.php`, `config/developer.php`, and `config/generator.php`.

### Deleted — Frontend

- Public auth, account, dashboard, pricing, signup, and login pages.
- Image, text, developer, and generator tool pages.
- Auth, account, and dashboard layouts.
- Public account menu, dashboard components, auth components, homepage tool discovery, and waitlist signup.
- Browser modules for Base64, case conversion, image cropping, JSON formatting/validation, password generation, QR codes, duplicate-line removal, text analysis, text diff, Unix timestamps, and UUIDs.

### Deleted — Tests

- Feature tests for all removed tools, pricing, public auth, dashboard, favorites, waitlist, and the Plunk public-auth delivery flow.
- JavaScript tests for removed browser modules.

## Verification

| Check | Result |
| --- | --- |
| `php artisan test --compact` | 366 tests passed, 2,238 assertions |
| `node --test "tests/JavaScript/*.test.ts"` | 11 tests passed |
| `vendor/bin/pint --format agent` (changed PHP files) | Passed |
| `pnpm run build` | Passed; 2,776 modules, JS 777.19 kB (212.99 kB gzip), CSS 63.10 kB (13.36 kB gzip) |
| `php artisan route:list --except-vendor` | 83 routes |
| Live smoke: `/`, `/pdf`, `/pdf/merge`, `/admin/login` | HTTP 200 |
| Live smoke: `/pricing`, `/login`, `/dashboard` | HTTP 301 to `/` |
| Live smoke: `/image/compress` | HTTP 301 to `/pdf` |

The existing large-chunk Vite advisory remains and is not caused by this change.

## Environment and Production Requirements

- No new environment variables are required.
- Image-related variables were removed from `.env.example`.
- Existing databases keep the `user_favorite_tools` and `waitlist_subscribers` tables. No destructive migration was added; the tables are simply unused.
- Existing administrators remain valid. The local `admin@benchlylabs.com` administrator was retained.
- Provision new administrators with `php artisan admin:create {name} {email}`. Promote an existing user with `php artisan admin:grant {email}`.
- The `plunk` mail transport and its service configuration remain registered but are currently unused.
- The `qr` and `react-image-crop` npm packages remain in `package.json`; dependency removal was outside the approved scope.

## Known Limitations and Deviations

- Removed non-GET endpoints return 404/405 rather than redirecting. Only GET URLs receive 301 responses.
- Existing non-administrator users remain in the database but can no longer authenticate.
- `resources/views/welcome.blade.php` is the unused Laravel default view and still contains a `/dashboard` link; it is not routed or rendered.
- The public administrator login is intentionally unlinked and available only at `/admin/login`.
