# EDITORIAL-LIBRARY-001 — Seeded categories and article library

## Status

Specification.

## Goal

Populate the CMS with a usable editorial library: five categories and five in-depth articles in each, published and discoverable from the blog.

## Requirements

- Seed five categories: PDF Basics, Organize & Merge, Compress & Convert, Edit & Secure, OCR & Scans.
- Remove the empty placeholder category `ad` / `ds`.
- Publish 25 articles, five per category, using the existing admin user as author.
- Store long-form bodies as Markdown files so they can be reviewed and edited outside the database.
- Make the seeder idempotent by slug.
- Add category links to `/blog` so category pages are discoverable.
- Include internal links to relevant tools and sibling articles.
- Give every article an SEO title, SEO description, excerpt, publish date and visible review date.

## Acceptance criteria

- Five categories and 25 published articles exist after seeding.
- Each category has exactly five articles.
- Re-running the seeders does not duplicate content.
- Every article has complete metadata and a substantial body.
- `/blog`, `/blog/{slug}` and `/blog/categories/{slug}` return successfully.
- Articles appear in the sitemap and `llms.txt`.
