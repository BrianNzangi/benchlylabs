# BLOG-FEATURED-001 — Blog category sections and featured articles

## Request

Source: user request on 28 November 2026 for https://benchlylabs.test/blog and https://benchlylabs.test/admin/content/articles/25/edit.

- Instead of switching between the category pills on `/blog`, remove the pills.
- Introduce a section title for each category.
- Show three articles per category.
- Put an "all articles" link on the right of each section title.
- Add a featured action to the article create/edit page.
- Featured articles render in the `/blog` section.
- Select three seeded articles to be featured.

## Acceptance criteria

- `/blog` no longer renders the category pill navigation.
- `/blog` renders a "Featured guides" row with the three featured articles.
- `/blog` renders one section per category, each with the category title, an "All articles (N)" link to the category page, and three article cards.
- `/blog` no longer renders the paginated all-articles grid.
- The article editor exposes a "Feature on blog" checkbox that saves with the normal form and quick publish/draft actions.
- The flag is stored on the article record and is only honoured for public articles.
- Three seeded articles are featured: `what-is-a-pdf`, `merge-pdfs-without-losing-quality` and `make-scanned-pdf-searchable`.
- Re-running the seeders is idempotent.
