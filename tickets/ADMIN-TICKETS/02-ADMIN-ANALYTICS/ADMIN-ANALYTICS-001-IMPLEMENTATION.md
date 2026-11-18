# ADMIN-ANALYTICS-001 — Implementation Record

## Status

```text
COMPLETE
```

Completed: 2026-10-08

## Starting baseline

- Laravel: PASS — 470 tests, 3,190 assertions.
- Admin foundation: 34 tests, 139 assertions (recorded prerequisite baseline).
- JavaScript: 154/154 (recorded prerequisite baseline).
- TypeScript, Pint, and production build: passed in the prerequisite baseline.
- Starting production bundle: 2,609 modules; main CSS 64.55 kB (13.55 kB gzip); secondary CSS 4.77 kB (1.10 kB gzip); JS 843.68 kB (227.19 kB gzip).
- `.ai/rules` is absent. This checkout is not a Git worktree.

## Architecture audit

The existing `resources/js/lib/analytics.ts` exports an allowlisted event vocabulary but its provider is intentionally a no-op. It stores and transmits nothing. Browser-only tool pages therefore had privacy-safe call sites but no measurable events or consumers. No page-view, visitor, waitlist-conversion, advertising, rate-limit, or external analytics store existed.

Server PDF and image operations used `ToolOperationManager` and private filesystem `operation.json` files. Existing metadata included operation UUID, status, creation/expiration/completion timestamps, capability-token hashes, output metadata, and some tool-specific inspection values. It did not reliably include a canonical tool key, processing start time, normalized failure category, durable download delivery evidence, or cleanup execution status. Temporary operation directories are deleted on failure or expiry, so they cannot support durable reporting.

Authorized downloads already passed through `ToolDownload`, which validates the capability hash, expiry, output allowlist, private file existence, MIME response, and private/no-store headers. Cleanup already ran `tools:cleanup` every 15 minutes without overlap, but successful cleanup execution was not recorded.

## Data model decision

One `analytics_events` table stores one allowlisted fact row per server processing attempt. No generic payload, visitor, session, aggregate, cleanup-run, or external analytics table was added. Existing filesystem operations continue to own temporary files and capability security; the table owns only durable reporting facts that would otherwise disappear.

Columns:

- `event_type`: fixed to `server_operation` by application instrumentation.
- `tool_key`: canonical `ToolRegistry` identifier.
- `category_key`: canonical `ToolCategory` value.
- `outcome`: `processing`, `succeeded`, or `failed`.
- `started_at`, `completed_at`, `duration_ms`.
- `downloaded_at`: first authorized response-delivery evidence only.
- normal numeric primary key and timestamps.

Indexes support bounded queries by event type, tool, category, or outcome plus `started_at`. There is no operation UUID, arbitrary JSON, filename, IP address, capability, error message, URL, private path, content, or user identifier column.

## Instrumentation and trust boundaries

Canonical tool keys are attached at the existing inspection/operation creation points. An analytics row is created only when real server processing begins (or immediately for merge, which starts processing without a separate inspection phase). Completion and failure update that same row. Duration is measured from persisted server start to terminal timestamp. Repeated terminal calls do not create or update a second outcome.

`ToolDownload` sets `downloaded_at` only after authorization, expiry, output selection, and file-existence checks pass. A conditional `whereNull` update deduplicates retries. The metric means first successful server authorization/response construction, not confirmed browser receipt.

No public ingestion endpoint was introduced. Existing browser analytics remains a no-op, so client events cannot claim server success, failure, duration, download, or cleanup health. Browser-only executions, page/tool views, unique visitors, and anonymous conversion are explicitly unavailable.

## Metric dictionary

### Successful operations

- Definition/source: server operation rows whose terminal outcome is `succeeded`.
- Trust/unit: server-verified count.
- Formula: count in the selected half-open UTC interval `[start 00:00, day-after-end 00:00)`.
- Deduplication: one lifecycle row per processing attempt.
- Availability: from deployment/migration on 2026-10-08; no guessed backfill.

### Failed operations

- Definition/source: processing attempts whose lifecycle called `fail` after analytics started.
- Trust/unit: server-verified count. Rejected inspection/validation requests are excluded.
- Limitations: normalized failure-category reporting is unavailable because existing processors do not expose a safe common classification.

### Success rate

- Formula: succeeded / (succeeded + failed) × 100. Pending/processing rows are excluded.
- Empty denominator: unavailable, not zero.

### Measured downloads

- Definition/source: count of operation rows with `downloaded_at` set by the authorized download path.
- Trust/unit: server-verified first response delivery per operation.
- Deduplication: first successful authorized delivery only; retries do not increment.
- Limitations: does not prove the client finished receiving or saving the stream.

### Processing duration

- Definition/source: `completed_at - started_at`, measured by the server lifecycle and stored in milliseconds.
- Dashboard: arithmetic mean across succeeded and failed rows with a measured duration.
- Limitations: P95 is deferred until data volume and query-plan evidence justify it.

### Operation trend/category/tool performance/outcomes

- Source: the same bounded operation rows, grouped in PostgreSQL.
- Categories/names: resolved through `ToolRegistry`; unknown public identifiers cannot be submitted because no ingestion endpoint exists.
- Ordering: starts descending, then tool name ascending.
- Outcomes: succeeded, failed, and currently processing. Expired temporary storage is not relabeled as a processing failure.

