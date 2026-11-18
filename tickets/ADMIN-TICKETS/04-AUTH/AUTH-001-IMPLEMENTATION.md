# AUTH-001 — Implementation Record

Status: BLOCKED pending Plunk credential rotation/configuration and live delivery verification. The Plunk transport is documented separately in `AUTH-001-MAIL-IMPLEMENTATION.md`.

## Architecture and security

- Reuses the existing `User` model, `web` session guard, PostgreSQL users table, `is_admin` flag, Laravel password broker/table, and database sessions. No new identity system or schema migration was added.
- `User` implements Laravel's `MustVerifyEmail` contract and trait. An email mutator trims and lowercases addresses; the existing unique index remains the database uniqueness boundary. The current database audit found no mixed-case stored addresses or case-folded duplicates.
- Public registration accepts only name/email/password, always uses the non-admin default, hashes through Laravel's configured `hashed` cast, authenticates the new account, regenerates the session, and sends Laravel's verification notification. Delivery failures are reported without logging verification URLs or claiming delivery succeeded.
- Login uses Laravel's web guard, generic credential errors, remember-me support, session regeneration, email normalization, per-email/IP throttling, and redirects public users away from admin intended destinations. Existing admin login still requires `is_admin` and retains its admin destination.
- Logout is POST-only, invalidates the session, regenerates the CSRF token, and redirects to the public homepage.
- Verification uses Laravel's signed URL contract and expiry, authenticated identity checks, rate-limited resend, and idempotent verification. Verification and password reset messages use Benchly Labs wording.
- The inspected local mail transport is `log`. Since that transport would write signed verification/reset URLs to application logs, authentication delivery is suppressed when `mail.default=log`; the UI reports delivery as unavailable. No signed authentication links are deliberately logged by application code.
- Password recovery uses Laravel's built-in broker and single-use token storage, normalizes email, returns a generic request response, and enforces the same 12-character/mixed-case/numeric password rule as registration and password changes.
- Account routes allow unverified users to access their own account/settings; future subscription/dashboard capabilities must add `verified` middleware. Email changes require the current password, normalize and validate uniqueness, clear verification, and send a new verification notification. Password changes require the current password, rotate the remember token, and regenerate the current session.
- Inertia shares only the user's ID, name, email, verification timestamp, and `is_admin` flag. The client flag is presentation data only; server middleware remains authoritative.
- Production session cookies default to Secure when `APP_ENV=production`, remain HttpOnly, and use SameSite=Lax. CSRF remains enabled. Admin private/no-store middleware is preserved and reused for account pages.
- Rate limits: registration 5/hour/IP; login 5/minute per normalized email/IP plus 30/minute/IP; recovery 3/minute per email/IP plus 10/hour/IP; verification resend 3/minute/user; profile/password changes 5/minute/user/IP.

## Routes and interface

- Added `/register`, `/login`, `/logout`, `/verify-email`, signed `/verify-email/{id}/{hash}`, `/email/verification-notification`, `/forgot-password`, `/reset-password/{token}`, `/account`, `/account/settings`, profile PATCH, and password PUT routes.
- Added reusable auth form layout and fields, registration/login/verification/recovery/reset screens, account overview/settings pages, and guest/authenticated links in desktop and mobile public navigation.
- Account forms display validation/status feedback, preserve safe form fields, and clear passwords on validation errors. Password values are not given default values.
- All 30 tools remain outside authentication middleware; no uploaded files or browser-only tool content is attached to accounts.

## Baselines and verification

- Starting full Laravel suite: 477 tests, 460 passed, 15 failed, 2 errored, 3,222 assertions. The failures were existing sitemap requests querying CMS tables absent from the test database; relevant sitemap suites now explicitly use database refresh instead of changing production queries.
- Focused AUTH tests: 14 passed, 98 assertions before the final CMS preview checks were added.
- Focused CMS and AUTH tests: 19 passed, 142 assertions after the preview fix.
- Final focused AUTH tests: 17 passed, 110 assertions.
- Final full Laravel suite: 497 passed, 3,394 assertions, zero failures/errors. This includes the admin, CMS, public page, waitlist, tool, and file workflow regressions.
- TypeScript passed. Production Vite build passed with 2,810 modules transformed; Vite reports the main JavaScript bundle above 500 kB.
- JavaScript logic suite passed: 154/154.
- Pint passed for all modified PHP files.
- `route:list` verified registration, account, verification, and password routes. `schedule:list` shows `content:publish-scheduled` every minute with overlap protection.
- `migrate:status` shows all six existing migrations ran, including users, reset tokens, sessions, and CMS tables. AUTH adds no migration.
- Runtime config is local (`APP_URL=http://benchlylabs.test`, `MAIL_MAILER=log`, secure session cookie false locally, HttpOnly true, SameSite=Lax). Production must supply HTTPS `APP_URL`; secure cookies default on under `APP_ENV=production`.
- Live browser QA was unavailable because no browser surface was connected. Static responsive and accessibility review covered narrow/full-width forms, mobile navigation breakpoint, native labeled controls, associated errors, keyboard-operable controls, and status announcements; live checks remain pending.

## Deployment and deferred items

- No database migration is required. Existing users and administrator rows are preserved.
- Existing account policy allows unverified users to view their account/settings; subscription and dashboard routes should require verified email. No account deletion, other-session revocation, or authentication analytics were added.
- Production must set `APP_URL` to the HTTPS canonical origin, configure the Plunk transport with a newly rotated key and verified sender address, and provide trusted proxy HTTPS forwarding where applicable. The local `log` mailer is treated as unavailable. Provider delivery was not verified, so the ticket remains blocked; see `AUTH-001-MAIL-IMPLEMENTATION.md` for exact configuration and deployment requirements.
- Password change rotates the remember token and current session; other already-authenticated database sessions are not forcibly terminated in this ticket.
- Account deletion, OAuth, two-factor authentication, dashboards, usage history, subscriptions, billing, and activity tracking remain deferred. No new dependencies were added.
