# AI-DISCOVERABILITY-001 — Server-side rendering

## Status

Specification.

## Goal

Make public pages readable by crawlers that do not execute JavaScript, including GPTBot, OAI-SearchBot, ClaudeBot and PerplexityBot.

## Requirements

- Render the initial Inertia page on the server for every public route.
- Keep client-side navigation and hydration working.
- Do not load browser-only dependencies (notably `pdfjs-dist`) into the SSR process.
- Produce an SSR bundle during the normal frontend build.
- Provide a repeatable way to verify what a crawler receives.
- Degrade to client rendering if the SSR process is unavailable.

## Acceptance criteria

- `curl` without JavaScript shows the page heading and body content for `/`, `/pdf`, `/pdf/merge` and `/pdf/compress`.
- The rendered root contains `data-server-rendered="true"`.
- `php artisan inertia:check-ssr` reports healthy.
- `pnpm run build` produces `bootstrap/ssr/ssr.js` as well as the client build.
- `php artisan seo:audit` reports pass for server-rendered pages and discovery files.
