# AUTH-001-MAIL — Implementation Record

Status: BLOCKED — integration and focused automated checks are implemented; production credential and live delivery requirements remain unverified.

## Architecture delivered

- Added `App\Mail\Transport\PlunkTransport`, registered through Laravel's `Mail::extend` mechanism as the `plunk` transport. It uses Laravel's HTTP client, bearer authentication, JSON, a 3-second connection timeout, and an 8-second request timeout.
- The transport sends one recipient at a time and maps Laravel's rendered HTML notification to Plunk's `body`; Plunk documents generating a text alternative. It sends `from` as a plain sender address string. It rejects unsupported multiple/copied recipients and attachments rather than silently dropping message data.
- The transport requires a non-empty key, HTTPS API URL, valid sender and recipient, subject, body, and an explicit `{ success: true }` response. Provider bodies and credentials are not included in thrown errors. There are no automatic retries because the send can have an ambiguous outcome and duplicates are unsafe for authentication messages.
- Existing Laravel `VerifyEmail`, `ResetPassword`, password broker, signed URLs, token generation, throttles, and email-change verification continue to own authentication. Notification copy now includes the requested account-creation notice and existing expiry text.
- The authentication delivery guard now treats missing Plunk key/from/HTTPS configuration like unavailable delivery, while preserving the log-mailer protection. Provider failures are caught by existing controller handling and logged only with safe event text and (where already applicable) user ID.

## Configuration and files

- Added `services.plunk.key`, `services.plunk.url`, and fixed timeout configuration in `config/services.php`.
- Added the `plunk` mailer in `config/mail.php` and non-secret `PLUNK_API_KEY` / `PLUNK_API_URL` placeholders in `.env.example`.
- `.env.example` uses `noreply@benchlylabs.com` as the intended sender example. This sender/domain has not been verified in Plunk and must not be treated as production-approved until checked in the provider dashboard.
- Local `.env` remains `MAIL_MAILER=log`, has no Plunk key configured, uses an HTTP local APP_URL, and remains ignored by Git. The compromised key pasted in the request was not installed or used.
- No dependencies or database migrations were added. No routes or authentication schema changed.

## Security and delivery decisions

- The Plunk API reference confirms `POST https://next-api.useplunk.com/v1/send`, secret-key bearer auth, required sender unless a template supplies one, and HTML `body`. Plunk's tracking documentation says transactional `/v1/send` messages do not receive tracking rewrites. No separate tracking setting was changed or claimed.
- A successful API response means Plunk accepted the send request; it does not prove mailbox-server delivery or inbox receipt. This implementation does not claim live delivery.
- No real API call or real message was sent. DNS, sender verification, key revocation/replacement, production environment, and a test inbox are not accessible in this verification run.
- Production must set `MAIL_MAILER=plunk`, `PLUNK_API_KEY` to a newly generated replacement in the deployment secret store, `PLUNK_API_URL=https://next-api.useplunk.com`, a verified `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`, and canonical HTTPS `APP_URL`; refresh Laravel's configuration cache after changing deployment config. Verify the domain's actual SPF/DKIM/DMARC instructions in Plunk without overwriting existing DNS records.

## Automated verification

- Focused Plunk + AUTH suite: 27 tests passed, 137 assertions.
- Coverage includes request endpoint/method/content type/bearer auth/sender/recipient/subject/HTML signed URL, Laravel password reset flow and generic recovery response, verification resend, email-change verification, missing key, log mailer, 401/429/500/malformed API responses, and network failure. HTTP is faked; no real request is made.
- Full Laravel suite: 507 tests, 504 passed, 1 failed, 2 errors, 3,393 assertions. The one failure was `JpgToPdfTest::it_creates_a_valid_ordered_PDF_and_downloads_it_with_private_headers` (test fixture reported invalid PDF). The two errors were `CompressImageTest` cases: one missing temporary upload fixture and one expired processing session. These are in existing image/PDF workflows, outside the mail/auth change; the full suite is not green.
- JavaScript logic suite: 154/154 passed.
- TypeScript: `pnpm exec tsc --noEmit` passed.
- Pint: passed on all modified PHP files. Pint `--dirty` is unavailable because the workspace has no Git metadata; the explicit changed-file run passed.
- Production Vite build: passed; 2,810 modules transformed. Vite emitted the existing >500 kB JavaScript chunk warning (main chunk 963.15 kB).
- Live browser QA: unavailable in this environment.

## Outstanding blockers

1. The previously exposed key must be revoked. This workspace has no Plunk dashboard access, so revocation is unconfirmed. Do not reuse the pasted key.
2. A newly generated key must be installed privately in local and production environment configuration. No key has been configured here.
3. Verify `benchlylabs.com` and the intended sender in Plunk; confirm applicable DNS records from the provider.
4. Configure production `APP_URL` and mail environment, then test real verification, resend, password reset, and email-change emails through inbox completion. Do not report delivery complete from an API 200 response alone.

## Live verification results

- Verification email delivered and completed: not run.
- Password reset email delivered and completed: not run.
- Email-change verification delivered and completed: not run.
- Closure status: BLOCKED pending all requirements above.
