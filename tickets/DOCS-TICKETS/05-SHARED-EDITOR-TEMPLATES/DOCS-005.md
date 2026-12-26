# DOCS-005 — Shared Document Editor and Templates

## Objective

Consolidate the three generators into a consistent and reusable editing experience.
Do not rewrite working features unnecessarily.

## Shared editor functionality

Reusable components for:

- Business information form.
- Customer information form.
- Document metadata.
- Line-item editor.
- Currency selector.
- Tax editor.
- Discount editor.
- Notes and terms editor.
- Logo uploader.
- Template selector.
- Document preview.
- PDF export controls.

## Template system

Templates define:

- Template identifier.
- Display name.
- Description.
- Document types supported.
- Layout configuration.
- Typography.
- Colors.
- Header and footer.
- Supported paper sizes.
- Preview representation.

Templates consume the same document schemas and calculation engine. Avoid duplicating
calculations or document-specific data structures.

## Customization

Where practical, allow users to customise:

- Primary color.
- Accent color.
- Font selection from a controlled list.
- Logo.
- Business details.
- Visibility of optional sections.

Avoid an unrestricted drag-and-drop page designer for the initial release.

## Live preview

- Update immediately as the user edits fields.
- Support desktop and mobile.
- Provide accurate PDF-like page previews.
- Handle multiple pages.
- Prevent preview calculations from diverging from exported calculations.

## Logo handling

- JPG, PNG and WebP.
- Maximum 4 MB.
- Validate actual file contents, not only extension or MIME declaration.
- Enforce image dimension and pixel limits.
- Use temporary processing and storage.
- Do not retain uploads permanently.

## Acceptance criteria

All three document generators use the shared editor and template system without regressions.
