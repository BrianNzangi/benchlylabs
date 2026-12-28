A watermark marks a document without replacing it. It can say "Draft", "Confidential", "Sample" or "Copy". Done well, it is visible enough to communicate status and subtle enough that the reader can still work with the page. Done badly, it covers the text, hurts readability and makes the document harder to use.

This guide covers the choices that matter: text, position, rotation, size and opacity.

## Start with a short, useful message

A watermark is not a paragraph. Use one or two words:

- `DRAFT`
- `CONFIDENTIAL`
- `SAMPLE`
- `COPY`
- `VOID`

Shorter text is easier to read at an angle and less likely to cover content. If the document needs a longer notice, put it in a footer or a cover page instead.

Avoid using a watermark as a substitute for real security. A watermark is a visual signal; it does not prevent copying, editing or screenshots. For access control, use [Protect PDF](/workspace/protect).

## Choose a position

The tool offers top-left, top-center, top-right, bottom-left, bottom-center, bottom-right and center.

- **Center** is the strongest statement. Use it for drafts or confidential copies where the status should be obvious.
- **Corners** are subtler and keep the main content clear. Use them for a light "Sample" or "Copy" mark.
- **Top or bottom edges** work well when the page has a clear margin.

If the page has a header or footer, place the watermark away from it. A corner mark can collide with a logo; the center can overlap body text. Preview the page before applying it.

## Rotation

The tool supports -45°, 0° and 45°.

- **-45°** is the classic diagonal watermark. It is readable across a wide page and harder to ignore.
- **0°** is horizontal. It is easier to read but can look like a heading or a stamp.
- **45°** is the opposite diagonal, useful when the layout already has a strong -45° element.

Diagonal watermarks are often used with low opacity so the text underneath remains readable. Horizontal marks can be more compact and sit in a margin.

## Size and opacity

Font sizes are 24, 36, 48, 60 and 72. Opacity options are 0.15, 0.25, 0.4, 0.6 and 0.8.

A practical starting point:

- **Draft or confidential, center diagonal:** 48–60 pt at 0.15–0.25 opacity.
- **Corner mark:** 24–36 pt at 0.25–0.4 opacity.
- **Strong notice on a cover page:** 60–72 pt at 0.4–0.6 opacity.

Lower opacity keeps the document readable but can disappear on a busy background. Higher opacity is clearer but can make small text hard to read. Preview at 100% zoom and check the busiest page, not just the cover.

## Step by step

1. Open [Watermark PDF](/workspace/watermark) and upload the PDF.
2. Enter the watermark text.
3. Choose all pages or selected pages.
4. Choose the position, rotation, font size and opacity.
5. Preview the result on a page with dense content.
6. Apply the watermark and download the new PDF.
7. Check the first page, a dense page and the last page.

The watermark is added as native PDF text, not an image. It stays sharp at any zoom level and remains selectable.

## What to check

- The watermark does not cover names, signatures, figures or small print.
- The text underneath is still readable at 100% zoom.
- The mark appears on the pages you intended.
- The rotation and opacity look consistent across pages.
- The page size, orientation and existing links are unchanged.
- The watermark is still visible when printed in black and white, if that matters.

## Common mistakes

- **Using a long sentence.** It becomes unreadable at an angle.
- **Using high opacity over body text.** The document becomes hard to read.
- **Putting a corner mark under a logo.** Check the header area.
- **Assuming a watermark protects the file.** It does not; use a password for access control.
- **Applying the watermark before rotating pages.** Rotate first with [Rotate PDF](/workspace/rotate), then watermark.
- **Forgetting to remove a draft mark before publishing.** Watermarks are part of the page; remove them by starting from the unmarked original.

## Frequently asked questions

### Is the watermark an image?

No. It is added as native PDF text, so it stays sharp and selectable.

### Can I watermark only some pages?

Yes. Choose selected pages and enter the page ranges.

### Will the watermark stop someone copying the document?

No. It is a visual mark. Use [Protect PDF](/workspace/protect) for access control and share the password separately.

### Can I remove a watermark later?

The watermark becomes part of the new PDF. Keep the original unmarked file if you may need a clean version.

### What opacity should I use?

Start at 0.15–0.25 for a center diagonal mark and 0.25–0.4 for a corner mark. Check the busiest page before applying it.

## Mark it clearly, keep it readable

A good watermark communicates status without getting in the way. Use a short word, a sensible position, a modest opacity and a font size that suits the page. Use [Watermark PDF](/workspace/watermark) for the mark and [Protect PDF](/workspace/protect) when you need real access control. For numbering, read [How to add page numbers to a PDF](/blog/add-page-numbers-to-pdf).

_Last reviewed: 28 November 2026._
