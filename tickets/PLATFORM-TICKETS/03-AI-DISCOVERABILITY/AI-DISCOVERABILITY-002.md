# AI-DISCOVERABILITY-002 — Crawler discovery files

## Status

Specification.

## Goal

Publish accurate crawler instructions and a machine-readable map of the site.

## Requirements

- Serve `robots.txt` from Laravel so the rules match the deployed site.
- Explicitly allow AI search and answer-engine crawlers.
- Allow AI training crawlers by default, with a configuration switch to opt out.
- Disallow admin, storage, vendor and temporary download paths.
- Publish `llms.txt` with a summary, every enabled PDF tool, published guides, company pages, policies and optional links.
- Include blog, category, page and `lastmod` data in the sitemap.

## Acceptance criteria

- `public/robots.txt` no longer shadows the route.
- `robots.txt` contains the AI crawler groups and an absolute `Sitemap:` line.
- Disabling `SEO_ALLOW_AI_TRAINING` changes the training group to `Disallow: /` without affecting search crawlers.
- `llms.txt` lists every enabled tool and excludes drafts and admin paths.
- The sitemap is valid XML and includes `/blog`, categories, pages and lastmod values.
