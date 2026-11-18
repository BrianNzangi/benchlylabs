# CONTACT-001 Implementation Record

## Outcome

Visitors now have a public `/contact` page with a validated, spam-protected form. Submissions are stored in `contact_messages`, announced to the configured notification address with the submitter as `Reply-To`, and managed through a new admin inbox with unread tracking. Messages expire after 12 months by default.

## Public page and form

- `GET /contact` renders `contact.tsx` through the public `AppLayout`, with `SeoHead` (title, description, canonical, robots) and one `h1`.
- Content: introduction, response-time expectation, privacy/legal links, no-attachments note, and the form.
- Fields: name (120), email (254), subject from a fixed list (`contact.subjects`), message (5,000), required privacy-consent checkbox linking to `/pages/privacy-policy`, a hidden honeypot (`website`), and a hidden `started_at` timestamp.
- The destination address is not sent to the browser as a prop; the page only links to the privacy policy and terms.
- The page heading block is centred; the form and information cards remain two-column on desktop.
- The submit button stays disabled until name, email, subject, message, and the privacy consent are all completed, and while the request is processing (“Sending…”). Field errors are inline.
- Success is announced in a centred, dismissible confirmation dialog (`role="dialog"`, `aria-modal`) with a success icon, title, server message, and a visible “Closing in Ns” countdown with a thin progress bar. It closes via the X, the Close button, the backdrop, or Escape, and auto-dismisses after five seconds. Styling follows the existing token-based system (white surface, single emerald accent, system typography — no gradients or decorative effects). After a successful submission the form resets to empty (except the hidden honeypot) and the hidden timestamp is refreshed so another message can be sent immediately.
- The footer directory and the public sitemap now include `/contact`.

## Spam and abuse controls

- **Honeypot:** a filled `website` field returns the neutral success message without storing or emailing anything.
- **Time trap:** submissions completed faster than `CONTACT_MIN_SECONDS` (default 3) are rejected with a general form error and not stored.
- **Rate limits:** `CONTACT_RATE_LIMIT` submissions per `CONTACT_RATE_WINDOW_MINUTES` (default 3 per 15 minutes), enforced independently by IP and by a SHA-256 hash of the normalised email. Counters live in cache only; no IP or email hash is stored in the database.
- **Validation:** Laravel FormRequest with trimmed/collapsed name, lowercased email, allowlisted subject, 5,000-character message, and accepted consent.
- CSRF protection comes from the existing web middleware. Headers are built from validated data; the notification subject is static plus an allowlisted subject.

## Database

`contact_messages`: id, name(120), email(254), subject(160), message(text), status(20, default `new`), `read_at`, `replied_at` (timestampTz), timestamps; indexes on `(status, created_at)`, `email`, and `created_at`. No IP address, user agent, session, or other tracking identifiers are stored.

## Notifications

- `App\Mail\ContactMessageReceived` sends a private HTML notification to `contact.notification_address` (default `privacy@benchlylabs.com`) with `Reply-To` set to the submitter.
- The Plunk transport now forwards `Reply-To` as the API’s `reply` field (verified against the Plunk send endpoint), so replying to the notification reaches the submitter when Plunk is the mailer.
- Messages are stored before sending. On any mail exception the message remains stored, a safe log entry (`contact_message_id` + exception class, no body or address) is written, and the visitor sees a fallback address.
- No auto-replies, no attachments, no HTML rendering of user input, no message bodies in logs.

## Admin inbox

Routes under the existing `auth`, `admin`, `admin.cache` group:

```text
GET    /admin/messages
GET    /admin/messages/{message}
POST   /admin/messages/{message}/read
POST   /admin/messages/{message}/unread
POST   /admin/messages/{message}/replied
POST   /admin/messages/{message}/archive
DELETE /admin/messages/{message}
```

- **List:** newest first, paginated 20, columns for submitter/email, subject, status, and received time; status filter and parameterised name/email/subject search; empty states for no messages and no filter matches.
- **Detail:** full message with preserved line breaks, submitter address, received/read/replied timestamps, status badge, and actions.
- **Reply:** opens the administrator’s mail client via `mailto:` with the submitter address and `Re: {subject}`.
- **Status actions:** mark read/unread, mark replied, archive, and delete with confirmation. Deleting removes the row immediately.
- **Navigation:** “Messages” in the admin sidebar with an unread badge; `unreadMessages` is a lazy shared Inertia prop evaluated only for administrators.
- No public message routes; nothing under `/admin/messages` is reachable without the admin middleware.

## Retention and privacy

- `contact:cleanup` deletes messages older than `CONTACT_RETENTION_DAYS` (default 365), scheduled daily at 03:10.
- Privacy policy now states that contact messages are stored to answer requests, names the fields, states that no IP/browser/device data is stored with them, and lists the 12-month retention with immediate deletion from the inbox.

## Important files

- `resources/js/pages/contact.tsx`
- `resources/js/pages/admin/messages/{index,show}.tsx`
- `app/Http/Controllers/ContactController.php`
- `app/Http/Controllers/Admin/ContactMessageController.php`
- `app/Http/Requests/StoreContactMessageRequest.php`
- `app/Models/ContactMessage.php`, `database/factories/ContactMessageFactory.php`
- `app/Mail/ContactMessageReceived.php`, `resources/views/mail/contact-message.blade.php`
- `app/Mail/Transport/PlunkTransport.php` — forwards `reply`
- `app/Console/Commands/CleanupContactMessages.php`
- `app/Http/Middleware/HandleInertiaRequests.php` — `unreadMessages`
- `resources/js/components/admin/admin-navigation.tsx`, `resources/js/components/layout/footer.tsx`
- `config/contact.php`, `routes/web.php`, `routes/console.php`
- `database/seeders/LegalPageSeeder.php`

## Verification

- Full Laravel suite: 418 passed, 2,954 assertions
- Contact suites: 19 passed, 190 assertions
- Pint: passed
- TypeScript (`tsc --noEmit`): passed
- Production build: passed
- Modules: 2,792
- CSS: 73.60 kB (15.24 kB gzip)
- JavaScript: 848.32 kB (231.18 kB gzip)
- Migration run locally: `contact_messages`; legal page seeder re-run locally
- New dependencies: none

## Deviations and limitations

- The subject is a required select from the configured list rather than free text, which keeps notification headers safe and the inbox consistent.
- The optional “Unread messages” overview KPI was not added; unread visibility is provided by the sidebar badge and the inbox header. The shared unread count is available if it is added later.
- No live email was sent during verification. Tests cover storage, notification targeting, Reply-To, and failure handling with fakes; the ticket’s Plunk deliverability blocker still requires a real send in the target environment before launch.
