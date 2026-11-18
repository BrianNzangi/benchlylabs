# ADMIN-ANALYTICS-001 — Platform Analytics & Operational Dashboard

## Status

CURRENT TICKET

Phase: Platform Administration  
Prerequisite: ADMIN-FOUNDATION-001 — COMPLETE  
Next: CMS-001

## Objective

Build a production-ready, administrator-only analytics and operational reporting module using real recorded evidence. Laravel operation lifecycle data and `ToolRegistry` are authoritative. Missing instrumentation must be shown as unavailable, never fabricated or represented as zero.

## Required scope

- Audit existing analytics, operation lifecycle, downloads, and cleanup scheduling.
- Classify metric availability before changing storage and document a metric dictionary.
- Store no uploaded content, filenames, user-entered values, credentials, capability tokens, URLs, paths, raw errors, email addresses, raw IP addresses, fingerprints, or unrestricted payloads.
- Use a strict, minimal schema and bounded UTC reporting ranges: Today, 7, 30, 90 days, and a validated custom range.
- Provide `GET /admin/analytics` behind the existing `auth`, `admin`, and admin cache/noindex boundary.
- Report only defensible KPIs, trends, categories, tool performance, outcomes, downloads, latency, stale work, and cleanup availability.
- Preserve all existing processing, capability, file validation, expiration, storage, rate-limit, and cleanup security.
- Add meaningful metric, boundary, aggregation, privacy, authorization, download, cleanup, dashboard, and regression tests.
- Run the Laravel, JavaScript, TypeScript, Pint, build, route, sitemap, responsive, and accessibility verification gates.
- Add the required implementation record and stop without beginning CMS-001.

## Strict exclusions

No public accounts or dashboards, CMS, billing, pricing, external analytics, session replay, heatmaps, fingerprinting, generic event collector, data warehouse, analytics-only Redis/queues, realtime streaming, polling, invented visitor/revenue/health metrics, processor rewrites, temporary-file retention changes, weakened capability checks, public UI architecture changes, or new dependencies.

## Acceptance summary

The implementation is accepted only when its data model is minimal and justified; metrics use real evidence; client data cannot claim server outcomes; unavailable measurements are explicit; reporting is admin-only and bounded; sensitive values cannot be persisted; downloads and success rates use documented semantics; tables/charts are accessible and responsive; applicable tests and build gates pass; and the implementation record truthfully reports limitations and QA status.

The complete user-provided ticket remains the authoritative specification for all detailed requirements, definitions, test matrices, implementation order, and final-report fields.
