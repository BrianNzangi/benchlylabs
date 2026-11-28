# ADMIN-THEME-001 — Match the admin dark background to the public site

## Status

Specification.

## Goal

Make the dark-mode background of `/admin` match the background used on the public homepage.

## Requirements

- Inspect the public dark-mode implementation and reuse the same background token.
- Apply the change to every admin page through the shared admin layout.
- Keep the light-mode appearance unchanged.
- Add a regression assertion for the layout class.

## Acceptance criteria

- The admin layout root uses `bg-(--background)`.
- Light mode remains `#F8FAFC`.
- Dark mode becomes `#0F1015`, the same value used by the public site.
- `tests/Feature/Admin/LayoutTest.php` asserts the class and the absence of `bg-slate-50`.
