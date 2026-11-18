
# ADMIN-USERS-001 — User Management Foundation

## Project

Benchly Labs — benchlylabs.com

Ticket: ADMIN-USERS-001
Priority: HIGH
Status: READY FOR IMPLEMENTATION

Previous ticket:
PLANS-ENTITLEMENTS-001 — COMPLETE

Next ticket:
ADMIN-SUBSCRIPTIONS-001 — Subscription Administration Foundation

---

# 1. Objective

Build a secure, production-ready User Management module within the existing Benchly Labs administration system.

Administrators must be able to:

1. View registered users.
2. Search users.
3. Filter users by account and verification status.
4. Filter users by effective Free/Pro plan.
5. View individual user details.
6. Inspect account creation and verification information.
7. View effective plan and grant information.
8. Grant temporary or indefinite Pro access.
9. Revoke administrator-issued Pro access.
10. View administrative plan-change history.
11. Navigate between users, analytics, CMS, and other admin modules.

All user data must come from the backend.

Do not introduce billing, payment processing, or subscription purchases.

---

# PART A — BASELINE AND AUDIT

## 2. Existing Architecture

Benchly Labs currently includes:

- Laravel authentication
- Admin authentication and authorization
- User dashboard
- Account settings
- Email verification
- Favorite tools
- Free/Pro entitlement foundation
- Administrative Pro grant/revoke commands
- Admin analytics
- CMS
- Public tool directory
- 30 operational tools

Preserve all existing functionality.

## 3. Verified Baseline

Latest agent-reported baseline:

Laravel:
539 tests passed
3,726 assertions

JavaScript:
154/154 passed

TypeScript:
Passed

Pint:
Passed

Production build:
Passed

Vite modules:
2,819

Routes:
102

Migrations:
8

New dependencies:
None

Run the actual baseline before implementation.

Do not invent results.

## 4. Mandatory Code Audit

Inspect:

- User model
- Admin middleware
- AdminLayout
- Admin navigation
- Existing admin controllers
- Authentication routes
- User dashboard
- Email verification implementation
- UserFavoriteTool model
- UserPlanGrant model
- PlanCatalog
- EffectivePlanResolver
- EntitlementService
- plans:grant-pro command
- plans:revoke-pro command
- Existing audit conventions
- Existing pagination patterns
- Existing search/filter components
- Existing design tokens
- Existing tests

Reuse established conventions.

Do not rebuild existing architecture.

---

# PART B — ADMIN ROUTES

## 5. Route Structure

Implement:

GET /admin/users
GET /admin/users/{user}

POST /admin/users/{user}/plan-grants
POST /admin/users/{user}/plan-grants/{grant}/revoke

Suggested route names:

admin.users.index
admin.users.show
admin.users.plan-grants.store
admin.users.plan-grants.revoke

Use the project's existing route naming conventions if they differ.

## 6. Middleware

All routes must use existing admin authentication and authorization.

Require:

auth
admin

Use the existing centralized admin middleware.

Do not create a separate admin guard unless the project already requires it.

## 7. Authorization

Only authorized administrators may access these routes.

A regular authenticated user must receive 403.

A guest must follow the existing admin login behavior.

Do not expose user management through public account routes.

## 8. Route Model Binding

Use Laravel route model binding where appropriate.

Ensure:

- Missing users return 404.
- Missing grants return 404.
- Grants belonging to another user cannot be revoked through the current user's route.
- Route parameters cannot bypass authorization.

---

# PART C — USER LISTING

## 9. Admin Users Page

Route:

GET /admin/users

Page title:

Users

Description:

"Manage registered accounts, review verification status, and control administrative Pro access."

Use the existing AdminLayout.

Do not create a separate admin application.

## 10. User Table

Display:

- User
- Email
- Email verification status
- Effective plan
- Registration date
- Actions

Use real database values.

Do not invent activity or engagement statistics.

## 11. User Identity

Display the user's actual name and email.

Handle:

- Long names
- Long email addresses
- Missing optional fields
- Unicode characters

Escape all user-provided content.

Do not render raw HTML from user records.

## 12. Verification Status

Use the actual email_verified_at value.

Display:

