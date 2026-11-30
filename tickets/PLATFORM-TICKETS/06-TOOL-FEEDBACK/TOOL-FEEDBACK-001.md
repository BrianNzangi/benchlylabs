# TOOL-FEEDBACK-001 — Tool Feedback Capture and Admin Review

## Status

```text
COMPLETE
```

---

# 1. Objective

Persist the rating and optional comment submitted from a completed tool, and give administrators a review screen with filtering and moderation. Feedback is tied to the canonical tool registry id so the data stays consistent with the tool catalogue.

---

# 2. Requirements

## 2.1 Public submission

- `POST /tool-feedback` accepts `tool`, `rating` (1–5) and an optional `comment`.
- The tool must be a valid `ToolRegistry` id.
- Honeypot submissions are accepted silently and not stored.
- Rate limited per IP.
- Empty or whitespace-only comments are stored as `null`.
- Returns the visitor to the tool page with a success flash.

## 2.2 Storage

- `tool_feedback` table: `id`, `tool` (indexed), `rating`, `comment` (nullable), timestamps.
- `ToolFeedback` model and factory.

## 2.3 Admin review

- `GET /admin/feedback` lists feedback newest first with tool, rating, comment and date.
- Filters by tool, rating and comment search.
- Summary: total responses, average rating, share of 4–5 star responses.
- `DELETE /admin/feedback/{feedback}` removes a response.
- Navigation entry under the admin workspace.

---

# 3. Scope

- Public route, form request, controller, rate limiter
- Migration, model, factory
- Admin route, controller, Inertia page, navigation
- Tests

---

# 4. Acceptance criteria

- A valid submission creates exactly one row with the correct tool, rating and trimmed comment.
- Invalid tools and ratings fail validation and create nothing.
- Honeypot submissions create nothing.
- Only administrators can open the review screen or delete feedback.
- Filters and summary values are correct.
- Tests, Pint and the production build pass.
