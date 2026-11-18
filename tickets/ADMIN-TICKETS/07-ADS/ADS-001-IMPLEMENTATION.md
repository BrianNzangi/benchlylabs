# ADS-001 Implementation Record

## Outcome

Benchly Labs now has a complete ad system with two paths:

1. **Google AdSense** — client ID, per-placement slots, test mode, and consent settings managed from the admin area.
2. **Managed ads** — AWIN HTML creatives (sanitized) plus image and text-link creatives, with placement, schedule, priority, activation, preview, aggregate click counts, and a tracked click redirect.

Both paths render through the existing `AdSlot` placements and never touch file processing, storage, download routes, or error states.

## Data model

New migrations:

- `ad_settings` — singleton row: master switch, provider, AdSense client, per-placement slot JSON, test mode, consent requirement, ads.txt publisher, updater, timestamps.
- `advertisements` — name, provider, placement, format, image URL/path, target URL, alt text, sanitized `creative_html`, active flag, schedule, priority, clicks, creator, timestamps, plus the requested indexes.

Models: `AdSetting` (with `singleton()`), `Advertisement` (active/in-schedule scope, `clickUrl()`), factories for both. `clicks` and `image_path` are not mass-assignable from request data. No visitor IP, user agent, session, or file data is stored.

## Settings and caching

- `AdSettingsService` resolves settings from the singleton row and falls back to `config('advertising')` / `ADS_*` env when the row is absent. It guards against a missing table so pre-migration requests and tests degrade to config defaults instead of erroring.
- Settings are cached for 10 minutes and the cache is cleared on save, so changes apply without rebuilding the config cache.
- `AdvertisementResolver` caches the resolved creative per placement for `ADS_CACHE_TTL` (default 300s). Admin create/update/toggle/delete and settings saves clear every placement cache and the settings cache.
- Consent state is never cached server-side.

## Admin area

Routes, all behind `auth`, `admin`, `admin.cache`:

```text
GET         /admin/ads
GET         /admin/ads/create
POST        /admin/ads
GET         /admin/ads/{ad}/edit
PUT         /admin/ads/{ad}
POST        /admin/ads/{ad}/toggle
DELETE      /admin/ads/{ad}
GET|PUT     /admin/ads/settings
```

- **Settings screen** — a centered single-column three-step flow (`max-w-2xl`) with a single-row header (title/description beside compact, Shopify-style action buttons): **Step 1 Delivery** (master switch, provider, consent, warning, last updated, save), **Step 2 AdSense** (client ID, one slot per placement, test mode, ads.txt publisher and link), **Step 3 Resolved placements** (live per-placement source: managed / AdSense / nothing). The AdSense step and the slot column are hidden for managed-only providers, and AdSense validation is skipped while it is hidden. Switching to managed-only keeps the stored AdSense values so switching back restores the previous configuration.
- **Ads list** — placement, provider, and status filters; click counts; status derived from activation, start, and end times; pagination; activate/deactivate; delete confirmation.
- **Create/edit form** — provider, placement, format, AWIN snippet with live preview, image upload or HTTPS image URL, alt text, destination URL, schedule, priority, active flag, aggregate clicks, and delete. The preview never injects pasted HTML: it parses the snippet and renders only an HTTPS anchor and image through React.
- Admin navigation gains **Ads** and **Ad settings**; active-link resolution now prefers the longest matching route so the settings screen does not highlight the ads list.

Validation: approved placements only, `awin`/`custom` providers, `image`/`link`/`html` formats, HTTPS target/image URLs, JPG/PNG/WebP up to 2 MB, numeric AdSense slots, `ca-pub-\d{16}` client, `pub-\d+` ads.txt publisher, required AdSense client and at least one slot when AdSense is enabled, and required alt text/snippet per format.

## AWIN sanitization

`AwinCreativeSanitizer` parses with `DOMDocument` (`LIBXML_NONET`) and rebuilds only:

- `<a>` with `href`, and forced `rel="sponsored nofollow noopener"` and `target="_blank"`;
- `<img>` with `src`, `alt`, and numeric `width`/`height`/`border`.

Comments, scripts, styles, iframes, inline event handlers, styles, and unknown attributes are discarded. URLs must be absolute HTTPS on an allowlisted host (`ADS_ALLOWED_HOSTS`, default `awin1.com`, subdomains included). Empty snippets, snippets without a link or image, and snippets over 20 KB are rejected with `creative_html` validation errors. Sanitization runs on save and again on render (defence in depth); render failures resolve to no ad.

The rendered anchor is rewritten to `/ads/{id}/click`; the original AWIN URL (with tracking parameters) is stored as the redirect target.

## Public rendering

