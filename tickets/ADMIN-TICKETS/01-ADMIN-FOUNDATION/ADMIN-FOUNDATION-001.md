
# ADMIN-FOUNDATION-001 — Admin Architecture, Authorization & Shell

## Status

CURRENT TICKET

Phase: Platform Administration

Prerequisite: PUBLIC UI OVERHAUL COMPLETE

Next: ADMIN-ANALYTICS-001

---

## 1. Objective

Establish the administrative foundation for Benchly Labs using the existing Laravel, React, Inertia, TypeScript, Tailwind CSS, and shadcn/ui stack.

The implementation must provide:

- Secure administrator authentication
- Server-enforced administrator authorization
- Protected `/admin` route namespace
- Consistent admin layout and navigation
- Minimal administrator overview page
- Reusable admin interface primitives
- Secure administrator provisioning
- Authorization and security regression tests
- Clear extension points for future modules

This ticket is foundational.

Do not implement business modules yet.

## 2. Starting Baseline

After UI-POLISH-001:

- Laravel: 426 tests, 2,919 assertions
- JavaScript logic: 154/154
- TypeScript: passed
- Production build: passed
- Modules: 2,598
- Operational public tools: 30
- No new dependencies

First inspect the repository and run existing verification.

Record actual CSS and JavaScript bundle sizes.

Stop if the baseline contains unexplained failures.

## 3. Architecture Principles

Laravel is the source of truth for:

- Authentication
- Authorization
- Administrative routes
- Session management
- Administrator identity
- Data access
- Administrative actions
- Audit boundaries

React/Inertia owns presentation and interaction.

Never rely on frontend navigation visibility as authorization.

The admin system must be independent of public tool processing.

Do not introduce a separate backend, SPA router, or authentication service.

## 4. Mandatory Repository Audit

Before implementing, inspect:

- Laravel version and configuration
- Existing User model and migration
- Existing authentication routes, controllers, middleware, and guards
- Existing session and CSRF configuration
- Existing Inertia shared props
- Existing React layout structure
- Existing shadcn components
- Existing authorization policies/gates
- Existing tests and factories
- Existing rate limiters
- Existing production deployment assumptions

Determine whether authentication already exists.

Reuse existing compatible authentication infrastructure.

Do not install a starter kit or replace existing authentication merely for convenience.

Document the findings.

## 5. Administrator Identity

Use the existing users table if appropriate.

For this phase, support a simple administrator role.

Preferred minimum:

`users.is_admin`

Requirements:

- Boolean
- Defaults to false
- Non-null
- Server-controlled
- Not mass assignable through public requests
- Cannot be changed through public registration/profile APIs
- Existing users remain non-admin after migration

If an existing role/permission architecture already exists, reuse it instead.

Do not create a complex RBAC system.

Future administrative permissions can be introduced when requirements justify them.

## 6. Authentication

Administrators must authenticate before accessing the admin panel.

Use Laravel's existing session-based authentication where available.

Required properties:

- Secure password hashing
- CSRF protection
- Session regeneration after successful login
- Session invalidation after logout
- CSRF token regeneration after logout
- Authentication attempt throttling
- Generic invalid-credential errors
- No credentials in logs
- No administrator credentials in frontend props

If authentication is absent, implement only the minimum secure login/logout functionality required for administrators.

Do not build public registration, passwordless login, social login, or customer account flows.

Avoid creating a second incompatible authentication system that AUTH-001 would later need to replace.

## 7. Authentication Routes

Preferred routes:

- `GET /admin/login`
- `POST /admin/login`
- `POST /admin/logout`

Use the existing authentication routes instead if they are already suitable.

Expected behavior:

Unauthenticated request to `/admin`:

- Redirect to the appropriate login page for browser/Inertia navigation.

Authenticated non-admin request:

- Return HTTP 403.

Authenticated admin request:

- Permit access.

Do not redirect non-admin users to the admin dashboard.

Do not leak protected admin data during redirects.

## 8. Administrator Provisioning

Provide a secure, explicit way to grant initial administrator access.

Preferred:

`php artisan admin:grant {email}`

Requirements:

- User must already exist.
- Command must not create a predictable account.
- Command must not generate or print passwords.
- Unknown user produces a controlled error.
- Existing admin can be handled idempotently.
- Command confirms the target identity before mutation.
- No administrator account is created automatically in production migrations.
- No hardcoded admin email or password.
- No public endpoint can grant administrator privileges.

Consider adding:

`php artisan admin:revoke {email}`

if this can be implemented safely and simply.

Prevent accidentally removing the final active administrator where practical.

Document the provisioning procedure.

