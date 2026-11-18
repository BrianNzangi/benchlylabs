# AUTH-001-MAIL — Complete Plunk Integration & Production Verification

Status: IN PROGRESS — production verification blocked pending credential rotation and provider/domain access.

## Objective

Enable transactional Plunk delivery for Laravel's existing account verification, verification resend, password recovery/reset, and email-change verification flows without changing authentication, signed verification URLs, or password broker behavior.

## Security requirements

- Treat the previously pasted Plunk key as compromised; revoke it and use a replacement stored only in private environment/deployment configuration.
- Never commit secrets or authentication URLs, or include them in logs, error messages, frontend props, tests, or documentation.
- Preserve the existing log-mailer guard and fail safely if Plunk configuration is absent or invalid.

## Integration requirements

- Use Plunk's transactional `POST /v1/send` API through Laravel's HTTP client, with bounded timeouts and no unsafe automatic retries.
- Keep Laravel's existing verification notification and password broker as the source of authentication links and tokens.
- Send the configured sender as a verified email-address string; preserve HTML email rendering and provider-generated plain-text alternative.
- Add no new dependency or migration.

## Verification and release requirements

- Cover API payloads, auth notification flows, configuration failures, provider/network errors, and sensitive logging with HTTP-faked Pest tests.
- Run focused and full Laravel tests, JavaScript tests, TypeScript, Pint, and production build.
- Before closure, verify the sender domain/address and production HTTPS origin, then complete real inbox verification, password reset, and email-change tests.
- Mark complete only after the compromised key is revoked, a replacement is configured, and live end-to-end delivery succeeds. Do not start USER-DASHBOARD-001 automatically.
