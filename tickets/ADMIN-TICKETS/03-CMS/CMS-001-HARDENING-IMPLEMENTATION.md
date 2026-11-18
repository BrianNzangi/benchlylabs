# CMS-001-HARDENING — Final Verification

Status: BLOCKED pending local Herd PHP/database verification.

Implemented hardening includes dedicated article/page/category create and edit routes, separate listing pages without embedded creation forms, shared AdminLayout integration, breadcrumbs, empty states, admin-only preview routes, scheduled command registration, and public visibility scopes for published content only.

## Verification completed

- TypeScript: passed (`pnpm exec tsc --noEmit`).
- Production Vite build: passed; 2,801 modules transformed.
- Scheduler registration: `content:publish-scheduled` registered every minute with overlap protection.
- Focused CMS tests added for draft/public visibility and future scheduled-page privacy.

## Blockers

The available execution environment could not locate the Herd PHP binary, so Laravel migrations, Pest, Pint, route:list, scheduler:list, and database schema verification could not be executed. The database errors previously reported show the CMS migrations must be applied in the deployment environment with `php artisan migrate` before admin CMS routes can be used.

## Deferred by ticket scope

Featured-image uploads remain deferred because no approved permanent CMS media pipeline exists. No new dependencies or public preview tokens were introduced.
