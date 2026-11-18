# PDF-ONLY-SITE-001 — Ticket Specification

## Status

Approved for implementation on 2026-11-11.

## Request

Keep the application as a PDF-tools-only site.

- Remove the public Pricing page and every navigation link to it.
- Remove public end-user Sign in and Create Account entry points.
- Only administrators may sign in, for administration.
- The public site should expose PDF tools only.

## Confirmed scope decisions

- Delete non-PDF tool code entirely (image, text, developer, and generator tools).
- Remove the end-user waitlist (`/signup`, `/waitlist`, and the homepage waitlist section).
- Keep the blog and CMS pages.
- Permanently redirect removed public URLs: tool-category URLs go to `/pdf`; removed account and pricing URLs go to `/`.

## Acceptance criteria

- The public tool catalog, navigation, footer, homepage discovery, file router, and sitemap contain PDF tools only.
- No public Pricing, Sign in, Create Account, dashboard, account, favorites, registration, password-reset, email-verification, or waitlist surfaces remain.
- `/admin/login` and `/admin/*` remain available to administrators only.
- Administrators can be provisioned in a fresh environment.
- Removed GET URLs return HTTP 301 redirects to their PDF or homepage equivalents.
- The existing test suite, JavaScript tests, formatter, and production build pass.
