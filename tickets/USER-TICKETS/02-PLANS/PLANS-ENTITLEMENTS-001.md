
# PLANS-ENTITLEMENTS-001 — Free/Pro Plans and Entitlement Enforcement

## Project

Benchly Labs — benchlylabs.com

Ticket: PLANS-ENTITLEMENTS-001
Priority: HIGH
Status: READY FOR IMPLEMENTATION

Previous ticket:
USER-DASHBOARD-001 — COMPLETE

Next ticket:
ADMIN-USERS-001 — User Management Foundation

---

# 1. Objective

Implement the backend foundation for Free and Pro plans, feature entitlements, subscription readiness, and privacy-safe usage limits.

The system must support future monetization without introducing payments, checkout, billing providers, or arbitrary restrictions on existing tools.

The backend must determine:

1. Which plan a user currently has.
2. Which features the plan permits.
3. Which usage allowances apply.
4. Whether an authenticated user is eligible for an ad-free experience.
5. Whether a capability is available, limited, or unavailable.
6. How a future subscription can change a user's effective plan.
7. How expired or invalid Pro access safely falls back to Free.

Do not implement billing in this ticket.

Do not introduce Stripe, Paddle, Paystack, or another payment provider.

Do not introduce payment provider SDKs.

---

# PART A — CURRENT BASELINE

## 2. Existing Implementation

Benchly Labs currently includes:

- 30 operational tools
- Five public tool categories
- Laravel authentication
- Email verification
- Account settings
- User dashboard
- Favorite tools
- Admin dashboard
- Admin analytics
- CMS
- Advertising placement infrastructure
- Temporary file processing
- Browser-only text/developer/generator tools

The existing tool categories are:

PDF
Image
Text
Developer
Generators

All existing public tools are anonymously accessible.

Preserve this behavior.

## 3. Verified Baseline

Latest reported verification:

Laravel:
517 tests passed
3,519 assertions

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

Database migrations:
7

Routes:
102

New dependencies:
None

Establish the actual current baseline before editing.

Do not invent verification results.

## 4. Existing Blockers

AUTH-001-MAIL remains blocked on:

- Rotation of previously exposed Plunk key
- Secure replacement key configuration
- Sender domain verification
- Production HTTPS configuration
- Live verification/reset delivery

Live browser QA for USER-DASHBOARD-001 was unavailable.

Do not mark these requirements resolved without evidence.

They must not prevent implementation of the entitlement foundation.

---

# PART B — PRODUCT RULES

## 5. Plan Definitions

Introduce two initial plans:

FREE
PRO

Use stable machine-readable identifiers.

Suggested:

free
pro

Do not use display names as database identifiers.

## 6. Free Plan

Free is the default effective plan for:

- Anonymous visitors
- Newly registered users
- Registered users without an active Pro entitlement
- Users whose Pro access has expired
- Users whose Pro access has been revoked

Free users retain access to all 30 currently operational public tools.

Free may display advertising.

Do not introduce artificial restrictions on existing tools in this ticket.

## 7. Pro Plan

Pro represents a future paid offering.

Its initial foundation must support:

- Ad-free eligibility
- Higher future usage allowances
- Premium capability entitlements
- Future subscription lifecycle integration

Do not claim that Pro payments are available.

Do not create a checkout.

Do not create an upgrade purchase flow.

Do not invent Pro prices.

## 8. Anonymous Users

Anonymous visitors must retain access to all existing tools.

They do not receive a persisted subscription or plan record.

Resolve their effective entitlements as Free.

Do not create anonymous user accounts.

Do not assign permanent anonymous identifiers merely to support plans.

## 9. Existing Users

Existing registered users must retain their current functionality.

Do not require users to choose a plan.

Do not automatically upgrade users to Pro.

Do not create fake active subscriptions.

A user without an active entitlement must resolve to Free.

## 10. Plan Precedence

Implement deterministic effective-plan resolution.

Recommended initial rules:

1. Explicit active administrative entitlement, if supported.
2. Future active subscription entitlement, when implemented.
3. Free fallback.

Only implement sources actually supported in this ticket.

Do not invent subscription states that are not persisted or validated.

Expired or revoked entitlements must not remain active.

---

# PART C — BACKEND ARCHITECTURE

## 11. Backend Source of Truth

Implement a centralized entitlement architecture.

Suggested components:

PlanCode
EntitlementKey
PlanCatalog
EffectivePlanResolver
EntitlementService

Adapt naming to existing project conventions.

Do not scatter plan logic across controllers.

