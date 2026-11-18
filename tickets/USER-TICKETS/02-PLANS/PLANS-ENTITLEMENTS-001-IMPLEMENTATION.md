# PLANS-ENTITLEMENTS-001 — Implementation Record

## Status

Complete on 2026-10-10.

## Starting baseline

- Laravel: 517 tests passed, 3,519 assertions.
- JavaScript: 154 tests passed.
- TypeScript: passed.
- Pint: passed.
- Production build: passed with 2,819 modules.
- Database: PostgreSQL; seven migrations were applied.
- Routes: 102.
- No dependencies were added.

## Delivered architecture

Plan and entitlement decisions are centralized and server-authoritative:

- `PlanCode` defines the stable `free` and `pro` identifiers.
- `EntitlementKey` defines `ads.hide`, `tools.public.access`, `tools.premium.access`, and `usage.higher_limits`.
- `config/plans.php` is the version-controlled plan catalog. It contains display metadata, boolean capabilities, and typed allowances without prices or billing state.
- `PlanCatalog` validates and exposes catalog definitions.
- `EffectivePlanResolver` resolves a nullable user at a supplied/current UTC time.
- `EntitlementService` exposes effective-plan, typed capability, allowance, and ad-free decisions to controllers, services, jobs, middleware, and other backend entry points.

Unknown or missing capabilities deny access. Missing allowances are `unsupported`, never implicitly unlimited. Existing public-tool access is explicitly granted to both plans.

## Effective-plan resolution

Guests and users without an active recognized grant resolve to Free. A Pro grant is active only when:

- its source is `admin`;
- its plan is `pro`;
- `starts_at` is less than or equal to the backend UTC clock;
- `revoked_at` is null; and
- `expires_at` is null or strictly greater than the backend UTC clock.

The expiration boundary is exclusive: access expires when `now >= expires_at`. Multiple active grants resolve deterministically, preferring indefinite grants, then the latest expiration, then the highest record ID. Invalid, future, expired, revoked, or unknown grants cannot confer Pro.

## Grant lifecycle and database

`user_plan_grants` stores only legitimate access grants, not subscriptions or payments:

- bigint primary key;
- `user_id` foreign key with cascade delete;
- `plan_code` and `source`;
- UTC-aware `starts_at`, nullable `expires_at`, and nullable `revoked_at`;
- timestamps;
- lookup indexes for plan/start and revocation/expiration.

PostgreSQL CHECK constraints restrict the current supported plan to `pro`, the source to `admin`, and require expiration to be later than the start. The model guards all persisted grant attributes against mass assignment and casts plan/source enums and dates.

Administrative lifecycle is available only through explicit Artisan commands:

- `plans:grant-pro {email} {--expires=} {--indefinite} {--force}`
- `plans:revoke-pro {email} {--force}`

Granting requires a valid existing user and either a future expiration or a deliberate indefinite flag. Interactive confirmation is required unless `--force` is supplied. Revocation timestamps every currently active administrative grant. Commands log safe grant/user identifiers and lifecycle timestamps. No public plan-mutation or grant-inspection routes were added.

## Advertising and cache isolation

The existing shared `AdSlot` consumes only the server-resolved `canShowAds` presentation value. Pro renders no ad slots, and `AdRailLayout` removes its rail wrappers entirely so no empty advertising space remains. Guests, Free users, and users with expired/revoked grants remain ad-eligible.

`ProtectEntitlementAwareResponses` prevents public caching of entitlement-dependent web responses. It preserves stricter existing `no-store` contracts (including secure downloads and admin responses) and otherwise applies `no-store, private, max-age=0`. This prevents cross-user entitlement leakage without changing tool processing.

## Tool and usage policy

ToolRegistry remains the tool-metadata source of truth. All 30 existing tools and all existing processing routes remain public for guests, Free users, and Pro users. No tool was marked premium and no authentication middleware was added to public processing.

The reusable usage contract models:

- allowance kind: `unsupported`, `unlimited`, or `limited`;
- measurement event: started, succeeded, failed, download delivered, or unsupported;
- UTC window: none, calendar day, or calendar month;
- enforcement mode: disabled, observe-only, or enforced.

Existing server-processed tools are represented as unlimited with enforcement disabled. Browser-only Text, Developer, and Generator tools use unsupported measurement and disabled enforcement; their content remains entirely browser-side. No counters, quotas, telemetry, or accounting tables were introduced. Any future enforced implementation must use transactional/atomic concurrency protection and requires a separately approved policy.

## Dashboard and Inertia

The shared Inertia payload exposes only:

- `plan`: `free` or `pro`;
- `canShowAds`: boolean;
- `expiresAt`: actual ISO expiration or null.

