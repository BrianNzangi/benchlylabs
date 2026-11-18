# ADMIN-USERS-001 — Implementation Record

## Status

Complete on 2026-10-10.

## Starting baseline

- Laravel: 539 tests passed, 3,728 assertions.
- JavaScript: 154 tests passed.
- TypeScript: passed.
- Pint: passed.
- Production build: passed with 2,819 modules.
- PostgreSQL migrations: eight applied.
- Non-vendor routes: 102.
- Dependencies added: none.

## Architecture

The module extends the existing administration application and reuses its `auth`, `admin`, and `admin.cache` middleware. It introduces:

- `Admin\UserController` for database-backed listing and explicit user-detail DTOs.
- `Admin\PlanGrantController` for grant and revocation HTTP coordination.
- `UserIndexRequest`, `StorePlanGrantRequest`, and `RevokePlanGrantRequest` for authorization and validation.
- `PlanGrantService` as the shared transactional lifecycle boundary used by both the admin UI and existing Artisan commands.
- `PlanGrantAudit` as the durable mutation history.
- `PlanGrantDuration` and `PlanGrantAuditAction` as stable domain enums.

No separate admin application, authentication guard, plan table, or billing architecture was introduced.

## Routes and authorization

Four routes were added:

- `GET /admin/users` — `admin.users.index`
- `GET /admin/users/{user}` — `admin.users.show`
- `POST /admin/users/{user}/plan-grants` — `admin.users.plan-grants.store`
- `POST /admin/users/{user}/plan-grants/{planGrant}/revoke` — `admin.users.plan-grants.revoke`

Every route inherits `auth`, `admin`, and `admin.cache`. Guests follow the existing admin-login redirect; authenticated non-administrators receive 403. Revocation uses scoped implicit binding, so a grant belonging to a different user returns 404. Mutations are POST-only, CSRF-protected by the web stack, and limited to ten requests per minute per authenticated administrator/IP using `admin-plan-mutations`.

## User listing and queries

The listing:

- selects only the required user columns;
- performs bounded, trimmed, parameter-bound, case-insensitive database search across name and email;
- filters verified/unverified from `email_verified_at`;
- filters Free/Pro with the same active-grant scope used by the entitlement resolver;
- treats future, expired, and revoked grants as Free;
- eager-loads active grants in deterministic effective-plan order;
- resolves each displayed plan through `EffectivePlanResolver` without N+1 queries;
- sorts by `created_at` and ID as a stable tie-breaker;
- paginates 20 records and retains query parameters.

The default is newest first, with optional oldest-first sorting.

## Safe response DTOs

Controllers build explicit arrays rather than serializing full Eloquent models. Listing rows expose only ID, name, email, verification boolean, administrator boolean, effective plan, and registration timestamp. Details expose only account timestamps, verification state, safe plan/grant attribution, and audit presentation fields.

Passwords, remember tokens, reset tokens, sessions, private authentication URLs, file metadata, processing tokens, raw audit state JSON, and unrelated user attributes are never included.

## Effective plan consistency

`UserPlanGrant::activeProAt()` centralizes the authoritative active-grant predicate. `inEffectiveOrder()` centralizes indefinite/latest-expiration/ID precedence. `EffectivePlanResolver` now uses these scopes for database resolution and applies equivalent filtering when a grant relationship is already eager-loaded. Listing filters, listing display, detail display, dashboard state, and ad policy therefore retain the same UTC boundary rules.

## Grant creation

The UI supports 7 days, 30 days, 90 days, one year, and explicit indefinite access. The browser submits only the duration enum and optional reason. The backend creates `plan_code=pro`, `source=admin`, start time, and expiration using its UTC clock.

Reasons are trimmed and limited to 500 characters. Sensitive lifecycle fields are explicitly prohibited in Form Requests. A row lock on the target user plus an active-grant check prevents accidental concurrent duplicates. Existing active grants are never silently overwritten or revoked.

The accessible confirmation presents the target, Pro plan, duration, expected expiration, and administrative nature of the action before submission.

## Revocation

Revocation:

- confirms the grant belongs to the route-bound user;
- permits only supported administrative Pro grants;
- timestamps rather than deletes the grant;
- records the acting administrator and optional reason;
- leaves unrelated grants unchanged;
- recalculates the effective plan naturally through the resolver;
- is idempotent and preserves the original timestamp, actor, reason, and audit event on repeated requests.

The confirmation describes the target grant and explains that another active grant may preserve Pro.

## Audit schema and transactional integrity

`plan_grant_audits` records:

- target user;
- grant;
- action (`plan_grant.created` or `plan_grant.revoked`);
- nullable actor for CLI compatibility;
- occurrence timestamp;
- previous and new relevant state;
- optional reason.

Foreign keys use restrictive deletion to preserve attribution, and `target_user_id, occurred_at, id` supports ordered history. `user_plan_grants` gained nullable creator/revoker foreign keys and 500-character grant/revocation reasons. Existing rows remain valid.