Do not hardcode entitlement checks in React.

## 12. Plan Catalog

Create a centralized, version-controlled plan catalog.

It should define:

- Plan code
- Display name
- Description
- Feature entitlements
- Usage allowances
- Advertising eligibility

The initial catalog may be configuration-backed.

Do not create a plan administration database unless required by current functionality.

Do not build an unnecessary pricing management system.

## 13. Stable Entitlement Keys

Define stable capability identifiers.

Suggested initial keys:

ads.hide
tools.public.access
tools.premium.access
usage.higher_limits

Use actual application naming conventions.

Document every entitlement.

Avoid vague capability strings that cannot be meaningfully enforced.

## 14. Entitlement Semantics

Define a clear distinction between:

- Boolean capabilities
- Numeric allowances
- Unlimited allowances
- Unsupported or not-yet-implemented capabilities

Do not use arbitrary magic values such as -1 without a documented contract.

Do not treat a missing allowance as unlimited.

Fail closed for premium-only capabilities.

Fail safely without restricting existing public tools.

## 15. EffectivePlanResolver

Implement a single service that determines the user's effective plan.

Inputs:

- Nullable authenticated User
- Current time
- Valid entitlement source, if present

Output:

- Effective plan code
- Effective entitlement definitions
- Source of entitlement
- Relevant expiration where applicable

The service must be deterministic and testable.

## 16. EntitlementService

Implement a centralized service with methods equivalent to:

effectivePlan(?User $user)

can(?User $user, EntitlementKey $capability)

allowance(?User $user, EntitlementKey $capability)

isAdFree(?User $user)

Use strongly typed contracts where practical.

Do not depend on frontend state.

## 17. Unknown Entitlements

Unknown entitlement keys must not silently grant access.

Reject or safely deny unknown capabilities.

Do not interpret missing catalog entries as permission.

## 18. Time Handling

Use UTC for persisted timestamps.

Use Laravel's time facilities.

Use injected or test-controllable time when evaluating expiration.

Do not rely on frontend clocks.

---

# PART D — PRO ENTITLEMENT LIFECYCLE

## 19. Purpose

Provide a minimal way to represent legitimate Pro access before billing integration.

This is an entitlement record, not a payment subscription.

Do not fabricate payment transactions.

## 20. Suggested Model

UserPlanGrant

Suggested table:

user_plan_grants

Fields:

- id
- user_id
- plan_code
- source
- starts_at
- expires_at
- revoked_at
- created_at
- updated_at

Use the repository's established ID conventions.

## 21. Grant Sources

Use explicit supported sources.

Initially:

admin

Future sources may include:

subscription
promotion

Do not accept unsupported sources from public requests.

Do not create a fake subscription integration.

## 22. Grant Validation

Enforce:

- Valid plan code
- Valid user
- Supported source
- Valid date ordering
- Explicit expiration semantics
- Revocation support

Define whether null expires_at means indefinite access.

If indefinite grants are supported, they must be deliberate and auditable.

## 23. Active Grant Definition

A grant is active only when:

- It belongs to the user
- Its plan is recognized
- Its start time is not in the future
- It has not been revoked
- Its expiration has not passed

Use a consistent boundary rule for expiration.

## 24. Multiple Grants

Define deterministic behavior when multiple grants exist.

Recommended:

- Select the highest valid plan.
- Use stable precedence rules.
- Use deterministic tie-breaking.
- Do not allow expired grants to override active grants.

With only Free and Pro, avoid unnecessary complex priority machinery.

## 25. Administrative Granting

Do not build a full admin subscription management interface.

If a safe administrative grant mechanism is required for testing:

- Use an authenticated admin-only operation or an explicit Artisan command.
- Require a valid user identifier.
- Require an explicit expiration or deliberate indefinite flag.
- Record grant source.
- Support revocation.
- Prevent accidental mass assignment.
- Produce safe audit information.

Do not create public endpoints for changing plans.

## 26. Auditability

Plan changes must be attributable to a trusted source.

Record enough information to explain:

- Who or what granted access
- When access started
- When access expires
- Whether it was revoked

Do not store sensitive payment data.

If administrative grants are implemented, record the acting administrator where the existing audit architecture supports it.

---

# PART E — ADVERTISING ENTITLEMENTS

## 27. Existing Ad Infrastructure

Benchly Labs already includes provider-neutral advertising placements.

Examples:

homepage-inline
category-inline
tool-top
tool-result
content-inline
tool-left
tool-right

Preserve the existing AdSlot architecture.

