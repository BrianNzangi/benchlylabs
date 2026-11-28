# AI-DISCOVERABILITY-002 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

- `public/robots.txt` was removed so Laravel serves the route in production.
- `PublicPageController::robots()` now emits explicit groups for AI search crawlers (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`, `Perplexity-User`) and training crawlers (`GPTBot`, `ClaudeBot`, `Google-Extended`, `CCBot`, `Applebot-Extended`, `Amazonbot`, `meta-externalagent`).
- `config/seo.php` controls the policy. `SEO_ALLOW_AI_TRAINING=false` changes the training group to `Disallow: /` while leaving search crawlers allowed.
- `App\Support\Seo\LlmsTxt` builds `llms.txt` from the enabled tool registry, published articles, published pages and legal pages. It follows the `llms.txt` shape: H1 name, blockquote summary, detail paragraph, link sections and an optional section.
- `GET /llms.txt` returns `text/plain; charset=UTF-8`.
- The sitemap now includes `/blog`, blog categories, `/about` when published, and `<lastmod>` values from `updated_at`.
- `/admin`, `/storage/`, `/vendor/` and `/tools/download/` are disallowed in `robots.txt`.

## Routes and configuration

- `GET /llms.txt` → `LlmsTxtController`
- `GET /robots.txt` → `PublicPageController::robots`
- `GET /sitemap.xml` → `PublicPageController::sitemap`
- `config/seo.php`: `allow_ai_training`, `ai_search_crawlers`, `ai_training_crawlers`

## Verification

- `tests/Feature/AiDiscoverability/DiscoveryFilesTest.php`: 7 passed.
  - AI crawler groups and sitemap line present.
  - Training opt-out flips only the training group.
  - `llms.txt` lists every enabled tool and excludes drafts/admin.
  - Sitemap includes `/blog`, categories, pages, `/about` and lastmod.
  - The static `public/robots.txt` file is asserted absent.
  - `seo:audit` fails without SSR and passes with it.
- `php artisan seo:audit --url=https://benchlylabs.test`: all checks passed.
- `php artisan test --compact`: 525 passed.
- `vendor/bin/pint --dirty --format agent`: passed.

## Deployment notes

- Ensure the deployment removes the old `public/robots.txt` from the server; a leftover static file silently shadows the route.
- `llms.txt` is generated on every request. It is cheap, but a response cache can be added later if needed.
- `APP_URL` must be the canonical production URL; it is used for every absolute link in `llms.txt`, the sitemap and JSON-LD.
- The AI training policy is a business decision, not a technical one. The default is allow.

## Limitations

- `llms.txt` exposes links and summaries, not full page bodies. A `llms-full.txt` variant was not implemented.
- The sitemap does not assign priorities or change frequencies; only lastmod and location are emitted.
