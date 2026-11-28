# AI-DISCOVERABILITY-004 — AI citation measurement

## Status

Specification.

## Goal

Measure referred visits from AI assistants and make the manual citation check a repeatable admin activity.

## Requirements

- Record aggregate visits whose referrer or `utm_source` identifies an AI assistant.
- Do not store IP addresses, user agents or other personal data.
- Skip admin, prefetch, download and non-successful requests.
- Provide an admin page showing referrals by assistant and the most-referred paths.
- Provide an admin form to log a prompt check: assistant, date, prompt, whether Benchly was cited, cited domains and notes.
- Allow an admin to remove a check.

## Acceptance criteria

- A request with `Referer: https://chatgpt.com/...` creates one aggregate row and increments on repeat visits.
- Google traffic, prefetches and admin requests are ignored.
- Guests are redirected from the admin page and non-admins receive `403`.
- Invalid engine, empty prompt and missing date fail validation.
- The admin page renders the summary, referral tables and checks log.
