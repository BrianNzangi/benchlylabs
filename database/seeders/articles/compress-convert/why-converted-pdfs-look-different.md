Conversion problems are rarely random. A PDF that looks different from its source usually has a specific cause: a missing font, a table that cannot break cleanly, an image anchored to the wrong paragraph or a page size that does not match. Identifying the cause is faster than trying random fixes.

This guide covers the most common conversion problems in both directions, why they happen and what to do next.

## Problem, cause and fix

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Text uses a different font | Font not embedded or not installed | Embed the font or use a standard font in the source |
| Table columns collapse | Complex table or narrow page | Simplify the table, widen the page or use a landscape section |
| Images are blurry | Downsampling during export or a low-resolution source | Use a higher-resolution image and check export settings |
| Images move to another page | Anchored to text instead of a fixed position | Change the anchor and wrap settings |
| Page breaks are wrong | Manual breaks do not match the new layout | Insert explicit breaks and use "keep with next" |
| Text is cut off at the edge | Margins or page size mismatch | Check page size and printable margins |
| Columns interleave | Multi-column layout converted to a single stream | Rebuild the columns in Word or keep the PDF |
| Footnotes disappear | Unsupported structure in conversion | Recreate footnotes manually or keep the source |
| Form fields become plain text | Forms are not preserved as fields | Use a form-aware tool or keep the PDF |
| Links stop working | Links lost or rewritten during conversion | Check the output and re-add important links |

## Font problems

Fonts are the most common cause of a PDF that looks "almost right". If the font is not embedded in the PDF, another device may substitute it. If the font is embedded but the converted Word document does not have it, Word substitutes again.

Practical fixes:

- Use a widely available font for documents that will be shared.
- Embed fonts when exporting a PDF, if the tool supports it.
- Check accents, currency symbols and special characters after conversion.
- Avoid mixing many typefaces in one document.

## Table problems

Tables are the second most common source of trouble. A table with merged cells, nested tables or rotated text may not survive conversion cleanly. Even a simple table can break across a page in an awkward place.

Fix the table in the source:

- Split complex tables into simpler ones.
- Avoid merged cells where possible.
- Set rows to stay together across pages.
- Repeat the header row on each page.
- Use a landscape section for wide tables.

If the table is only needed for reading, keep the PDF instead of converting it.

## Image problems

Images can blur, move or disappear. The cause is usually one of three things:

1. **The source image was low resolution.** Conversion cannot add detail.
2. **The export downsampled the image.** Check the PDF export settings.
3. **The image is anchored to text.** Change the anchor to the page or a fixed position.

For scanned pages, the image is the document. Use a high enough scan resolution and avoid compressing the same image repeatedly. Read [How to improve scan quality before OCR](/blog/improve-scan-quality-before-ocr).

## Page size and margin problems

A document designed for A4 can look cramped on Letter paper. The page size affects line length, table width and where page breaks fall. If the output looks different, compare the page sizes first.

For a PDF that will be printed, check the printable margins. A header placed too close to the edge may be clipped by the printer even though it looks fine on screen.

## Conversion direction matters

Some problems are specific to one direction:

- **Word to PDF:** font substitution, table breaks, image anchoring and page size.
- **PDF to Word:** columns, tables, footnotes, text boxes and scanned pages.
- **PDF to JPG:** loss of text, links and page structure.
- **JPG to PDF:** image order, orientation and the absence of OCR.

Use the right direction for the task. If you need editable text, use [PDF to Word](/workspace/to-word). If you need a fixed layout, use [Word to PDF](/workspace/from-word). If you need images, use [PDF to JPG](/workspace/to-jpg). If you need a document from images, use [JPG to PDF](/workspace/from-jpg).

## When to stop converting

Conversion is not always the answer. Stop and use a different approach when:

- The source file is available and editable. Fix the source instead.
- The PDF is a scan and you need editable text. Run OCR first.
- The layout is a complex design. Rebuilding it may be faster than repairing the converted file.
- The document is a form. Use a form-aware workflow.
- The output is for reading only. Keep the PDF as it is.

## Frequently asked questions

### Why does my converted PDF have missing text?

The PDF may be a scan without OCR, or the conversion may have dropped text boxes. Check whether the text is selectable in the original. If not, run [OCR PDF](/workspace/ocr).

### Why are my images blurry after conversion?

The source image may be low resolution, or the export may have downsampled it. Use a higher-resolution source and check the export quality setting.

### Can I keep the exact layout when converting PDF to Word?

Not always. Conversion approximates the structure. Complex layouts may need manual repair. Keep the original PDF for reference.

### Why do my tables break across pages?

The table may be taller than the page or the rows may be set to break. Adjust the row settings, reduce the content or use a landscape page.

### Should I convert or rebuild?

If the document is short and the layout is simple, conversion is usually faster. If the layout is complex or the conversion keeps failing, rebuilding the section in Word may be quicker.

## Fix the cause, then convert again

Most conversion problems have a specific cause in the source or the export settings. Fix the font, table, image anchor or page size, then convert again. Use [Word to PDF](/workspace/from-word) and [PDF to Word](/workspace/to-word) for the common directions, and check the output on a second device before sending.

_Last reviewed: 28 November 2026._