Do not integrate an advertising network.

## 28. Free Advertising Eligibility

Free users and anonymous visitors may see advertising placements.

Do not guarantee that an ad will actually render.

Advertising eligibility is separate from ad inventory availability.

## 29. Pro Ad-Free Eligibility

An active Pro entitlement must make the user eligible for an ad-free experience.

Use the centralized entitlement service.

Do not hardcode:

user.plan === "pro"

in individual page components.

## 30. Server-Authoritative Ad Policy

Determine ad eligibility on the backend.

Expose only the minimal safe presentation state to React.

Suggested:

canShowAds: boolean

Do not expose grant internals or private audit metadata.

## 31. AdSlot Integration

Integrate the resolved advertising policy with the shared AdSlot system.

Requirements:

- Anonymous visitor: eligible for ads.
- Free user: eligible for ads.
- Active Pro user: no ads.
- Expired Pro user: eligible for ads.
- Revoked Pro user: eligible for ads.

Do not leave empty ad containers or reserved rail spacing when Pro suppresses advertisements.

## 32. Public Caching

Review how entitlement-dependent ad rendering interacts with public page caching.

Do not cache a personalized Pro response publicly.

Do not expose another user's entitlement state.

Avoid cache contamination between anonymous, Free, and Pro visitors.

## 33. Existing Tool Processing

Ad suppression must not alter:

- Tool availability
- Upload handling
- Processing operations
- Download capabilities
- Tool output

Ad eligibility is a presentation capability, not a processing permission.

---

# PART F — TOOL ACCESS ENTITLEMENTS

## 34. Public Tool Policy

All 30 existing tools remain available to:

- Guests
- Free users
- Pro users

Do not convert existing tools into Pro-only features.

## 35. Premium Tool Foundation

Create a reusable authorization seam for future premium capabilities.

Examples:

- Future premium tools
- Future batch operations
- Future enhanced processing limits

Do not mark existing tools as premium.

Do not display locked tools without a real product decision.

## 36. Backend Enforcement

When a premium capability is introduced, the backend must enforce it.

Frontend badges and disabled buttons are insufficient.

The entitlement service must be reusable from:

- Controllers
- Services
- Jobs
- Processing entry points

Do not depend on Inertia props for authorization.

## 37. ToolRegistry Compatibility

ToolRegistry remains the source of truth for tool metadata.

Do not duplicate tool definitions in the plan catalog.

Future tool capability requirements may reference entitlement keys.

Keep registry metadata and entitlement policy responsibilities separate.

## 38. Guest Access

Do not add global authentication middleware to public tool routes.

Do not break file-first workflows.

Do not require account creation to use tools.

---

# PART G — USAGE LIMIT FOUNDATION

## 39. Objective

Prepare backend usage allowance infrastructure for future plan-based limits.

Do not impose new quotas on existing public tools.

## 40. Usage Measurement

Review existing server-verified operation events.

Use only reliable events.

Distinguish:

- Operation started
- Operation succeeded
- Operation failed
- Download delivered

Do not assume every request represents a completed tool operation.

## 41. Privacy

Never store:

- Uploaded filenames
- File contents
- File hashes
- Private paths
- Download capability tokens
- Signed download URLs
- OCR output
- Text input
- JSON payloads
- Base64 payloads
- Generated passwords
- QR payloads
- EXIF/GPS metadata

## 42. Browser-Only Tools

Text, Developer, and Generator tools must remain browser-only.

Do not transmit their content to the backend to count usage.

Do not add server-side telemetry to those tools.

If usage cannot be measured reliably without violating privacy, mark it unsupported.

## 43. Usage Policy

Create a reusable policy contract capable of representing:

- Metered capability
- Measurement event
- Time window
- Allowance
- Unlimited allowance
- Enforcement mode

Do not invent arbitrary daily/monthly numerical limits.

## 44. Enforcement Modes

Distinguish:

- Disabled
- Observe-only
- Enforced

For existing public tools, use disabled enforcement.

Do not introduce hidden quotas.

## 45. Atomic Enforcement

For future enforced quotas, design for concurrent requests.

Do not rely on a read-then-write counter without concurrency protection.

Use transactions, row locks, unique constraints, or another appropriate atomic mechanism.

Do not implement unnecessary counter tables until there is a real enforced use case.

## 46. Usage Windows

Define consistent UTC-based window semantics.

Do not mix local browser time with server usage windows.

Document boundary behavior.

## 47. Retention

Do not extend existing analytics retention merely to support future billing.

