# AI-DISCOVERABILITY-005 — Tool FAQ schema and cornerstone guide

## Status

Specification.

## Goal

Turn the existing tool guidance into answer-shaped content that assistants can quote, and add one page that helps a reader choose the right tool.

## Requirements

- Every enabled PDF tool page renders a visible FAQ block.
- The same FAQ data renders `FAQPage` JSON-LD, so the schema matches the visible content.
- The shared FAQ component owns the structured data; pages do not duplicate it.
- Add an answer-shaped guide covering the "which tool do I need" question with a decision table and links to every tool.
- Link the guide from the PDF category page and include it in `llms.txt` and the sitemap.

## Acceptance criteria

- All 16 tool pages use the shared FAQ or the merge supporting component that uses it.
- Raw SSR HTML for `/pdf/merge` contains `"@type":"FAQPage"`.
- The guide is published, indexable and links to the tools.
- `llms.txt` lists the guide under `## Guides` and legal pages under `## Policies`.