Verified
Unverified

Do not infer verification from whether the user has logged in.

## 13. Effective Plan

Resolve the user's plan using the existing EffectivePlanResolver.

Do not infer Pro status by checking whether any grant exists.

Expired, revoked, or future grants must not appear as active Pro access.

## 14. Registration Date

Use users.created_at.

Format dates consistently with existing admin pages.

Preserve correct timezone semantics.

## 15. Actions

Each row should provide:

View User

Do not introduce destructive actions into the table.

Do not add account deletion or password reset controls.

---

# PART D — SEARCH AND FILTERS

## 16. Search

Support server-side search by:

- Name
- Email

Search must be:

- Case-insensitive
- Trimmed
- Bounded in length
- Safe from SQL injection
- Compatible with PostgreSQL

Do not load all users into the browser for filtering.

## 17. Verification Filter

Support:

All
Verified
Unverified

Apply filters on the backend.

## 18. Plan Filter

Support:

All
Free
Pro

Important:

Plan filtering must use the effective plan rules.

Do not simply filter for rows with a Pro grant.

A user with an expired or revoked grant must appear under Free.

## 19. Pagination

Use server-side pagination.

Recommended default:

20 users per page.

Use the project's established pagination conventions.

Preserve filters across pagination.

## 20. Sorting

Support a deterministic default:

Newest registered first.

Use created_at with a stable ID tie-breaker.

Optional sorting:

Oldest registered first.

Do not add unnecessary sorting controls.

## 21. Query Performance

Avoid N+1 queries.

Do not resolve plan status by loading every grant individually in a loop.

Implement an efficient approach that preserves the exact resolver semantics.

If plan filtering requires a specialized query, centralize that query logic.

Do not duplicate entitlement business rules across SQL and PHP without tests proving equivalence.

## 22. Empty States

No users:

"No registered users yet."

No search results:

"No users match your filters."

Provide a clear reset-filters action.

---

# PART E — USER DETAIL PAGE

## 23. User Detail

Route:

GET /admin/users/{user}

Page title:

User Details

Include the user's actual name in the page heading where appropriate.

## 24. Page Structure

Organize the page into clear sections:

1. Account Information
2. Email Verification
3. Current Plan
4. Pro Access Management
5. Plan Grant History

Use meaningful headings and descriptions.

Do not create a single oversized form containing unrelated controls.

## 25. Account Information

Display:

- User ID
- Name
- Email
- Registration date
- Last account update date

Only show fields that actually exist.

Do not invent last-login timestamps.

Do not expose password hashes, remember tokens, or session credentials.

## 26. Email Verification

Display:

- Verified or Unverified
- Verification timestamp if available

Do not provide an admin button to bypass email verification.

Do not mark users verified manually in this ticket.

## 27. Administrator Status

If the existing User model has is_admin, display an accurate administrator indicator.

Do not provide a toggle for is_admin.

Preserve the existing admin:grant and admin:revoke security model.

## 28. Current Plan

Display:

- Effective plan
- Entitlement source, if available and safe
- Actual expiration, if applicable

Examples:

Free
Pro — Expires 12 December 2026
Pro — No scheduled expiration

Do not invent subscription renewal dates.

## 29. Plan Source

Distinguish administrator-issued Pro access from future billing subscriptions.

Current supported source:

admin

Do not label an administrative grant as a paid subscription.

---

# PART F — ADMINISTRATIVE PRO GRANTS

## 30. Objective

Allow authorized administrators to grant Pro access to a registered user.

Reuse the existing UserPlanGrant architecture.

Do not create another plan assignment table.

## 31. Grant Form

On the user detail page, provide:

Grant Pro Access

Fields:

- Access duration
- Optional administrative reason

Duration options:

- 7 days
- 30 days
- 90 days
- 1 year
- Indefinite

Use backend-generated expiration timestamps.

Do not trust browser-provided expires_at values.

## 32. Administrative Reason

A short reason may be collected for auditability.

Examples:

- Internal testing
- Customer support
- Promotional access
- Manual entitlement correction

Do not store payment credentials or sensitive personal information in reasons.

Set a reasonable maximum length.

If adding a reason requires a migration, use the existing grant/audit architecture appropriately.

