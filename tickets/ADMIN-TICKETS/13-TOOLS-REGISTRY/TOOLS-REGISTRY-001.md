# TOOLS-REGISTRY-001

## Original request

Introduce an admin tools registry so each code-registered tool can have:

- An uploaded icon (SVG, PNG, or WebP) rendered with an admin-configured tile background.
- An uploaded app artwork image used in the Apps workspace and other public tool placements.
- Per-tool Open Graph title, description, image, and image alt text.
- Cloudflare R2 storage for uploads.

## Agreed decisions

- Tool identity, routes, handlers, and visibility stay code-owned; tools are not created from the admin.
- SVG uploads are supported through a sanitizer dependency.
- Icon, app artwork, and Open Graph image are separate assets.
- Per-tool Open Graph editing moves into the tool edit screen; `/admin/opengraph` becomes homepage-only.
- Cloudflare R2 is used for tool assets and Open Graph uploads.
- Existing local assets remain as fallbacks.
