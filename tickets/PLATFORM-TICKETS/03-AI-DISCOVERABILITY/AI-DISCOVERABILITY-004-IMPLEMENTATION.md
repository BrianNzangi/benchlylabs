# AI-DISCOVERABILITY-004 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

- `ai_referrals` stores one aggregate row per UTC date, source and path, with a unique constraint and atomic `hits` increments.
- `ai_visibility_checks` stores the manual prompt log: engine, prompt, date, whether Benchly was cited, cited domains and notes, with the admin user.
- `TrackAiReferral` middleware records successful public GET requests whose `Referer` host or `utm_source` matches a configured assistant. It skips admin, storage, build, ad-click and `Purpose: prefetch` requests.
- `config/analytics.php` maps ChatGPT, Claude, Perplexity, Copilot and Gemini hosts/aliases and defines the engine list.
- `Admin\AiVisibilityController` shows total referrals, checks logged, citation rate, referrals by assistant, most-referred paths, the checks log and the form.
- `StoreAiVisibilityCheckRequest` validates engine, prompt, date, boolean citation flag, domains and notes.
- The admin navigation includes an "AI visibility" item.
- Citation domains are normalised to lowercase, deduplicated and limited to 20 entries.

## Routes

- `GET /admin/ai-visibility`
- `POST /admin/ai-visibility`
- `DELETE /admin/ai-visibility/{check}`

All are inside the existing `auth`, `admin` and `admin.cache` middleware group.

## Privacy and security

- No IP address, user agent, cookie or user identifier is stored in `ai_referrals`.
- The admin form is authorized by the admin middleware and the form request.
- Aggregate writes are parameterised through Eloquent; no request value is interpolated into SQL.
- The path is truncated to 255 characters before storage.

## Verification

- `tests/Feature/AiDiscoverability/AiReferralTrackingTest.php`: 4 passed.
  - Records a ChatGPT referral.
  - Increments instead of duplicating.
  - Records `utm_source`.
  - Ignores Google, prefetch and admin requests.
- `tests/Feature/AiDiscoverability/AiVisibilityAdminTest.php`: 5 passed.
  - Guest redirect and non-admin `403`.
  - Admin page renders with form options.
  - Stores parsed domains and the admin user.
  - Rejects invalid engine, empty prompt and missing date.
  - Deletes a check.
- `php artisan test --compact`: 525 passed.
- `vendor/bin/pint --dirty --format agent`: passed.

## Deployment notes

- Run `php artisan migrate --force`.
- No scheduler entry is required; the data is written inline. The checks log is manual by design.

## Limitations

- This measures clicks from AI assistants, not citations. Most citations do not produce a referrer.
- Google AI Overviews do not expose a distinguishable referrer, so they are not measured automatically.
- The manual check is not automated: no assistant API is called and no results are scraped. That is intentional.
- Retention for both tables follows the existing analytics cleanup period only if a cleanup command is extended; no cleanup entry was added for these tables.