## 9. Administrator Authorization

Create a dedicated authorization boundary.

Examples:

- `EnsureUserIsAdmin` middleware
- Laravel Gate/policy integration

Use existing conventions.

Requirements:

- Authentication and admin checks occur server-side.
- Every admin route is protected.
- Every future admin API/action can reuse the same boundary.
- Unauthorized access returns an appropriate 401/403/redirect response.
- Direct URL navigation cannot bypass authorization.
- Inertia requests cannot bypass authorization.
- Hiding links is not considered security.

Avoid scattered controller-level `is_admin` checks when centralized middleware can enforce access.

## 10. Route Architecture

Use a clearly named admin route group.

Conceptual structure:

```php
Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'admin'])
    ->group(function () {
        // Admin routes
    });
```

Adapt this to actual repository conventions.

Avoid applying administrator middleware to public routes.

Keep the admin login route outside the protected group.

Do not introduce broad wildcard routes that could shadow public tool routes.

## 11. Admin Shell

Build a reusable administration layout.

Suggested structure:

```text
AdminLayout
├── Sidebar
│   ├── Brand
│   ├── Overview
│   ├── Navigation
│   └── Account
├── Header
│   ├── Page title
│   └── Admin account menu
└── Main Content
```

The shell should feel like an operational product, not a marketing website.

Use the established Benchly Labs visual language.

Do not reuse the public advertising layout.

## 12. Admin Visual Direction

Design principles:

- Clean
- Compact
- Professional
- Functional
- Light-mode-first
- Clear hierarchy
- Consistent spacing
- Restrained borders
- Minimal shadows
- Accessible contrast

Avoid:

- Glassmorphism
- Large gradients
- Decorative illustrations
- Giant cards
- Oversized dashboard headers
- Excessive animations

Use existing Tailwind/shadcn primitives.

No new design-system dependency.

## 13. Admin Navigation

Build navigation from a centralized typed configuration.

Initially, the only functional destination should be:

- Overview

Future modules may include:

- Analytics
- Tools
- Content
- Users
- Subscriptions
- Operations
- Settings

Do not display nonfunctional navigation items as clickable destinations.

Do not create fake pages for future modules.

Keep future navigation extensible without implementing the modules.

Navigation must support:

- Active route state
- Accessible labels
- Keyboard navigation
- Responsive presentation
- Consistent icons

## 14. Desktop Layout

Use a stable sidebar and content area.

Requirements:

- Sidebar does not overlap content.
- Main content can grow vertically.
- Tables and future dashboards have reasonable available width.
- Long page titles do not break layout.
- Header remains coherent.
- Content width is deliberate.

Do not force the public 1280px container onto the admin dashboard if a wider operational layout is more appropriate.

Admin and public layouts should remain separate.

## 15. Mobile Layout

At mobile widths:

- Sidebar becomes an accessible navigation drawer or equivalent.
- Main content uses available viewport width.
- No horizontal overflow.
- Navigation opens and closes reliably.
- Focus behavior is sensible.
- Menu closes after navigation.
- Logout remains accessible.

Use existing UI dependencies.

Do not add another drawer library.

## 16. Admin Overview

Create:

`GET /admin`

Page title:

`Overview`

This is a foundation page, not the analytics dashboard.

Display a concise introduction to the administrative workspace.

Optional useful elements:

- Current administrator identity
- Platform name
- Links to operational public categories
- A short description of the admin workspace

Do not display invented:

- Visitors
- Tool runs
- Revenue
- Subscribers
- Conversion rates
- System health
- Storage usage

Real metrics belong to ADMIN-ANALYTICS-001.

Avoid fake statistic cards.

## 17. Shared Admin Page Primitives

Introduce only reusable components justified by the current shell.

Potential components:

- `AdminLayout`
- `AdminSidebar`
- `AdminHeader`
- `AdminPageHeader`
- `AdminContent`
- `AdminNavigation`

Use existing project naming conventions.

Do not build an entire table/chart/filter framework before those components are needed.

## 18. Admin Account Menu

Show the authenticated administrator's identity.

Provide:

- Account name/email as appropriate
- Logout

Do not expose:

- Password hash
- Remember token
- Session token
- Internal security metadata
- Unnecessary user attributes

Do not implement profile management yet.

## 19. Inertia Shared Props

Expose only minimal safe administrator information.

For example:

```text
id
name
email
is_admin
```

Only expose fields required by the UI.

Do not globally expose full Eloquent User models.

Do not expose administrator identity unnecessarily to public anonymous pages.

## 20. Authorization and Inertia

Verify that:

- Admin pages cannot be fetched by anonymous users.
- Non-admin users cannot fetch admin page props.
- Admin-only data is never present in public Inertia responses.
- Direct requests remain protected.
- Inertia navigation respects authorization.
- Shared props are appropriately scoped.

## 21. Security Headers and Caching

Audit existing security-header behavior.

Admin responses should not be publicly cacheable.

Apply appropriate private/no-store behavior to authenticated admin HTML/Inertia responses.

Do not globally disable caching for public tools or static assets.

Preserve existing CSRF, cookie, and session protections.

Do not introduce custom authentication tokens in browser storage.

## 22. Session Security

Verify existing Laravel session settings.

Requirements:

- HTTP-only session cookies
- Secure cookies in production HTTPS environments
- Appropriate SameSite configuration
- Session regeneration on login
- Session invalidation on logout
- CSRF protection
- No session identifiers in URLs

Do not weaken settings to make local development easier.

## 23. Login Throttling

Rate-limit authentication attempts.

Use Laravel's established rate-limiting facilities.

Avoid username/email enumeration through different error messages.

Do not implement account lockout complexity unnecessarily.

## 24. Logout

Logout must use POST with CSRF protection.

After logout:

- Session is invalidated.
- CSRF token is regenerated.
- Admin pages require authentication again.
- Browser navigation must not expose previously protected data through an application-level cache.

## 25. Public Platform Isolation

Admin work must not change:

- Homepage
- Five category pages
- Thirty operational tools
- FileActionResolver
- ToolRegistry public behavior
- File workflow handoff
- PDF/Image processing
- Text/Developer/Generator processing
- Advertising
- Waitlist
- Public SEO
- Sitemap
- Public analytics privacy

Do not add admin navigation to public tool pages.

## 26. SEO

Admin pages are private application surfaces.

Requirements:

- Noindex behavior
- No admin URLs in sitemap
- No public discovery links to admin
- No public structured-data exposure
- Appropriate admin login metadata

Do not rely on robots.txt as an access-control mechanism.

## 27. Error Handling

Provide controlled behavior for:

- Invalid credentials
- Missing credentials
- Unauthorized access
- Expired session
- CSRF failure
- Logout failure
- Missing admin route

Never expose stack traces or internal authentication details.

## 28. Audit Foundation

Do not build a full audit-log subsystem yet.

Identify future audit-sensitive actions:

- Administrator provisioning
- Administrator revocation
- Tool enable/disable
- CMS publication
- User suspension
- Subscription changes
- Platform settings

For current administrator grant/revoke commands, use safe operational logging where justified.

Never log passwords, tokens, or secrets.

Document the future audit integration point.

## 29. Database Changes

Keep database changes minimal.

Expected:

- `is_admin` migration if needed

Avoid:

- roles table
- permissions table
- admin_profiles table
- audit_logs table
- settings table
- subscriptions table
- dashboards table

unless existing infrastructure already uses them.

## 30. No Public Registration

This ticket must not introduce:

- Sign Up
- Register
- Create Account
- OAuth
- Social Login
- Passwordless Login
- Public User Dashboard

Those belong to AUTH-001 and USER-DASHBOARD-001.

The admin login may use the shared User model without exposing public registration.

## 31. Tests — Authentication

Cover:

- Login page loads
- Valid admin credentials authenticate
- Invalid credentials fail
- Nonexistent account fails safely
- Session regenerates after login
- Login throttling works
- Logout works
- Session invalidates
- CSRF behavior remains enforced

## 32. Tests — Authorization

Cover:

- Anonymous GET `/admin`
- Non-admin GET `/admin`
- Admin GET `/admin`
- Anonymous Inertia request
- Non-admin Inertia request
- Admin Inertia request
- Direct URL access
- Protected future route-group behavior
- Unauthorized admin data is not exposed

## 33. Tests — Administrator Provisioning

Cover:

- Grant existing user
- Grant nonexistent user
- Grant existing admin
- Revoke administrator if implemented
- Prevent unsafe final-admin revocation where supported
- Public requests cannot elevate privileges
- Mass assignment cannot elevate privileges

## 34. Tests — Database

Verify:

- `is_admin` defaults to false
- Existing users remain non-admin
- Admin flag is non-null
- Normal users cannot modify admin status through public inputs

## 35. Tests — Layout and Navigation

Cover:

- Admin shell renders
- Correct active navigation state
- Administrator identity is displayed safely
- Logout action is present
- Nonfunctional future modules are not clickable
- Public advertising is absent
- No fake metrics appear

## 36. Tests — SEO and Isolation

Cover:

- Admin excluded from sitemap
- Admin noindex
- Public homepage unchanged
- Public categories unchanged
- Public tool routes unchanged
- Public anonymous pages do not leak admin data
- Waitlist remains unchanged

## 37. Responsive and Accessibility QA

Review:

- 375px
- 390px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px

Check:

- Sidebar
- Mobile drawer
- Header
- Account menu
- Login form
- Focus states
- Keyboard navigation
- Labels
- Errors
- Touch targets
- Horizontal overflow

Use live browser QA if available.

If unavailable, report static verification separately.

## 38. Regression Verification

Run:

- Full Laravel test suite
- Full JavaScript logic suite
- Admin authentication tests
- Admin authorization tests
- Provisioning tests
- Public route tests
- ToolRegistry tests
- FileActionResolver tests
- Homepage/category regressions
- Waitlist regressions
- TypeScript
- Pint
- Production build
- Route verification
- Sitemap verification

Do not claim checks passed unless actually executed.

## 39. Dependency Policy

Expected:

NO NEW DEPENDENCIES.

If a new authentication or UI package appears necessary, stop and provide:

- Package
- Version
- Purpose
- Existing alternatives
- Security implications
- Maintenance status
- Bundle impact

Wait for approval.

## 40. Implementation Files

Follow repository conventions.

Expected areas may include:

```text
app/Http/Middleware/
app/Http/Controllers/Admin/
app/Http/Requests/
app/Console/Commands/
app/Models/User.php
database/migrations/
database/factories/
resources/js/layouts/admin/
resources/js/components/admin/
resources/js/pages/admin/
routes/web.php
tests/Feature/Admin/
```

Do not force this exact structure if the repository already has a better established organization.

## 41. Documentation

Create:

```text
tickets/ADMIN-TICKETS/01-ADMIN-FOUNDATION/ADMIN-FOUNDATION-001.md
```

Create:

```text
tickets/ADMIN-TICKETS/01-ADMIN-FOUNDATION/ADMIN-FOUNDATION-001-IMPLEMENTATION.md
```

Document:

- Starting architecture
- Authentication decision
- Administrator identity model
- Authorization strategy
- Route structure
- Admin shell components
- Navigation configuration
- Administrator provisioning
- Database migration
- Session security
- SEO isolation
- Tests
- Responsive verification
- Deployment requirements
- Deferred modules

## 42. Acceptance Criteria

The ticket is complete when:

1. Existing authentication infrastructure has been audited.
2. Existing User model and database schema have been audited.
3. Starting test baseline has been confirmed.
4. Administrator identity is represented securely.
5. Existing users do not become administrators automatically.
6. Admin privileges cannot be assigned through public requests.
7. Admin privileges cannot be assigned through unsafe mass assignment.
8. Admin login is functional.
9. Login attempts are rate-limited.
10. Login errors do not enumerate accounts.
11. Passwords are securely hashed.
12. Login regenerates the session.
13. Logout invalidates the session.
14. Logout regenerates the CSRF token.
15. Admin logout uses POST.
16. CSRF protection remains enforced.
17. `/admin` is protected.
18. Anonymous users cannot access admin content.
19. Non-admin users receive 403.
20. Admin users can access the overview.
21. Direct URL access cannot bypass authorization.
22. Inertia navigation cannot bypass authorization.
23. Admin data is not exposed through public shared props.
24. A reusable authorization boundary exists.
25. An explicit administrator provisioning mechanism exists.
26. Provisioning does not generate predictable credentials.
27. Provisioning does not expose passwords.
28. Provisioning is idempotent where appropriate.
29. Admin route names are consistent.
30. Public routes remain unchanged.
31. Admin shell is reusable.
32. Desktop navigation works.
33. Mobile navigation is accessible.
34. Active navigation state is clear.
35. Administrator identity is displayed safely.
36. Logout remains accessible.
37. Nonfunctional future navigation is hidden or noninteractive.
38. Overview page does not contain fabricated metrics.
39. Admin layout does not display public ads.
40. Existing shadcn/Tailwind design conventions are respected.
41. Admin layout is separate from public layout.
42. Admin pages are noindex.
43. Admin pages are excluded from sitemap.
44. Authenticated admin responses are not publicly cacheable.
45. Session cookies retain appropriate security settings.
46. No browser-storage authentication tokens are introduced.
47. Invalid credentials are handled safely.
48. Expired sessions are handled safely.
49. Unauthorized access is handled safely.
50. Internal authentication errors are not exposed.
51. No complex RBAC system is introduced.
52. No unnecessary database tables are introduced.
53. No public registration is introduced.
54. No public user dashboard is introduced.
55. No CMS is introduced.
56. No analytics dashboard is introduced.
57. No tool management is introduced.
58. No subscription administration is introduced.
59. No billing is introduced.
60. No pricing is introduced.
61. No fake dashboard metrics are introduced.
62. Existing 30 tool workflows remain functional.
63. Homepage remains functional.
64. All five categories remain functional.
65. FileActionResolver remains unchanged in behavior.
66. ToolRegistry remains unchanged in public behavior.
67. Advertising remains functional.
68. Waitlist remains functional.
69. Public privacy protections remain intact.
70. Authentication tests pass.
71. Authorization tests pass.
72. Provisioning tests pass.
73. Database privilege tests pass.
74. Admin layout tests pass.
75. Public isolation tests pass.
76. Admin SEO tests pass.
77. Mobile/static responsive verification is documented.
78. Keyboard and focus behavior are reviewed.
79. Full Laravel suite passes.
80. Full JavaScript suite passes.
81. TypeScript passes.
82. Pint passes.
83. Production build passes.
84. Routes are verified.
85. Sitemap is verified.
86. Bundle changes are documented.
87. No new dependencies are added without approval.
88. Live browser QA status is reported truthfully.
89. Implementation documentation is complete.
90. No subsequent admin module is started.

