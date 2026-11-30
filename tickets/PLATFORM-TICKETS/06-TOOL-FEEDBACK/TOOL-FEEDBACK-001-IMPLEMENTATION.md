# TOOL-FEEDBACK-001 Implementation Record

## Outcome

Tool feedback is persisted in the database and reviewable in the admin workspace.

A completed tool shows a five-star rating with an optional comment. Submissions post to `POST /tool-feedback`, are validated against the canonical `ToolRegistry` ids, stored in `tool_feedback`, and the visitor is returned to the tool page. Administrators can review, filter and remove responses at `/admin/feedback`.

## Decisions

### Storage

- Table `tool_feedback`: `id`, `tool` (string 64, indexed), `rating` (unsigned tiny integer), `comment` (text nullable), timestamps.
- `App\Models\ToolFeedback` uses `$guarded = ['id']` and casts `rating` to integer.
- A factory is available for tests.
- The tool column stores the registry id (`compress-pdf`, `merge-pdf`, …), not the route slug, so the data matches `ToolRegistry`.

### Submission

- `StoreToolFeedbackRequest` validates:
  - `tool` required, max 64, restricted to `ToolRegistry` ids.
  - `rating` required integer between 1 and 5.
  - `comment` nullable string max 1000.
  - `website` nullable honeypot.
- `tool` and `comment` are trimmed before validation; whitespace-only comments are stored as `null`.
- `ToolFeedbackController@store` returns a silent redirect for honeypot submissions and stores nothing.
- Successful submissions redirect back with `feedbackSubmitted`.
- Route `POST /tool-feedback`, named `tool-feedback.store`, uses the `tool-feedback` limiter: 10 requests per minute per IP, registered in `AppServiceProvider`.

### Admin review

- `Admin\ToolFeedbackController@index` renders `admin/feedback/index` with paginated rows, tool options, filters (`tool`, `rating`, `q`) and a summary (`total`, `average`, rating distribution).
- Comment search escapes `%` and `_` before the `LIKE` query.
- `destroy` removes a response with a confirmation in the UI.
- Routes live in the existing `auth`, `admin`, `admin.cache` group.
- The admin navigation gains a "Feedback" item with a star icon.

### Client

- `ToolFeedbackCard` uses Inertia `useForm`, requires a rating before enabling submit, includes the honeypot, shows a thank-you state on success, and fires `tool_feedback_submitted` analytics (event added to the `AnalyticsEvent` union).
- A privacy note links to `/pages/privacy-policy`.

## Important files

- `database/migrations/2026_11_29_010044_create_tool_feedback_table.php`
- `app/Models/ToolFeedback.php`
- `database/factories/ToolFeedbackFactory.php`
- `app/Http/Requests/StoreToolFeedbackRequest.php`
- `app/Http/Controllers/ToolFeedbackController.php`
- `app/Http/Controllers/Admin/ToolFeedbackController.php`
- `routes/web.php`
- `app/Providers/AppServiceProvider.php` — `tool-feedback` rate limiter
- `resources/js/pages/admin/feedback/index.tsx`
- `resources/js/components/admin/admin-navigation.tsx`
- `resources/js/components/tools/tool-feedback-card.tsx`
- `resources/js/lib/analytics.ts` — new event
- `tests/Feature/ToolFeedbackTest.php`
- `tests/Feature/Admin/ToolFeedbackAdminTest.php`

## Verification

- Full Pest suite: 577 passed, 5,087 assertions
- Focused feedback/admin tests: passed as part of the 69-test focused run, 1,084 assertions
- Pint (`--dirty`): passed
- `pnpm run build` (client + SSR): passed
- `pnpm exec tsc --noEmit`: only the two pre-existing `Referral.path` errors in `resources/js/pages/admin/ai-visibility.tsx`

## Limitations and deviations

- No retention or purge job was added; feedback is kept until an administrator deletes it.
- No email notification is sent for feedback, unlike the contact form.
- There is no CSV export or reply workflow; the admin screen is review-and-remove only.
- The rate limit (10/min per IP) is hardcoded in `AppServiceProvider` rather than configurable.
- The rating is stored as 1–5 with no half-star or free-text-only option.