## 33. Grant Creation

Endpoint:

POST /admin/users/{user}/plan-grants

Requirements:

- Administrator authenticated
- User exists
- Valid duration
- Valid reason length
- Server-generated plan_code = pro
- Server-generated source = admin
- Server-generated starts_at
- Server-generated expires_at
- Acting administrator recorded

Do not accept plan_code or source from the browser.

## 34. Existing Grant Compatibility

Review the existing plans:grant-pro command.

The admin UI and Artisan command must share the same underlying grant service or domain logic.

Do not implement different expiration rules.

Do not create duplicate grant lifecycle logic.

## 35. Multiple Active Grants

Define deterministic behavior when a user already has active Pro access.

Recommended:

- Do not create an accidental duplicate active grant.
- Show the existing active grant.
- Require an explicit administrative decision to extend or replace access.

Do not silently overwrite grants.

Do not revoke a legitimate grant merely because an administrator submits another request.

## 36. Indefinite Access

Indefinite grants must require an explicit selection.

Do not make indefinite access the default.

Clearly display:

No expiration

Record the acting administrator and grant reason.

## 37. Confirmation

Before creating a grant, clearly show:

- Target user
- Plan
- Duration
- Expiration
- Administrative action

Avoid accidental grants.

Use accessible confirmation behavior.

## 38. Successful Grant

After creation:

- Redirect back to user detail.
- Show success feedback.
- Display updated effective plan.
- Display the new grant in history.

Do not claim payment was collected.

---

# PART G — PRO REVOCATION

## 39. Objective

Allow administrators to revoke an existing administrator-issued Pro grant.

## 40. Revoke Endpoint

POST /admin/users/{user}/plan-grants/{grant}/revoke

Validate:

- Administrator authenticated
- User exists
- Grant exists
- Grant belongs to target user
- Grant source is admin
- Grant has not already been revoked

## 41. Revocation Behavior

Use the existing grant revocation rules.

Record:

- Revocation timestamp
- Acting administrator
- Optional reason

Do not delete the grant.

Retain history for auditability.

## 42. Multiple Grants

Revoking one grant must not automatically revoke unrelated grants.

Recalculate effective plan after revocation.

If another valid Pro grant remains, the user may remain Pro.

Do not force Free if another legitimate active grant exists.

## 43. Confirmation

Require a clear confirmation before revocation.

Show:

- User
- Grant
- Effective date
- Resulting plan, if determinable

Avoid destructive one-click actions.

## 44. Idempotency

Repeated revocation requests must not corrupt grant history.

Use safe transactional behavior.

Do not overwrite the original revocation timestamp or actor.

---

# PART H — AUDIT LOGGING

## 45. Audit Requirements

Administrative plan mutations must be attributable.

Record:

- Target user ID
- Grant ID
- Action
- Acting administrator ID
- Timestamp
- Previous relevant state
- New relevant state
- Reason, if provided

Use the existing audit infrastructure where appropriate.

## 46. Audit Actions

At minimum:

plan_grant.created
plan_grant.revoked

Use the project's naming conventions if different.

## 47. Transactional Integrity

Grant mutation and audit recording must be atomic.

Do not commit a grant without its required audit record.

Do not write an audit record claiming success when the grant mutation fails.

## 48. Sensitive Data

Do not include:

- Passwords
- Password reset tokens
- Email verification URLs
- Plunk credentials
- Uploaded files
- Processing content
- Download tokens

in audit records.

## 49. Grant History

Show an ordered history of:

- Created grants
- Start dates
- Expiration dates
- Revocations
- Source
- Administrative reason where appropriate

Do not invent billing transactions.

---

# PART I — ADMIN UI DESIGN

## 50. Design System

Reuse:

- AdminLayout
- Existing sidebar
- Existing tables
- Existing form controls
- Existing buttons
- Existing badges
- Existing dialogs
- Existing pagination components

Do not introduce a new UI library.

## 51. Admin Navigation

Add:

Users

to the existing admin navigation.

Place it logically alongside Overview, Analytics, and CMS.

Preserve all existing navigation items.

## 52. Users Listing Design

Use:

