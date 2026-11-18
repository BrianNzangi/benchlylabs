# CONTACT-001 — Public Contact Page, Form, and Admin Inbox

## Project

Benchly Labs — benchlylabs.com

Ticket: CONTACT-001
Priority: MEDIUM
Status: READY FOR IMPLEMENTATION

---

# 1. Objective

Give visitors a monitored way to reach Benchly Labs, and give administrators a panel to read and manage those messages.

Primary destination address: `privacy@benchlylabs.com`.

---

# 2. Public page

- Route: `GET /contact`
- Render through the public `AppLayout` with the normal header/footer.
- Add “Contact” to the footer directory.
- Content: short introduction, response-time expectation, privacy/legal contact, and the form.
- Indexable, with a clear page title and meta description.

---

# 3. Form

Fields:

- Name (required, max 120)
- Email (required, valid, max 254)
- Subject (required, select or short text, max 160)
- Message (required, max 5,000)
- Privacy consent checkbox (required; links to `/pages/privacy-policy`)
- Honeypot field (hidden from humans)
- Hidden timestamp for time-based spam checks

Behavior:

- Server-side validation with clear field errors.
- Success and error states announced with `aria-live`.
- Disable submit while processing.
- Rate limit per IP and per email (e.g. 3 submissions per 15 minutes).
- Reject submissions completed faster than a few seconds (time trap).
- Return a neutral success message; do not reveal whether an address exists.

---

# 4. Database

New table `contact_messages`:

| Column | Type | Notes |
| --- | --- | --- |
| `id` | bigint PK | |
| `name` | string(120) | |
| `email` | string(254) | submitter address |
| `subject` | string(160) | |
| `message` | text | max 5,000 |
| `status` | string(20) | `new`, `read`, `replied`, `archived` |
| `read_at` | timestampTz, nullable | |
| `replied_at` | timestampTz, nullable | |
| `created_at`, `updated_at` | | |

Indexes: `(status, created_at)`, `(email)`, `(created_at)`.

Do **not** store IP addresses, user agents, or other tracking identifiers in the message record. Rate limiting uses cache only.

---

# 5. Admin inbox

Routes under the existing admin middleware:

- `GET /admin/messages` — list, newest first, paginated.
- `GET /admin/messages/{message}` — detail.
- `POST /admin/messages/{message}/read`
- `POST /admin/messages/{message}/unread`
- `POST /admin/messages/{message}/replied`
- `POST /admin/messages/{message}/archive`
- `DELETE /admin/messages/{message}`

UI:

- “Messages” entry in the admin navigation with an unread count badge.
- List columns: submitter, email, subject, status, received.
- Filters: status (`new`, `read`, `replied`, `archived`, `all`), search by name/email/subject.
- Detail view: full message, submitter email, received time, status actions.
- **Reply** button opens `mailto:` with the submitter address and a prefilled subject. No admin-side email sending in v1.
- Mark read/unread, mark replied, archive, delete with confirmation.
- Empty states for no messages and no filter matches.
- Admin-only authorization; no public message routes.

Optional but recommended: an “Unread messages” KPI on the admin overview.

---

# 6. Delivery and notifications

- Store the message first.
- Send a notification to `privacy@benchlylabs.com` (configurable) with `Reply-To` set to the submitter’s email.
- If mail delivery fails, the message is still stored; the user sees a fallback contact address.
- Do not log message bodies.
- Log only safe metadata on failure (no content, no email body).
- No auto-reply in v1.

> Blocker: AUTH-001-MAIL notes unresolved Plunk configuration/deliverability issues. Verify a real send in the target environment before launch.

---

# 7. Privacy and retention

- Update the Privacy Policy to state that contact messages are stored to handle requests.
- Default retention: **12 months**, then a scheduled cleanup deletes them. Configurable.
- No message bodies in logs.
- Messages are not used for advertising or analytics.
- Admin access only.
- Delete action removes the record immediately; no soft-delete requirement in v1.

---

# 8. Security

- CSRF protection through existing web middleware.
- Honeypot + time trap + rate limiting.
- Strip/normalise line breaks in headers to prevent header injection.
- Never expose the destination address in client-side code.
- Privacy Policy link on the form.
- No uploads, no attachments, no HTML email rendering.
- Admin routes protected by the existing admin middleware.
- Search inputs are parameterised; no raw SQL.

---

# 9. Acceptance criteria

- `/contact` renders in the public layout and is linked from the footer.
- Valid submissions create a `contact_messages` row and notify `privacy@benchlylabs.com`.
- Invalid submissions show inline errors and preserve input (except honeypot).
- Honeypot/time-trap/rate-limit submissions are rejected and not stored.
- Messages appear in `/admin/messages` with an unread state.
- Admin can mark read/unread, mark replied, archive, delete, search, and filter.
- “Reply” opens the admin’s mail client with the submitter address and subject.
- Guests and non-admins cannot access any message route.
- No IP/user-agent is stored in the message table.
- Mail failure still stores the message and shows a usable fallback.
- Retention cleanup is covered by a test.
- Pest tests cover validation, rate limiting, spam traps, storage, admin actions, authorization, and retention.
- TypeScript and production build pass.

---

# 10. Out of scope

- Sending replies directly from the admin panel.
- Attachments or file uploads.
- Live chat.
- CRM integration.
- Auto-replies.
- Message threading.
