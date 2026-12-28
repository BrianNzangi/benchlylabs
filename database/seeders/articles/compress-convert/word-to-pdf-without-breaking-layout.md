A Word document can look perfect on your screen and different in the exported PDF. Fonts substitute, tables shift, images move and page breaks land in the wrong place. The conversion is usually reliable, but the result depends on how the document was built.

This guide explains the common causes of layout changes and the checks that catch them before you send the PDF.

## Why the layout changes

Word describes a document; a PDF describes a finished page. When Word exports to PDF, it has to decide where every line, image and table cell should sit on a page of a specific size. Differences appear when:

- A font is not embedded or not available.
- Margins or page size differ from what you expected.
- Images are anchored to text instead of a fixed position.
- Tables have merged cells or rows that break across pages.
- Headers, footers and section breaks change.
- Tracked changes or comments are still in the document.
- The document uses a font that Word substitutes during export.

Most of these are fixable before conversion. A few require accepting that the PDF and the Word file will not be identical.

## Pre-flight checklist

Before converting with [Word to PDF](/workspace/from-word):

1. **Accept or reject tracked changes.** A PDF may include markup if the changes are still visible.
2. **Remove comments** that should not appear in the final file.
3. **Check the page size and margins.** A4 and Letter are not the same. Choose the size the recipient expects.
4. **Embed or standardise fonts.** Use common fonts or embed them in the document.
5. **Check images.** Make sure they are high enough resolution and anchored where you want them.
6. **Review tables.** Look for rows that split awkwardly across pages.
7. **Check headers and footers.** Page numbers, dates and document titles should be correct.
8. **Save a copy** before converting, so you can return to the editable source.

## What to check in the PDF

- The first page and the last page.
- Any page with a table, chart or image.
- The page count.
- Headers, footers and page numbers.
- Fonts and special characters.
- Links, if the document contains them.
- Form fields, if the document is interactive.

Open the PDF on a second device if possible. A phone or tablet is a good check for font substitution and small text.

## Common problems and fixes

### Fonts look different

The font may not be available on the device that created the PDF, or it may not be embedded. Use a standard font, embed the font in the source document, or accept a close substitute. Check accents, currency symbols and ligatures.

### Tables break across pages

Word may split a row or leave a header on one page and the body on the next. Set the table rows to "keep with next" or "do not break across pages", or adjust the page margins. In the PDF, check the table's header repeats if it spans pages.

### Images move or resize

An image anchored to text can move when the text reflows. Anchor it to the page or a fixed position, and check the wrap settings. A high-resolution image may also be downsampled during export; check the PDF's image quality settings.

### Page breaks land in the wrong place

A manual page break may not match the exported layout. Use "keep with next" for headings and review the PDF page by page. If a section must start on a new page, insert an explicit page break.

### Margins look different

The PDF may use a different paper size or scaling. Check the page setup in Word and the PDF's page size. A document designed for A4 may print with different margins on Letter paper.

### Colours change

Colour can shift between screen and print, especially with RGB vs. CMYK. For professional printing, ask the printer which colour profile they need. For screen sharing, the difference is usually small.

## When to fix the source vs. the PDF

Fix the **source** when:

- The text or table structure is wrong.
- A font is missing or a heading is misplaced.
- Page breaks or margins are consistently wrong.
- The document will be edited again.

Fix the **PDF** when:

- You only need to rotate a page or add page numbers.
- The source file is unavailable.
- The change is cosmetic and does not affect the text.

For PDF-only fixes, use [Rotate PDF](/workspace/rotate), [Add Page Numbers](/workspace/page-numbers) or [Watermark PDF](/workspace/watermark). For text changes, go back to Word.

## Frequently asked questions

### Why does my PDF look different from Word?

The most common causes are font substitution, different page size or margins, and images anchored to text. Check those first.

### Can I convert a PDF back to Word and keep the layout?

[PDF to Word](/workspace/to-word) approximates the structure, but complex layouts may change. For important documents, keep the original Word source.

### Does Word to PDF reduce image quality?

It can, depending on the export settings. Check the image quality option and inspect photos in the PDF at 100% zoom.

### Should I use A4 or Letter?

Use the size expected in the recipient's country. A4 is common internationally; Letter is common in the United States and Canada. Read [PDF page sizes explained](/blog/pdf-page-sizes).

### Can I edit the PDF after conversion?

You can make small changes with a PDF editor, but substantial edits are easier in the source document. Convert back to Word if needed.

## Check before you send

The safest workflow is to clean the Word file, check the page setup, convert with [Word to PDF](/workspace/from-word), and review the pages that contain tables, images and page breaks. Keep the source file. If the result is wrong, fix the source rather than patching the PDF. If the output still looks different, read [Why your converted PDF looks different](/blog/why-converted-pdfs-look-different).

_Last reviewed: 28 November 2026._