- Clear heading
- Short description
- Search input
- Filter controls
- Compact table
- Pagination
- Empty states

Avoid excessive decorative cards.

## 53. User Detail Design

Use a readable layout with distinct sections.

Administrative actions should be visually separate from account information.

Avoid placing dangerous controls directly beside ordinary navigation.

## 54. Responsive Behavior

Review:

375px
390px
768px
1024px
1280px
1440px
1920px

Ensure:

- Tables remain usable
- Filters wrap correctly
- Forms fit mobile widths
- Dialogs remain accessible
- Long emails do not overflow
- Action buttons remain usable

## 55. Accessibility

Provide:

- Semantic headings
- Accessible labels
- Keyboard navigation
- Visible focus states
- Descriptive action labels
- Confirmation dialog focus management
- Accessible error messages
- Clear status indicators

Do not rely on color alone.

---

# PART J — DATA SECURITY

## 56. Safe Admin DTOs

Use explicit server-side response structures.

Do not pass full Eloquent User models directly to Inertia.

Suggested:

```ts
type AdminUserSummary = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  isAdmin: boolean;
  effectivePlan: "free" | "pro";
  createdAt: string;
};
```

Adapt ID types to the existing schema.

## 57. Sensitive Fields

Never expose:

- password
- remember_token
- password reset tokens
- session IDs
- API credentials
- Private authentication URLs
- Uploaded file metadata
- Processing capability tokens

## 58. Cache Policy

All admin user management pages must use:

Cache-Control: private, no-store

Apply noindex metadata.

Do not publicly cache user listings or details.

## 59. CSRF

All mutations must use CSRF-protected POST requests.

Do not create grants or revoke access through GET.

## 60. Rate Limiting

Apply appropriate mutation rate limits.

Do not allow repeated automated grant creation.

Use admin identity and existing rate-limiting conventions.

## 61. Validation

Use Laravel Form Requests or established validation patterns.

Reject unexpected fields.

Do not accept arbitrary:

user_id
plan_code
source
starts_at
expires_at
revoked_at
created_by
revoked_by

from client input.

## 62. Authorization

Use the existing admin authorization boundary.

Do not rely on frontend navigation visibility.

Every controller mutation must enforce authorization server-side.

---

# PART K — PERFORMANCE

## 63. Pagination

Never load the entire user table into memory.

Use database pagination.

## 64. Plan Resolution

Avoid N+1 grant queries.

Ensure effective plan filtering and display remain consistent.

## 65. Search Indexes

Inspect existing indexes before adding new ones.

Add only justified indexes.

Do not create redundant indexes.

## 66. Query Efficiency

Review query plans where necessary.

Avoid full-table PHP filtering for effective plan status.

Do not compromise correctness for premature optimization.

---

# PART L — AUTOMATED TESTING

## 67. User Listing Tests

Test:

- Admin can list users.
- Guest cannot access.
- Non-admin cannot access.
- Pagination works.
- Search by name works.
- Search by email works.
- Verification filters work.
- Effective Free filter works.
- Effective Pro filter works.
- Expired grants resolve as Free.
- Revoked grants resolve as Free.
- Future grants resolve as Free.
- Sorting is deterministic.

## 68. User Detail Tests

Test:

- Admin can view a user.
- Missing user returns 404.
- Account details are accurate.
- Verification status is accurate.
- Effective plan is accurate.
- Grant history is accurate.
- Sensitive attributes are excluded.

## 69. Grant Creation Tests

Test:

- Admin can grant Pro.
- Non-admin cannot grant Pro.
- Guest cannot grant Pro.
- Duration is validated.
- Expiration is server-generated.
- Indefinite grant is explicit.
- Source is always admin.
- Plan is always Pro.
- Acting administrator is recorded.
- Duplicate active grant policy enforced.
- Audit record created.
- Mutation and audit are atomic.

## 70. Revocation Tests

Test:

- Admin can revoke an admin grant.
- Non-admin cannot revoke.
- Guest cannot revoke.
- Cross-user grant revocation rejected.
- Missing grant rejected.
- Repeated revocation safe.
- Revocation actor recorded.
- Revocation timestamp preserved.
- Other active grants remain unaffected.
- Effective plan recalculated.
- Audit record created.