If usage accounting later requires longer retention, that must be separately designed and approved.

## 48. No Fabricated Usage

Do not show:

- 0 of 100 credits used
- 10 daily conversions remaining
- Unlimited Pro conversions

unless those values are supported by a real policy and authoritative measurement.

---

# PART H — USER DASHBOARD INTEGRATION

## 49. Existing Dashboard

Preserve:

GET /dashboard
GET /dashboard/favorites

Preserve:

- Favorites
- Account overview
- Account settings
- Verified email requirement
- User isolation
- Existing navigation

## 50. Plan Presentation

Add a small, accurate plan status section.

Examples:

Free Plan

Pro Access

Do not show a billing status that does not exist.

Do not show a payment renewal date.

## 51. Free User Experience

Display:

Current plan: Free

Description:

"Your account includes access to Benchly Labs' public tools."

Do not suggest that Free access expires.

## 52. Pro User Experience

Display:

Current plan: Pro

If the grant has an expiration:

Show the actual expiration date.

If the grant is indefinite:

Do not invent a renewal date.

## 53. Upgrade Action

Do not create a functional Upgrade button without checkout.

If future plans are referenced, clearly indicate that billing is not yet available.

Avoid dead-end buttons.

Do not create a fake pricing page.

## 54. Account Navigation

Do not introduce a separate billing section yet.

Preserve the existing dashboard structure.

Do not expand the sidebar unnecessarily.

---

# PART I — SAFE INERTIA DATA

## 55. Shared Entitlement Props

Expose a minimal server-resolved entitlement summary.

Suggested:

```ts
type EntitlementSummary = {
  plan: "free" | "pro";
  canShowAds: boolean;
};
```

Additional fields may be provided only when needed.

Do not expose:

- Raw grant records
- Administrative notes
- Audit metadata
- Internal entitlement sources
- Payment identifiers
- Private user records

## 56. Frontend Responsibility

React may use the summary to:

- Display the current plan
- Hide advertising placements
- Display appropriate labels

React must not use it as the sole enforcement mechanism for protected backend actions.

## 57. Inertia Security

Review:

- Shared props
- Partial reloads
- Cached responses
- Auth transitions
- Logout
- Session regeneration

Ensure entitlement state does not remain stale across account changes.

---

# PART J — SECURITY

## 58. Authorization

Test:

- Guest resolves to Free.
- New user resolves to Free.
- Active grant resolves to Pro.
- Expired grant resolves to Free.
- Revoked grant resolves to Free.
- Future grant does not activate early.
- Public user cannot create grants.
- Public user cannot revoke grants.
- One user cannot inspect another user's grants.
- Admin authorization remains intact.

## 59. Mass Assignment

Do not allow public requests to assign:

- plan
- plan_code
- is_pro
- entitlement
- expires_at
- grant_source
- is_admin

Protect grant models from unsafe mass assignment.

## 60. Fail-Safe Behavior

Unknown plans must not grant Pro access.

Malformed grants must not grant Pro access.

Unavailable billing infrastructure must not grant Pro access.

Do not silently grant premium access because a provider request fails.

## 61. Database Integrity

Use appropriate:

- Foreign keys
- Indexes
- Validity constraints
- Referential integrity

Avoid unnecessary schema complexity.

## 62. Time-Based Access

Test expiration boundaries.

Use the backend clock.

Do not depend on client-side expiration timers.

---

# PART K — AUTOMATED TESTING

## 63. Plan Catalog Tests

Test:

- Free plan exists.
- Pro plan exists.
- Plan codes are stable.
- Entitlement keys are valid.
- Unknown capabilities are denied.
- Allowance semantics are consistent.

## 64. Effective Plan Tests

Test:

- Anonymous Free fallback
- Registered Free fallback
- Active Pro grant
- Future Pro grant
- Expired Pro grant
- Revoked Pro grant
- Multiple grants
- Invalid grant
- Expiration boundary
- Deterministic precedence

## 65. Advertising Tests

Test:

- Anonymous ads eligible
- Free ads eligible
- Active Pro ads suppressed
- Expired Pro ads eligible
- Revoked Pro ads eligible
- No empty ad rail spacing for Pro
- No personalized cache leakage

## 66. Tool Access Tests

Test:

- All existing public tools remain available anonymously.
- All existing tools remain available to Free users.
- All existing tools remain available to Pro users.
- Future premium capability checks fail closed.
- Public processing routes do not require login.

## 67. Usage Policy Tests

Test:

