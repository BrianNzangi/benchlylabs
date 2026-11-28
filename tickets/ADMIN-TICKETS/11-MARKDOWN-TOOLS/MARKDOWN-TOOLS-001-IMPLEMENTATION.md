# MARKDOWN-TOOLS-001 — Implementation record

## Status

Complete — 28 November 2026.

## Delivered

### Table tool

- New `Table2` toolbar button in the Body editor opens a popover with **Columns** and **Rows** selectors (2–6).
- Rows include the header row; the default is 2 columns × 2 rows.
- Inserts a GitHub-flavoured Markdown table with blank body cells and selects the first header placeholder so the author can type immediately.
- Tables render through the existing GFM converter; no renderer change was needed for table parsing.

### Paragraph/text alignment

- Registered `League\CommonMark\Extension\Attributes\AttributesExtension` in `ContentRenderer` with an allowlist of only `id` and `class` attributes. Raw HTML remains stripped.
- Toolbar buttons (`TextAlignStart`, `TextAlignCenter`, `TextAlignEnd`, `TextAlignJustify`) insert, replace or remove a block attribute marker above the paragraph(s) in the selection:

```md
{.align-center}
This paragraph is centered.
```

- `Align left` removes any alignment marker. Applying an alignment to a multi-paragraph selection adds a marker to each paragraph.
- Alignment works on paragraphs, headings and lists.
- Added `.prose .align-start`, `.align-center`, `.align-end` and `.align-justify` styles.

### Editor essentials bundle

- H3 heading (alongside the existing H2).
- Numbered list with sequential numbers across selected lines.
- Blockquote.
- Fenced code block (wraps the selection or inserts a placeholder).
- Strikethrough.
- Task list.
- Horizontal rule.
- Toolbar grouped into Text formatting / Headings / Lists / Blocks / Text alignment sections with separators and accessible group labels.
- Body hint updated to mention tables, alignment and stripped raw HTML.

### Prose styling

`resources/css/app.css` now styles:

- Tables: collapsed borders, padding, header background, vertical alignment and GFM `align` attributes.
- Horizontal scrolling for wide tables below 640px.
- Inline code and fenced code blocks.
- Body images (max width, border, radius).
- Strikethrough and GFM task-list checkboxes.

## Important files

- `app/Services/Content/ContentRenderer.php`
- `resources/css/app.css`
- `resources/js/components/admin/markdown-editor.tsx`
- `resources/js/lib/markdown-tools.ts` (new)
- `tests/Unit/Services/Content/ContentRendererTest.php` (new)
- `tests/JavaScript/markdown-tools.test.ts` (new)

## Security and data

- Markdown remains the storage format; no database or content-model change.
- Raw HTML is still stripped (`html_input => 'strip'`).
- The attributes allowlist prevents `style`, `onclick` and other arbitrary attributes; only `id` and `class` survive.
- Unsafe links remain blocked (`allow_unsafe_links => false`).
- The only new class names emitted by the editor are `.align-*` values.

## Verification

- `node --test tests/JavaScript/markdown-tools.test.ts`: **12 passed**.
- `php artisan test --compact tests/Feature/Admin tests/Unit tests/Feature/AiDiscoverability`: **280 passed, 1,941 assertions**.
- `vendor/bin/pint --dirty --format agent`: passed after formatting `ContentRenderer`.
- `pnpm run build`: client and SSR bundles built successfully.
- Inertia SSR server restarted with the new bundle. Rendering the real `/blog` page payload directly against the SSR server returned `data-server-rendered="true"` markup.
- The `seo:audit` command currently falls back to client rendering because the local Vite dev server is running (`public/hot` exists), so Inertia routes SSR to the hot endpoint. This is an environment state, not an application error; stop `pnpm run dev` (or remove `public/hot`) and restart SSR to exercise the production path.
- Live editor verification was not performed in an authenticated browser in this session; the toolbar is covered by the production build and the pure helper unit tests.

## Limitations

- Alignment is stored as visible `{.align-*}` Markdown attribute lines, so authors see the marker in the editor. This avoids allowing raw HTML.
- Alignment applies to whole paragraphs/headings/lists, not to an inline span of text.
- Table size is limited to 2–6 columns and 2–6 total rows at insertion time; rows and columns cannot be added or removed with toolbar controls afterwards.
- The full suite was not run in this session; the user should run `php artisan test --compact` to confirm.
