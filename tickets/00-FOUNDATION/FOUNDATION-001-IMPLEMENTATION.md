# FOUNDATION-001 — Implementation Record

Status: Complete  
Completed: 2026-10-04

## Delivered

- Laravel 13 application running through Laravel Herd
- React 19 with Inertia 3 and TypeScript
- Tailwind CSS 4 and shadcn/ui foundation
- PostgreSQL environment configuration
- Pest test suite and PNPM frontend workflow
- Server-side tool registry as the canonical tool catalog
- Homepage, PDF category page, and reusable tool page shell
- Search, featured tools, related tools, and upcoming categories
- Advertising placement abstraction and central configuration
- Server-controlled SEO metadata, canonical URLs, sitemap, and robots rules
- Private tool-storage disk and centralized platform limits
- Named `tools` and `tool-download` rate limiters
- Vendor-neutral frontend analytics event boundary

No PDF processing, authentication, queues, Redis, billing, or speculative application tables were introduced.

## Public Routes

```text
GET /
GET /pdf
GET /pdf/{slug}
GET /sitemap.xml
GET /robots.txt
```

Enabled PDF tools:

- Merge PDF
- Split PDF
- Compress PDF
- PDF to JPG
- JPG to PDF
- Rotate PDF
- Extract PDF Pages
- Delete PDF Pages
- Protect PDF
- Unlock PDF

Unknown and disabled tools return `404`.

## Architecture

Tool metadata is owned by:

```text
app/Support/Tools/ToolRegistry.php
```

React receives registry data through Inertia and does not maintain an independent tool catalog.

SEO metadata is represented server-side by `SeoData`. Sitemap entries are generated from public routes and enabled registry tools.

Advertising configuration lives in `config/advertising.php`. Supported placements are:

```text
homepage-inline
category-inline
tool-top
tool-result
content-inline
```

## Storage

The private tools disk uses:

```text
storage/app/private/tools
```

It is not web-served and is not part of Laravel's public storage symlink.

Platform defaults are configured in `config/tools.php`:

```text
Maximum upload size per file: 50 MB
Maximum files per operation: 20
Temporary file TTL: 60 minutes
```

## Important Files

```text
app/Http/Controllers/PublicPageController.php
app/Support/Seo/SeoData.php
app/Support/Tools/Tool.php
app/Support/Tools/ToolCategory.php
app/Support/Tools/ToolRegistry.php
config/advertising.php
config/tools.php
resources/js/components/ads/ad-slot.tsx
resources/js/components/tools/tool-card.tsx
resources/js/components/tools/tool-grid.tsx
resources/js/components/tools/tool-search.tsx
resources/js/layouts/app-layout.tsx
resources/js/pages/home.tsx
resources/js/pages/tools/category.tsx
resources/js/pages/tools/show.tsx
```

## Environment

Required PostgreSQL values:

```text
DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=benchlylabs
DB_USERNAME=postgres
DB_PASSWORD=<local secret>
```

Optional advertising values:

```text
ADS_ENABLED=false
ADS_PROVIDER=
ADS_PUBLISHER_ID=
```

No secret values are recorded in this document.

## Verification

Final result at ticket completion:

```text
Pest: 12 tests passed, 82 assertions
TypeScript: passed
Production build: passed
Required Herd URLs: HTTP 200
```

## Deviations

- Browser automation was unavailable in the execution environment. Required URLs were verified through read-only HTTP requests against the linked Herd site.