## 43. Implementation Order

Execute in this order:

1. Read previous UI implementation records.
2. Audit authentication and User model.
3. Audit sessions, middleware, Inertia, and authorization.
4. Run baseline tests and build.
5. Document architecture decision.
6. Add minimal administrator identity support.
7. Add administrator provisioning.
8. Implement/reuse secure admin login.
9. Implement/reuse secure logout.
10. Implement centralized admin authorization.
11. Register protected admin routes.
12. Build shared admin shell.
13. Build desktop navigation.
14. Build mobile navigation.
15. Build admin account menu.
16. Build minimal overview.
17. Scope safe Inertia props.
18. Apply admin SEO/cache protections.
19. Add authentication tests.
20. Add authorization tests.
21. Add provisioning tests.
22. Add database security tests.
23. Add layout/navigation tests.
24. Add public isolation tests.
25. Review responsive behavior.
26. Review accessibility.
27. Run all public regressions.
28. Run full Laravel suite.
29. Run JavaScript suite.
30. Run TypeScript.
31. Run Pint.
32. Run production build.
33. Verify routes and sitemap.
34. Record bundle impact.
35. Complete implementation record.
36. STOP.

## 44. Final Implementation Report

Return:

```text
ADMIN-FOUNDATION-001

Status:

Starting baseline:
Final baseline:

Authentication architecture:
Administrator identity:
Authorization middleware:
Admin routes:
Login:
Logout:
Provisioning command:

Admin shell:
Desktop navigation:
Mobile navigation:
Overview:
Account menu:

Session security:
CSRF:
Rate limiting:
Cache controls:
SEO/noindex:

Database changes:
Public isolation:

Authentication tests:
Authorization tests:
Provisioning tests:
Admin layout tests:
Public regression tests:

Laravel tests:
Assertions:
JavaScript tests:
TypeScript:
Pint:
Production build:
Routes:
Sitemap:

Responsive verification:
Accessibility verification:
Live browser QA:

Starting modules:
Final modules:
Starting CSS:
Final CSS:
Starting JS:
Final JS:

New dependencies:
Deployment requirements:

Deferred modules:
```

## 45. Stop Condition

When all acceptance criteria pass:

STOP.

Do not implement:

- ADMIN-ANALYTICS-001
- CMS-001
- AUTH-001
- USER-DASHBOARD-001
- PLANS-ENTITLEMENTS-001
- ADMIN-USERS-001
- ADMIN-SUBSCRIPTIONS-001
- PRICING-001
- BILLING-001

The next ticket will be issued separately.

---

# Remaining Platform Roadmap

DONE — PUBLIC UI OVERHAUL

CURRENT — ADMIN-FOUNDATION-001
Secure Admin Architecture, Authorization & Shell

NEXT — ADMIN-ANALYTICS-001
Platform Analytics & Operational Dashboard

THEN — CMS-001
Pages, Articles & Public Content Management

THEN — AUTH-001
Public User Authentication

THEN — USER-DASHBOARD-001
Lightweight User Dashboard

THEN — PLANS-ENTITLEMENTS-001
Plans, Capabilities & Usage Entitlements

THEN — ADMIN-USERS-001
User Administration

THEN — ADMIN-SUBSCRIPTIONS-001
Subscription Administration

THEN — PRICING-001
Public Pricing Experience

THEN — BILLING-001
Provider-Neutral Subscription Billing