## 71. Security Tests

Test:

- No password hashes in Inertia props.
- No reset tokens in props.
- No session identifiers in props.
- No private file data in props.
- No public grant mutation routes.
- No mass-assignment privilege escalation.
- CSRF protection preserved.
- Admin middleware enforced.
- No cache leakage.

## 72. Entitlement Regression Tests

Test:

- Anonymous Free fallback.
- Registered Free fallback.
- Active Pro grant.
- Expired Pro fallback.
- Revoked Pro fallback.
- Future grant fallback.
- Multiple grant precedence.
- Pro advertising suppression.
- Free advertising eligibility.

## 73. Existing Feature Regressions

Run tests for:

- Authentication
- User dashboard
- Favorites
- Admin foundation
- Admin analytics
- CMS
- PDF tools
- Image tools
- Text tools
- Developer tools
- Generators

All 30 tools must remain available to anonymous visitors.

---

# PART M — STRICT EXCLUSIONS

## 74. Do Not Implement

- User account deletion
- User suspension
- User impersonation
- Admin password reset
- Manual email verification
- Administrator role management
- Bulk user mutations
- User CSV exports
- Marketing email campaigns
- Subscription billing
- Payment collection
- Payment providers
- Invoices
- Refunds
- Coupons
- Pricing pages
- Subscription webhooks
- Usage quotas
- Permanent uploaded file storage
- File processing history
- Download history
- Browser-only tool telemetry
- New public processing tools

These require separate tickets.

---

# PART N — DEPLOYMENT

## 75. Database Changes

Add migrations only where required for:

- Auditability
- Administrative grant attribution
- Administrative reasons

Do not duplicate existing grant tables.

Use the current PostgreSQL conventions.

## 76. Existing Grants

Preserve all existing grants.

Do not overwrite or delete existing plan records.

## 77. Existing Artisan Commands

Preserve:

plans:grant-pro
plans:revoke-pro

Ensure they continue to function.

Share underlying business logic with the admin UI where appropriate.

## 78. Existing Production Blockers

AUTH-001-MAIL remains blocked on:

- Plunk key rotation
- Replacement key configuration
- Sender domain verification
- HTTPS production URL
- Live email delivery

Do not alter Plunk integration in this ticket.

---

# PART O — VERIFICATION

## 79. Required Commands

Run the project's appropriate equivalents of:

```bash
php artisan migrate
php artisan test
php artisan pint --test
php artisan route:list
php artisan schedule:list

pnpm exec tsc --noEmit
pnpm test
pnpm build
```

Use existing scripts if they differ.

## 80. Manual QA

Verify:

1. Admin logs in.
2. Admin opens Users.
3. Admin searches for a user.
4. Admin filters by verification status.
5. Admin filters by effective plan.
6. Admin opens user detail.
7. Admin grants temporary Pro access.
8. Dashboard reflects Pro.
9. Pro advertising is suppressed.
10. Admin revokes Pro.
11. Dashboard reflects Free.
12. Advertising eligibility returns.
13. Grant history remains visible.
14. Regular users cannot access admin management.
15. Existing public tools remain usable.

Do not claim live browser QA if automation is unavailable.

---

# PART P — DOCUMENTATION

## 81. Ticket Record

Create:

tickets/ADMIN-TICKETS/05-USERS/ADMIN-USERS-001.md

## 82. Implementation Record

Create:

tickets/ADMIN-TICKETS/05-USERS/ADMIN-USERS-001-IMPLEMENTATION.md

Document:

- Architecture
- Routes
- Controllers
- Form Requests
- User queries
- Plan resolution
- Grant creation
- Grant revocation
- Audit schema
- Authorization
- UI
- Privacy
- Tests
- Deployment requirements
- Deferred features

---

# PART Q — ACCEPTANCE CRITERIA

## 83. User Management

- [ ] Admin Users navigation exists.
- [ ] Users listing exists.
- [ ] Search works.
- [ ] Verification filtering works.
- [ ] Effective plan filtering works.
- [ ] Pagination works.
- [ ] User detail exists.
- [ ] Sensitive fields excluded.

