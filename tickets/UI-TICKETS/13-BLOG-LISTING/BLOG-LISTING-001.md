# BLOG-LISTING-001 — Three-column shared article cards

## Status

Specification.

## Goal

Make `/blog` and every category listing use the same three-column card grid and card structure.

## Requirements

- Show three columns on large screens, two on tablets, one on phones.
- Use the default site width (`SiteContainer`, `max-w-7xl`).
- Use one shared article card on `/blog` and `/blog/categories/{slug}`.
- Card structure: rectangular surface with no shadow, inset image, bold title, muted subtitle.
- Keep the card readable in light and dark mode using the existing theme tokens.
- Show a useful fallback when an article has no image.
- Keep the article title and card image linked to the article.

## Acceptance criteria

- Both listing pages use `lg:grid-cols-3` and the default site width.
- Both import the shared `ArticleCard`.
- The card uses a 16:9 image (`aspect-video`), rectangular border, no shadow, title and subtitle.
- Images still render from the seeded SVG covers.
- Build, tests and SSR audit pass.