### Stale processing

- Definition: processing rows started more than 15 minutes before report generation, within the selected range.
- Trust: server lifecycle evidence; this is an indicator, not an automated failure classification.

### Unavailable metrics

Page views, tool views, unique visitors, client-reported browser executions/downloads, anonymous conversion, rate-limit telemetry, normalized failure categories, and cleanup execution health are displayed as measurement-not-configured/unavailable. Page views are never relabeled as visitors.

## Reporting and UI

- Route: `GET /admin/analytics`, named `admin.analytics`.
- Boundary: existing `auth`, `admin`, `admin.cache` middleware; private no-store and noindex headers are inherited.
- Controller: validates/normalizes dates and returns safe explicit report arrays, never models or raw events.
- Service: `AnalyticsReportService` performs bounded database aggregation and canonical registry mapping.
- Date presets: today, 7, 30 (default), 90 days, and custom; maximum 366 inclusive days.
- Timezone: UTC storage and reporting; inclusive dates become exclusive UTC timestamp boundaries.
- Dashboard: compact KPIs, textual/bar trend, category summary, responsive tool table, outcomes/latency/stale work, and explicit unavailable measurements.
- Accessibility: labelled controls, semantic headings/table, exact chart values alongside color, non-color text states, visible focus, 44px controls, and horizontal containment for the data table.

## Retention and cleanup

- Raw operation facts: 400 days by default (`ANALYTICS_RETENTION_DAYS`).
- Aggregates: calculated on demand; no aggregate retention/table.
- Command: `analytics:cleanup`, idempotently deletes rows strictly older than the cutoff.
- Schedule: daily at 02:30 with overlap protection.
- Existing temporary-file retention and `tools:cleanup` schedule are unchanged.

## Privacy and authorization safeguards

The schema cannot store uploaded data, filenames/hashes, document/OCR/image/EXIF/GPS contents, passwords, QR/Wi-Fi payloads, JSON/Base64/text/diff values, UUID inputs, capability tokens, download URLs, private paths, raw errors, waitlist email, raw IP address, or unrestricted properties. No fingerprinting, persistent visitor identity, or external provider was added.

All reports remain inside the established administrator boundary. Analytics is absent from global/public Inertia props, public pages, and sitemap. Query filters use Form Request validation and bound query-builder values.

## Query strategy and limitations

Aggregates execute over a required maximum-366-day timestamp range. Composite indexes lead with each supported filter/group dimension and end with `started_at`. Tool/category aggregates are grouped in SQL and mapped in memory once; there are no per-tool queries or raw event responses. No production benchmark is claimed. A production-like `EXPLAIN` remains an operational follow-up when representative volume exists.

## Verification

- Starting Laravel suite: PASS — 470 tests, 3,190 assertions.
- Focused analytics/admin/lifecycle/download suite: PASS — 46 tests, 223 assertions.
- TypeScript: PASS.
- Remaining final gates and final bundle values are recorded below after completion.
- Responsive QA: static review at 375, 390, 768, 1024, 1280, 1440, and 1920px; browser screenshots unavailable at implementation time.
- Accessibility QA: static semantic/focus/contrast/overflow review; no automated or live assistive-technology audit claimed.

## Deployment requirements

Run `php artisan migrate --force`. Ensure Laravel's scheduler runs so `analytics:cleanup` executes. Optionally configure `ANALYTICS_RETENTION_DAYS`; the default is 400. No queue, Redis, external service, worker, or new dependency is required.

## Known limitations and deferred work

- No historical backfill; measurement begins with deployment on 2026-10-08.
- Browser-only and visitor metrics remain unavailable until a separately reviewed privacy-safe ingestion design exists.
- Download delivery is server response evidence, not confirmed client receipt.
- Cleanup execution health and safe normalized failure categories remain unavailable.
- No comparison period, P95, pagination, or aggregate cache was added because current evidence and volume do not justify them.
- CMS-001 was not started.

## Final verification record

- Final Laravel suite: PASS — 475 tests, 3,246 assertions.
- Focused analytics/admin/lifecycle/download suite: PASS — 46 tests, 224 assertions.
- Browser logic: PASS — 154/154.
- TypeScript: PASS (`pnpm exec tsc --noEmit`).
- Pint: PASS on exact modified PHP paths; `--dirty` is unavailable because this checkout is not a Git worktree.
- Production build: PASS — 2,610 modules.
- Routes: PASS — six admin routes; analytics is protected inside the shared middleware group.
- Sitemap: PASS through the admin layout regression and full suite; `/admin` remains excluded.
- Scheduler: PASS — existing 15-minute tool cleanup and daily 02:30 analytics cleanup registered.
- Live browser QA: unavailable because computer-use returned no apps or browsers; static responsive/accessibility QA is reported instead.

Final bundles:

- Main CSS: 65.76 kB (13.77 kB gzip).
- Secondary CSS: 4.77 kB (1.10 kB gzip).
- JavaScript: 853.81 kB (229.29 kB gzip).
- Existing non-blocking large-chunk advisory remains.

Bundle delta:

- Modules: +1.
- Main CSS: +1.21 kB (+0.22 kB gzip).
- JavaScript: +10.13 kB (+2.10 kB gzip).
- New dependencies: none.