- `AdvertisementResolver::payload()` is now the single `ads` Inertia payload for the homepage, category, and tool pages: enabled flag, provider, AdSense client/test mode, consent requirement, placement heights, and resolved creatives.
- Resolution order per placement: highest-priority active managed ad in schedule → AdSense when enabled, configured, and a slot exists → nothing.
- `AdSlot` renders nothing when ads are disabled, no creative resolved, or consent is required and not granted. Managed creatives show a visible **Sponsored** label, use the tracked click URL, and open in a new tab with `rel="sponsored nofollow noopener"`. AdSense renders a single `<ins class="adsbygoogle">` with `data-ad-client`, `data-ad-slot`, responsive format, and `data-adtest` in test mode; the AdSense script is injected once per page.
- Click route `GET /ads/{ad}/click` only resolves stored ads, returns 404 for inactive/out-of-schedule/targetless records, increments the aggregate counter, and redirects to the stored HTTPS target with `redirect()->away()`. It is rate limited by `throttle:ad-clicks` (`ADS_CLICK_RATE_LIMIT`, default 60/min/IP).
- `GET /ads.txt` serves the Google seller record when ads and AdSense are enabled and a publisher ID is configured; otherwise 404.

## Consent and privacy

- `AppLayout` wraps the public site in `AdConsentProvider`, which:
  - stores the visitor choice in `localStorage` (`benchly.ads.consent`),
  - shows a consent banner when ads and consent are enabled,
  - sets Google Consent Mode v2 signals (`ad_storage`, `ad_user_data`, `ad_personalization`, `analytics_storage`) to denied until granted, then updates them,
  - exposes a **Cookie settings** button in the footer to reopen the banner.
- Ads and the AdSense script are not rendered until consent is granted when consent is required.
- A shared `adConsentRequired` Inertia prop (derived from the master switch and consent setting) drives the banner without duplicating the full ad payload.
- A dedicated `ads` filesystem disk stores uploads in `public/uploads/ads` with randomized names, so previews work without `storage:link`.
- Privacy policy and terms of use now name Google AdSense, AWIN, affiliate tracking, cookies/device identifiers, Consent Mode v2, and opt-out routes (Google Ads Settings, Your Online Choices, footer cookie settings). The legal page seeder was re-run locally.

## Important files

- `app/Models/AdSetting.php`, `app/Models/Advertisement.php`
- `app/Services/Advertising/{AdSettingsService,AdvertisementResolver,AwinCreativeSanitizer}.php`
- `app/Support/Advertising/AdPlacement.php`
- `app/Http/Controllers/Admin/{AdSettingsController,AdvertisementController}.php`
- `app/Http/Controllers/{AdClickController,AdsTxtController}.php`
- `app/Http/Requests/Admin/{UpdateAdSettingsRequest,AdvertisementRequest}.php`
- `config/database.php` — Postgres session timezone pinned to UTC so Carbon bindings and `timestamptz` columns compare correctly
- `resources/js/pages/admin/ads/{index,form,settings}.tsx`
- `resources/js/components/ads/{ad-slot,ad-consent}.tsx`
- `resources/js/components/layout/footer.tsx`, `resources/js/layouts/app-layout.tsx`
- `resources/js/components/admin/admin-navigation.tsx`
- `tests/Unit/Services/Advertising/AwinCreativeSanitizerTest.php`
- `tests/Feature/Admin/{AdSettingsTest,AdvertisementManagementTest}.php`
- `tests/Feature/Advertising/AdResolutionTest.php`

## Verification

- Full Laravel suite: 399 passed, 2,759 assertions
- New ad suites: 41 passed, 329 assertions
- Pint: passed
- TypeScript (`tsc --noEmit`): passed
- Production build: passed
- Modules: 2,789
- CSS: 72.63 kB (15.08 kB gzip)
- JavaScript: 830.83 kB (227.29 kB gzip)
- Migrations run locally: `ad_settings`, `advertisements`
- New dependencies: none

## Deviations and limitations

- **Placement list:** `homepage-tools` (added in the featured-tools work) is included alongside the seven placements named in the ticket. Without it the existing homepage slot would never resolve.
- **ads.txt delivery:** served dynamically from `/ads.txt` through a route rather than a generated `public/ads.txt` file, because settings are database-driven and a static file would need rewriting on every publisher change. The seller record format is unchanged.
- **CMP:** the application ships its own consent gate with Google Consent Mode v2 and the footer control, and loads AdSense only after consent. Google Privacy & Messaging must still be configured in the AdSense account as a deployment step; no CMP account ID is stored in the application.
- No live browser, real AdSense account, or AWIN account was available, so network rendering, Google CMP messaging, and actual click attribution were verified by code/tests rather than live traffic.
- No impression counter was added, as specified for v1.
- A defect was found and fixed after the first manual AWIN test: the Postgres session timezone was Africa/Nairobi while the application runs in UTC, so Eloquent bound `now()` three hours off and in-schedule ads resolved as inactive. The `pgsql` connection now pins `timezone` to `DB_TIMEZONE` (default `UTC`), with a regression test. Scheduling values now round-trip as local `datetime-local` inputs and ISO-8601 UTC payloads.
- The same test exposed a malformed `alt` attribute in sanitized AWIN markup (dimensions were concatenated inside `alt`); the builder now closes `alt` correctly, and the affected local creative was re-sanitized from its stored URLs.
- `vendor/bin/pint` was run over `app config database routes tests` because the repository has no Git metadata for `--dirty`; it also normalized statement indentation in two pre-existing OCR/unlock controllers.
