# AI-DISCOVERABILITY-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

Inertia SSR is now the default rendering path for public pages. The initial HTML includes the full page content and the rendered head, with the client hydrating the existing markup.

- `resources/js/ssr.tsx` starts the Inertia server and resolves pages lazily through `import.meta.glob` without `eager`. This keeps `pdfjs-dist` and other client-only code out of the Node process.
- `vite.config.ts` declares `ssr: 'resources/js/ssr.tsx'`.
- `package.json` builds the client and the SSR bundle in sequence: `vite build && vite build --ssr`.
- `.gitignore` excludes `/bootstrap/ssr`.
- `php artisan seo:audit` fetches the public pages and discovery files with a crawler user agent and checks for server-rendered markers, page copy, FAQ schema, robots rules, `llms.txt` and the sitemap.

No change was needed in `resources/js/app.tsx`: Inertia v3 detects `data-server-rendered` and calls `hydrateRoot` automatically.

## Important files

- `resources/js/ssr.tsx` (new)
- `vite.config.ts`
- `package.json`
- `.gitignore`
- `app/Console/Commands/AuditAiReadability.php` (new)

## Production requirements

- Node 22 LTS on the VPS.
- Run `node bootstrap/ssr/ssr.js` under Supervisor or systemd as the application user, with `autorestart=true`.
- `.env`: `INERTIA_SSR_ENABLED=true`, `INERTIA_SSR_URL=http://127.0.0.1:13714`.
- Bind port `13714` to localhost only.
- Build before restarting the SSR process. Rebuilding while the old process runs produces stale chunk errors.
- `public/hot` must not exist in production. The Vite dev-server marker makes Inertia use the hot SSR URL instead of the production server.

## Verification

- `pnpm run build`: client build succeeded; SSR build wrote `bootstrap/ssr/ssr.js`.
- `php artisan inertia:check-ssr`: `Inertia SSR server is running.`
- `php artisan seo:audit --url=https://benchlylabs.test`: all 7 checks passed.
- `curl` without JavaScript returned `data-server-rendered="true"` with full page content for `/`, `/pdf`, `/pdf/merge` and `/pdf/compress`.
- `php artisan test --compact`: 525 passed, 4,145 assertions.
- `vendor/bin/pint --dirty --format agent`: passed.

## Limitations

- SSR is a separate process. If it stops, Inertia falls back to client rendering and the site keeps working, but crawlers stop seeing content. Monitor the health check.
- Admin pages are also server-rendered. A rendering error in an admin component falls back to client rendering for that page; public pages are the priority.
- During local development, rebuild the SSR bundle and restart `php artisan inertia:start-ssr` after changing a page, or the server keeps serving the previous bundle.