- Disabled policies do not enforce quotas.
- Unknown capabilities are not unlimited.
- Usage windows are deterministic.
- Unsupported browser-only measurements are not fabricated.
- No sensitive tool content is persisted.

## 68. Grant Security Tests

Test:

- Non-admin cannot grant Pro.
- Non-admin cannot revoke Pro.
- User cannot grant themselves Pro.
- Grant expiration works.
- Revocation works.
- Cross-user access is denied.
- Invalid plan code rejected.

## 69. Dashboard Tests

Test:

- Free label displays correctly.
- Pro label displays correctly.
- Expiration displays when applicable.
- No fabricated billing details.
- Favorites remain functional.
- Account settings remain functional.
- Verified-email enforcement remains intact.

## 70. Regression Tests

Run:

- Authentication
- User dashboard
- Favorites
- Admin
- Analytics
- CMS
- PDF tools
- Image tools
- Text tools
- Developer tools
- Generators

Preserve all existing privacy guarantees.

---

# PART L — DEPLOYMENT AND OPERATIONS

## 71. Migrations

Add only migrations required by actual persisted grants.

Do not create:

- subscriptions
- invoices
- payment_methods
- transactions
- billing_events

in this ticket.

## 72. Scheduled Expiration

Effective plan resolution must enforce expiration immediately based on the current time.

Do not depend solely on a scheduled cleanup job to revoke access.

A cleanup job may be introduced only if necessary.

## 73. Configuration

Keep plan definitions version-controlled.

Do not put pricing or billing credentials into entitlement configuration.

## 74. Existing Plunk Blockers

Do not change the Plunk integration.

Preserve:

- Email verification
- Password reset
- Sensitive logging protection

Document outstanding production requirements.

---

# PART M — VERIFICATION

## 75. Required Checks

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

Use the existing project scripts where they differ.

Do not invent successful results.

## 76. Manual Verification

Check:

- Guest sees public tools.
- Free user sees public tools.
- Active Pro user sees public tools without ads.
- Expired Pro user falls back to Free.
- Revoked Pro user falls back to Free.
- User dashboard displays correct plan.
- Favorites remain functional.
- Admin authentication remains functional.
- No unauthorized plan mutation is possible.

If live browser automation is unavailable, report that separately.

---

# PART N — DOCUMENTATION

## 77. Ticket Record

Create:

tickets/USER-TICKETS/02-PLANS/PLANS-ENTITLEMENTS-001.md

## 78. Implementation Record

Create:

tickets/USER-TICKETS/02-PLANS/PLANS-ENTITLEMENTS-001-IMPLEMENTATION.md

Document:

- Plan architecture
- Plan catalog
- Entitlement keys
- Effective plan resolution
- Grant lifecycle
- Database schema
- Ad eligibility
- Tool access policy
- Usage allowance semantics
- Dashboard integration
- Authorization
- Privacy
- Tests
- Deployment
- Deferred billing functionality

---

# PART O — ACCEPTANCE CRITERIA

## 79. Plan Foundation

- [ ] Free and Pro plans defined.
- [ ] Plan catalog centralized.
- [ ] Entitlement keys centralized.
- [ ] EffectivePlanResolver implemented.
- [ ] EntitlementService implemented.
- [ ] Anonymous Free fallback works.
- [ ] Existing users default to Free.
- [ ] Unknown capabilities fail closed.

## 80. Grants

- [ ] Pro grants can be represented securely.
- [ ] Active grants resolve correctly.
- [ ] Future grants do not activate early.
- [ ] Expired grants fall back to Free.
- [ ] Revoked grants fall back to Free.
- [ ] Multiple grants resolve deterministically.
- [ ] Unauthorized grant changes rejected.
- [ ] Grant changes are auditable.

## 81. Advertising

- [ ] Anonymous visitors remain ad-eligible.
- [ ] Free users remain ad-eligible.
- [ ] Active Pro users are ad-free.
- [ ] Expired Pro users become ad-eligible.
- [ ] Shared AdSlot infrastructure reused.
- [ ] No empty Pro ad rails.
- [ ] No personalized cache leakage.

## 82. Tool Access

- [ ] All 30 existing tools remain public.
- [ ] Guests retain tool access.
- [ ] Free users retain tool access.
- [ ] Pro users retain tool access.
- [ ] Premium enforcement seam exists.
- [ ] No existing tools arbitrarily paywalled.

## 83. Usage Foundation