## 84. Plan Administration

- [ ] Existing entitlement resolver reused.
- [ ] Admin can grant Pro.
- [ ] Admin can revoke Pro.
- [ ] Grant duration validated.
- [ ] Indefinite grants explicit.
- [ ] Duplicate grant policy enforced.
- [ ] Grant history preserved.
- [ ] Acting administrator recorded.
- [ ] Audit events persisted atomically.
- [ ] Existing Artisan commands preserved.

## 85. Security

- [ ] Admin middleware enforced.
- [ ] Non-admin users denied.
- [ ] Guest users denied.
- [ ] CSRF protection enforced.
- [ ] Cross-user mutations rejected.
- [ ] Mass assignment protected.
- [ ] Sensitive props excluded.
- [ ] No public user management endpoints.
- [ ] Private/no-store responses.

## 86. Quality

- [ ] Focused tests pass.
- [ ] Full Laravel suite passes.
- [ ] JavaScript tests pass.
- [ ] TypeScript passes.
- [ ] Pint passes.
- [ ] Production build passes.
- [ ] Existing tools remain functional.
- [ ] No unnecessary dependencies.
- [ ] Documentation complete.

---

# PART R — IMPLEMENTATION ORDER

## 87. Execute in This Order

1. Audit existing admin and entitlement architecture.
2. Establish test baseline.
3. Inspect UserPlanGrant schema.
4. Define admin user DTOs.
5. Implement user listing query.
6. Implement effective plan filtering.
7. Implement user detail query.
8. Add necessary audit schema.
9. Refactor grant logic into reusable service if needed.
10. Implement admin grant endpoint.
11. Implement admin revocation endpoint.
12. Add transactionally consistent audit recording.
13. Create Users listing UI.
14. Create User detail UI.
15. Add grant form and confirmation.
16. Add revoke confirmation.
17. Add grant history display.
18. Add admin navigation.
19. Add responsive behavior.
20. Add accessibility support.
21. Add user listing tests.
22. Add user detail tests.
23. Add grant lifecycle tests.
24. Add authorization tests.
25. Add privacy tests.
26. Run entitlement regressions.
27. Run authentication regressions.
28. Run dashboard regressions.
29. Run admin/CMS regressions.
30. Run public tool regressions.
31. Run full Laravel suite.
32. Run JavaScript suite.
33. Run TypeScript.
34. Run Pint.
35. Run production build.
36. Verify migrations and routes.
37. Update documentation.
38. STOP.

---

# PART S — FINAL REPORT

## 88. Required Output

Return:

ADMIN-USERS-001 — FINAL

Status: COMPLETE / BLOCKED

Starting baseline:
Final baseline:

Admin Users route:
Admin navigation:
User listing:
Search:
Verification filters:
Plan filters:
Pagination:
User detail:

Grant service:
Grant creation:
Grant duration:
Indefinite grants:
Duplicate grant policy:
Grant revocation:
Multiple grants:
Audit records:
Acting administrator:
Existing Artisan compatibility:

Authorization:
CSRF:
Rate limiting:
User isolation:
Sensitive data protection:
Cache policy:

User listing tests:
User detail tests:
Grant tests:
Revocation tests:
Authorization tests:
Privacy tests:

Laravel tests:
Assertions:
JavaScript tests:
TypeScript:
Pint:
Production build:

Migrations:
Routes:
Scheduler:

Responsive QA:
Accessibility QA:
Live browser QA:

New dependencies:
Outstanding Plunk blockers:
Deployment requirements:
Deferred functionality:

Documentation:

---

# 89. Stop Condition

Mark COMPLETE only when:

1. Administrators can securely inspect registered users.
2. Search, filtering, and pagination work.
3. Effective plan status is accurate.
4. Pro grants can be created and revoked safely.
5. Grant changes are auditable.
6. Existing entitlement behavior remains correct.
7. Existing public tools remain accessible.
8. Required automated tests pass.
9. Documentation is complete.

Return the final report and STOP.

Do not automatically begin ADMIN-SUBSCRIPTIONS-001.

Next ticket:

ADMIN-SUBSCRIPTIONS-001 — Subscription Administration Foundation