Grant mutation and audit insertion occur in one database transaction. A tested audit-insertion failure rolls back the grant. Row locks and retryable transactions protect concurrent mutations.

## Artisan compatibility

`plans:grant-pro` and `plans:revoke-pro` remain registered with their existing interfaces and now call `PlanGrantService`. CLI-created events use a null actor labelled System/CLI, an explicit command reason, and the same expiration, duplicate, revocation, transaction, and audit rules as the admin UI.

## Admin UI

The existing `AdminLayout`, navigation, page header, button component, typography, spacing, and responsive patterns are reused. “Users” was added beside the existing modules.

The listing includes a labelled search field, verification/plan/sort controls, compact horizontally scrollable table, plan and verification text badges, empty states, reset action, and pagination.

The detail page separates:

1. Account Information
2. Email Verification
3. Current Plan
4. Pro Access Management
5. Plan Grant History
6. Administrative Plan-Change History

Layouts use mobile-first grids, bounded dialogs, wrapping controls, breakable long identity values, scrollable history tables, visible focus styles, semantic headings/tables, status text independent of color, labelled controls, Escape dismissal, initial dialog focus, and descriptive actions. AdminLayout supplies noindex metadata, while middleware supplies `X-Robots-Tag` and private no-store caching.

## Privacy and exclusions

No password/admin-role/account-verification mutations, user deletion, suspension, impersonation, bulk mutation, export, marketing, billing, payment provider, subscription purchase, pricing, usage quota, file history, or browser-tool telemetry was added. Plunk integration was unchanged.

## Tests

`tests/Feature/Admin/UserManagementTest.php` contains 20 dedicated behavior tests covering:

- admin listing and safe paginated DTOs;
- name/email search and bounds;
- verification filters;
- exact effective-plan filtering for active, future, expired, and revoked grants;
- pagination and deterministic sorting;
- accurate safe detail/grant/audit data;
- missing users;
- guest and non-admin denial;
- server-generated temporary and indefinite grants;
- actor/reason attribution;
- invalid duration and prohibited lifecycle fields;
- duplicate active-grant rejection;
- mutation/audit rollback;
- scoped revocation and cross-user denial;
- idempotent repeated revocation;
- multiple-grant recalculation;
- POST-only protected rate-limited route configuration.

Verification results:

- Dedicated user-management suite: 20 tests, 215 assertions, passed.
- Admin, entitlement, dashboard, and authentication regressions: 110 tests, 853 assertions, passed.
- Full Laravel suite: 559 tests, 3,945 assertions, passed.
- JavaScript: 154/154 passed using `node --test tests/JavaScript/*.test.ts`.
- TypeScript: `pnpm exec tsc --noEmit` passed.
- Pint: `vendor/bin/pint --format agent` passed.
- Production build: passed with 2,821 modules.
- Final main bundle: 1,003.45 kB, 263.56 kB gzip; the existing chunk-size warning remains.

## Database, routes, and scheduler

- Both new migrations applied successfully in batch 6.
- PostgreSQL inspection confirmed all audit columns, foreign keys, attribution columns, audit index, and original grant CHECK constraints.
- Database state after migration: zero grants and zero audit records; no account was changed.
- Applied migrations: 10.
- Non-vendor routes: 106.
- Admin user routes: four.
- Existing schedules remain `tools:cleanup`, `analytics:cleanup`, and `content:publish-scheduled`.
- No entitlement cleanup schedule is needed because access is resolved against the backend clock.

## Deployment

Deploy the application and run:

```bash
php artisan migrate --force
```

No new packages, environment variables, credentials, queues, workers, or scheduled tasks are required. Rebuild the frontend assets and configuration cache through the existing deployment process.

## Manual and live QA

Responsive and accessibility behavior was reviewed structurally across the ticket's target breakpoints through the mobile-first layouts, overflow constraints, dialog bounds, focus handling, semantic markup, TypeScript, and production build. Live browser automation remained unavailable in this environment, so no live browser QA is claimed.

## Administrator login follow-up

On 2026-10-10, the administrator login password field gained an accessible show/hide control. The control is a non-submit button, preserves password-manager semantics through `autocomplete="current-password"`, communicates its current state with `aria-label` and `aria-pressed`, and uses the existing focus and color conventions. No credential is present in application source or this record.

The existing local administrator account was assigned the user-requested password through Laravel's model password cast. A hash-only verification returned `true`; the plaintext value and resulting hash were not logged in this record. Verification after the change:

- Administrator authentication suite: 10 tests, 54 assertions, passed.
- TypeScript: `pnpm exec tsc --noEmit` passed.
- Production build: passed with 2,821 modules.
- Final main bundle: 1,004.34 kB, 263.74 kB gzip; the existing chunk-size warning remains.

## Outstanding and deferred

AUTH-001-MAIL remains blocked by Plunk-key rotation, secure replacement configuration, sender-domain verification, production HTTPS, and live verification/reset delivery.

Billing, subscription administration, account deletion/suspension, impersonation, manual verification, role management, bulk actions, exports, and other strict exclusions remain deferred to separately approved work.
