# AI-DISCOVERABILITY-003 — Entity, metadata and structured data

## Status

Specification.

## Goal

Make Benchly Labs understandable as an entity and give every public page complete, server-rendered metadata.

## Requirements

- Publish an About page explaining who Benchly Labs is, what it does, who it is for and how the site works. Do not include location, funding, retention figures or contact details.
- Add canonical, description, Open Graph and article metadata to blog, category, article and page routes.
- Wrap blog, category, article and page routes in the shared public layout.
- Add JSON-LD for `Organization`, `WebSite`, `WebPage`/`AboutPage`, `CollectionPage`, `WebApplication`, `Article` and `BreadcrumbList`.
- Keep preview routes `noindex` and out of structured data.
- Add the About page to the footer, sitemap and `llms.txt`.

## Acceptance criteria

- `/about` returns published About content with canonical metadata and `AboutPage` structured data.
- Article pages expose article metadata, dates, author and `Article`/`BreadcrumbList` JSON-LD.
- Preview pages expose `seo.robots = noindex, nofollow, noarchive`.
- Raw SSR HTML contains the JSON-LD scripts.