- [ ] Usage policy contract exists.
- [ ] No new quotas imposed.
- [ ] No fabricated counters.
- [ ] Browser-only tools remain browser-only.
- [ ] Sensitive content remains unpersisted.
- [ ] Future atomic enforcement requirements documented.

## 84. Dashboard

- [ ] Current plan displayed accurately.
- [ ] Free status displayed correctly.
- [ ] Pro status displayed correctly.
- [ ] Actual grant expiration displayed where relevant.
- [ ] No fake billing or renewal dates.
- [ ] Favorites remain functional.
- [ ] Account settings remain functional.

## 85. Quality

- [ ] Focused tests pass.
- [ ] Full Laravel tests pass.
- [ ] JavaScript tests pass.
- [ ] TypeScript passes.
- [ ] Pint passes.
- [ ] Production build passes.
- [ ] No unnecessary dependencies.
- [ ] No payment provider integrated.
- [ ] Documentation complete.
- [ ] Existing production blockers reported accurately.

---

# PART P — STRICT EXCLUSIONS

## 86. Do Not Implement

- Stripe
- Paddle
- Paystack
- Checkout
- Payment methods
- Invoices
- Subscription billing
- Recurring payment webhooks
- Pricing page
- Plan purchase flow
- Billing portal
- Refunds
- Taxes
- Coupons
- Usage-based charges
- Permanent uploaded file storage
- Processing history
- Download history
- Team subscriptions
- Organization accounts
- Public API keys
- Arbitrary quotas on existing tools
- Paywalls for existing tools
- Advertising network integration
- CMS redesign
- Admin redesign
- New processing tools

---

# PART Q — IMPLEMENTATION ORDER

## 87. Execute in This Order

1. Audit existing architecture.
2. Establish current baseline.
3. Define plan codes.
4. Define entitlement keys.
5. Implement plan catalog.
6. Implement effective plan resolver.
7. Implement entitlement service.
8. Implement grant model and migration.
9. Implement active/expired/revoked grant logic.
10. Implement safe administrative grant mechanism.
11. Add grant auditability.
12. Integrate advertising eligibility.
13. Preserve public tool access.
14. Introduce premium enforcement seam.
15. Introduce usage policy contract.
16. Integrate plan display into user dashboard.
17. Add safe Inertia entitlement props.
18. Add plan resolution tests.
19. Add grant lifecycle tests.
20. Add advertising tests.
21. Add authorization tests.
22. Add privacy tests.
23. Run user dashboard regressions.
24. Run authentication regressions.
25. Run admin/CMS regressions.
26. Run public tool regressions.
27. Run full Laravel suite.
28. Run JavaScript suite.
29. Run TypeScript.
30. Run Pint.
31. Run production build.
32. Verify migrations.
33. Verify routes.
34. Verify scheduler.
35. Document implementation.
36. STOP.

---

# PART R — FINAL REPORT

## 88. Required Output

Return:

PLANS-ENTITLEMENTS-001 — FINAL

Status: COMPLETE / BLOCKED

Starting baseline:
Final baseline:

Plan catalog:
Plan codes:
Entitlement keys:
EffectivePlanResolver:
EntitlementService:

Grant model:
Grant migration:
Grant sources:
Grant creation:
Grant revocation:
Grant expiration:
Multiple-grant precedence:
Auditability:

Anonymous plan:
Registered Free plan:
Active Pro plan:
Expired Pro fallback:

AdSlot integration:
Anonymous advertising:
Free advertising:
Pro ad suppression:
Cache isolation:

ToolRegistry compatibility:
Public tool access:
Premium enforcement seam:
Usage policy:
Usage tracking:
Privacy:

Dashboard plan display:
Inertia entitlement props:

Plan tests:
Grant tests:
Authorization tests:
Advertising tests:
Usage policy tests:

Laravel tests:
Assertions:
JavaScript tests:
TypeScript:
Pint:
Production build:

Migrations:
Routes:
Scheduler:

Live browser QA:
New dependencies:
Outstanding Plunk blockers:
Deployment requirements:
Deferred functionality:

Documentation:

---

# 89. Stop Condition

Mark COMPLETE only when:

1. Backend plan resolution works.
2. Pro grants are securely enforced.
3. Ad-free eligibility is integrated.
4. Existing public tools remain accessible.
5. No arbitrary quotas are imposed.
6. Dashboard plan status is accurate.
7. All required automated tests pass.
8. No privacy regressions are introduced.
9. Documentation is complete.

Return the final report and STOP.

Do not automatically begin ADMIN-USERS-001.

Next ticket:

ADMIN-USERS-001 — User Management Foundation

