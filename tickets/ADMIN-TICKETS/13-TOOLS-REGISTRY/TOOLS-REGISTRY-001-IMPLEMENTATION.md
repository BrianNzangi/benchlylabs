# TOOLS-REGISTRY-001 - Implementation record

## Status

Implemented - 27 December 2026.

## Delivered

- Added a `tool_assets` table keyed by the stable code-owned `tool_id`, storing icon path/MIME/background, artwork path/MIME/alt text, updater, and timestamps.
- Added `ToolAsset`, `ToolAssetManager`, and `ToolImageProcessor`.
- Added the admin **Tools** navigation item and routes:
  - `GET /admin/tools`
  - `GET /admin/tools/{tool}/edit`
  - `PUT /admin/tools/{tool}`
- Built the Tools index with summary cards, asset-state badges, fallback/missing filters, icon tiles, artwork thumbnails, and per-tool Open Graph state.
- Built the centered tool editor with:
  - Icon upload, replace, remove, color picker, hex field, presets, and light/dark tile previews.
  - App artwork upload, replace, remove, alt text, and Apps-card preview.
  - Per-tool Open Graph title, description, image, alt text, remove/reset behavior, and social-card preview.
  - Read-only code-owned tool details and links to the public tool.
- Moved per-tool Open Graph editing into the tool editor and removed the old tool override routes and UI. `/admin/opengraph` now manages only the homepage default.
- Added public asset resolution:
  - Tool JSON now includes `iconUrl`, `iconBackground`, `artworkUrl`, `artworkIsCustom`, and `artworkAlt`.
  - Apps workspace, sidebar, rail, search, mega menu, featured tool cards, related tools, file-action tiles, and tool workbench headers/sidebars render uploaded icons and artwork.
  - Built-in Hugeicons and local `/images/apps/*.svg` files remain fallbacks.
- Added configurable icon tile backgrounds with automatic contrasting foreground for fallback icons; uploaded images are never recolored.
- Updated pinned app storage to `benchly.tool-apps.v2`, with legacy v1 pin migration and server-catalog hydration so stored pins refresh their icons and artwork.
- Added a dedicated `r2` filesystem disk and `tool_assets` local development disk.
- Added `TOOL_ASSET_DISK`, `R2_*`, and Open Graph disk environment settings to `.env.example`.
- Added `media:migrate-open-graph` to copy existing Open Graph files from the old disk to the configured target disk before switching production to R2.

## Follow-up refinements

- The Tools index now has a category filter alongside the asset-status filter.
- Both selections persist in browser storage under `benchly.tools.filters.v1` across navigation and reloads until the user clicks **Clear filters**.
- Clearing filters resets both selects and removes the stored preference.

## Security and validation decisions

- Added `enshrined/svg-sanitize` (approved dependency) and sanitize every uploaded SVG before storage.
- Uploads are validated server-side for file type, size, and dimensions/aspect ratio:
  - Icons: SVG, PNG, WebP; raster icons 16-512 px; max 1 MB.
  - Artwork: PNG, JPG, WebP; 4:3; 400x300 to 2400x1800 px; max 4 MB.
  - Open Graph: PNG, JPG, WebP; 1200:630 ratio; 600x315 to 2400x1260 px; max 4 MB.
- Unknown tool identifiers return 404 for administrators; non-admins remain forbidden.
- Asset filenames are SHA-256 content-hashed and stored under `tools/{toolId}/{kind}/`; old objects are deleted only after a successful database save.
- Tool IDs, slugs, routes, handlers, and visibility are not editable from the admin.

## Important files

- `app/Services/Tools/ToolAssetManager.php`
- `app/Services/Tools/ToolImageProcessor.php`
- `app/Http/Requests/Admin/ToolAssetRequest.php`
- `app/Http/Controllers/Admin/ToolController.php`
- `app/Http/Controllers/Admin/OpenGraphController.php`
- `app/Console/Commands/MigrateOpenGraphImages.php`
- `app/Support/Tools/Tool.php`
- `app/Support/Tools/ToolRegistry.php`
- `app/Models/ToolAsset.php`
- `database/migrations/2026_12_27_003755_create_tool_assets_table.php`
- `config/tools.php`
- `config/filesystems.php`
- `resources/js/pages/admin/tools/*`
- `resources/js/pages/admin/opengraph.tsx`
- `resources/js/components/tools/tool-icon.tsx`
- `resources/js/hooks/use-tool-apps.ts`
- `resources/js/components/tools/*`
- `resources/js/components/navigation/*`
- `tests/Feature/Admin/ToolRegistryTest.php`
- `tests/Feature/Admin/OpenGraphSettingsTest.php`

## Production setup

Set the following on the server once the R2 bucket and public custom domain exist:

```dotenv
TOOL_ASSET_DISK=r2
OG_IMAGE_DISK=r2
R2_ACCESS_KEY_ID=...
R2_SECRET_ACCESS_KEY=...
R2_BUCKET=...
R2_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
R2_PUBLIC_URL=https://assets.your-domain.example
```

Then run:

```bash
php artisan migrate --force
php artisan media:migrate-open-graph --from=open_graph
php artisan config:clear
```

The public R2 URL must be HTTPS and accessible to browsers and social crawlers. Run the migration command without `--delete-source` first; optionally rerun with it or clean the old disk manually after verification.

## Verification

- `php artisan test --compact tests/Feature/Admin`: 139 passed, 1,531 assertions.
- `php artisan test --compact tests/Feature/Admin/ToolRegistryTest.php tests/Feature/Admin/OpenGraphSettingsTest.php`: 11 passed, 189 assertions.
- Targeted public contract tests (`CategoryDiscoveryTest`, `NavigationMenuTest`, `ToolWorkbenchTest`, `FileActionResolverTest`, `FeaturedToolsTest`): passed after updating expected public tool fields.
- `pnpm exec tsc --noEmit`: passed.
- `pnpm run build`: client and SSR builds succeeded.
- `vendor/bin/pint --dirty --format agent`: passed.
- `php artisan migrate --force`: applied the new `tool_assets` migration locally.
- Full suite: 767 tests run; 751 passed, 6 failed, 10 errors. Two failures were caused by changed public metadata contracts and were fixed and re-tested. The remaining failures/errors are unrelated existing issues in PDF processing tests, `ToolContentTest`, and the pre-existing `ToolRolloutFoundationTest` assertion expecting `Open with` while the source already says `Continue to...`.