It does not expose grant rows, source, audit details, payment identifiers, or private records.

The dashboard displays the accurate current plan. Free uses the required copy: “Your account includes access to Benchly Labs' public tools.” Pro shows the actual expiration when finite or explicit indefinite-access wording when null. It states that billing and plan purchases are not yet available and contains no fake renewal date, price, checkout, or upgrade action. Existing favorites, account settings, verification, and navigation remain intact.

## Security and privacy

- Backend services, not React, are authoritative.
- Strong enums prevent arbitrary capability strings from silently granting access.
- Grant persistence is guarded and constrained by PostgreSQL.
- No plan mutation or grant inspection HTTP endpoints exist.
- Resolution uses the backend UTC clock and is immediately expiration-aware; no cleanup schedule is required.
- No uploaded filenames/content/hashes, paths, tokens, URLs, OCR/text/JSON/Base64/password/QR payloads, or EXIF/GPS data are stored for entitlement or usage purposes.
- No payment provider, payment data, dependency, subscription, invoice, transaction, or billing table was introduced.

## Important files

- `app/Enums/{PlanCode,PlanGrantSource,EntitlementKey,AllowanceKind,UsageEnforcementMode,UsageMeasurementEvent,UsageWindow}.php`
- `app/Support/Entitlements/{Allowance,PlanDefinition,EffectivePlan,UsagePolicy}.php`
- `app/Services/Entitlements/{PlanCatalog,EffectivePlanResolver,EntitlementService,UsagePolicyCatalog}.php`
- `app/Models/UserPlanGrant.php`
- `app/Console/Commands/{GrantProPlan,RevokeProPlan}.php`
- `app/Http/Middleware/ProtectEntitlementAwareResponses.php`
- `app/Http/Middleware/HandleInertiaRequests.php`
- `config/plans.php`
- `database/migrations/2026_10_10_134642_create_user_plan_grants_table.php`
- `database/factories/UserPlanGrantFactory.php`
- `resources/js/components/ads/{ad-slot,ad-rail-layout}.tsx`
- `resources/js/pages/dashboard/show.tsx`
- `resources/js/types/index.ts`

## Verification

Final automated results:

- Focused entitlement suite after formatting: 22 tests, 207 assertions, passed.
- Cache-policy integration regressions: 73 tests, 495 assertions, passed.
- Full Laravel suite: 539 tests, 3,726 assertions, passed.
- JavaScript native Node test suite: 154/154 passed.
- TypeScript: `pnpm exec tsc --noEmit` passed.
- Pint: `vendor/bin/pint --format agent` passed.
- Production build: passed; 2,819 modules transformed.
- Build artifact: main JS 983.24 kB (259.65 kB gzip); the pre-existing chunk-size warning remains.
- Migration: `2026_10_10_134642_create_user_plan_grants_table` applied in batch 5.
- PostgreSQL schema inspection confirmed all columns, both indexes, foreign key, and three CHECK constraints.
- Production-like database state at verification: zero grants and zero active grants; no user was implicitly upgraded.
- Route inventory: 102 non-vendor routes; no plan mutation route added.
- Scheduler: existing `tools:cleanup`, `analytics:cleanup`, and `content:publish-scheduled` entries unchanged; no entitlement cleanup job needed.
- Artisan registration: both plan lifecycle commands registered.

## Deployment and operation

Deploy application code and run `php artisan migrate --force`. Configuration is committed in `config/plans.php`; no new environment variables or credentials are required. If configuration is cached during deployment, rebuild the configuration cache through the existing deployment process. Pro access can then be created or revoked only through the documented Artisan commands.

## Limitations and deferred work

- Billing, checkout, pricing, payment methods, invoices, provider SDKs/webhooks, subscriptions, refunds, taxes, coupons, billing portal, and usage-based charging are intentionally deferred.
- Numeric quotas and usage persistence are intentionally deferred because no approved authoritative policy exists.
- An admin plan-management UI and acting-administrator attribution are deferred; the present command source and application logs provide the supported audit trail.
- Live browser automation was unavailable in the environment, so UI verification is covered by feature/source tests, TypeScript, and the production build rather than an automated browser session.
- Existing AUTH-001-MAIL blockers remain unresolved: exposed Plunk key rotation, secure replacement configuration, sender-domain verification, production HTTPS, and live verification/reset delivery.

## Deviations

The ticket's illustrative `pnpm test` command does not exist in this repository. The established suite was run directly with `node --test tests/JavaScript/*.test.ts`. The project requires Pint in fix mode (`vendor/bin/pint --format agent`) rather than the ticket's illustrative test-mode command. No functional acceptance criterion was omitted.
