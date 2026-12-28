Page numbers turn a stack of pages into a document you can navigate. They let a reader find a section, let a reviewer cite a page, and let a printer check that nothing is missing. Adding them is a small job, but the details matter: which pages, where the number sits, what it says and where the count starts.

This guide covers the decisions and the checks for a clean result.

## Decide which pages to number

Most documents should not number every physical page. A common pattern is:

- Cover page: no number.
- Contents or introduction: Roman numerals, or no number.
- Body: Arabic numerals starting at 1.

Benchly Labs supports numbering all pages or only selected pages. Use the selected scope to skip a cover, an internal memo or an appendix that should not be referenced.

If the body starts on physical page 5 but should be printed as page 1, set the starting number to 1 and number only the body pages. The tool numbers the selected pages in order; the starting number controls the first label, not the physical position.

## Choose a position

The page-numbers tool offers six positions: top-left, top-center, top-right, bottom-left, bottom-center and bottom-right.

- **Bottom center** is the safest default for reports, books and general documents.
- **Bottom right** is common in business documents and works well with a footer.
- **Top right** is useful for drafts and documents that are read on screen.
- **Top or bottom left** can clash with a binding margin. If the document will be printed and bound, keep the number away from the inner edge.
- **Top center** can collide with a running header. Check the preview.

The number should not overlap existing text, a logo, a footer line or a signature. If the page already has a footer, place the number in a clear area or rebuild the footer.

## Choose a format

The tool supports four formats:

- `1` — the plain number.
- `Page 1` — a label before the number.
- `1 of N` — the current page and the total.
- `Page 1 of N` — the label, current page and total.

For a document that will be printed and bound, `Page 1 of N` is the most useful because it tells the reader how much is left. For a short memo, a plain number is enough.

Note that `N` is the number of pages you selected to number, not necessarily the total physical pages in the file. If you skip the cover, the total reflects the numbered section. Check the preview.

## Set the starting number and font size

The starting number can be any value from 1 to 999999. Use it when:

- The body should start at 1 after a cover and contents.
- A document is part of a larger set and should continue from the previous file.
- You are adding numbers to a section that already has printed references.

Font size options are 8, 10, 12, 14 and 16. Use 10 or 12 for body text. Use 8 only when space is tight and the document will be read at high zoom. Use 14 or 16 for large-format pages or presentations.

## Step by step

1. Open [Add Page Numbers](/workspace/page-numbers) and upload the PDF.
2. Choose whether to number all pages or selected pages.
3. If selected, enter the page ranges, such as `2-10, 12`.
4. Choose the format, position, starting number and font size.
5. Check the preview against the real page layout.
6. Add the numbers and download the new PDF.
7. Open the result and check the first numbered page, a middle page and the last page.

## What to check

- The numbers are in the position you chose.
- They do not cover existing text, images or footers.
- The sequence is correct across the selected pages.
- The starting number is what you intended.
- `of N` shows the number you expected.
- Text is still selectable and the page size and orientation are unchanged.
- The numbers are legible in print.

The numbers are added as native PDF text, not an image. That means they stay sharp at any zoom level and remain selectable.

## Common mistakes

- **Numbering the cover.** Use selected pages or start the body at 1.
- **Putting the number under a footer.** Check the preview and move it.
- **Using `of N` without checking the total.** It counts the selected pages, not the file.
- **Forgetting the printed page offset.** Physical page 5 may be printed page 1.
- **Using a font size that is too small for print.** 8 pt can disappear on a busy page.
- **Adding numbers before rotating pages.** Rotate first with [Rotate PDF](/workspace/rotate), then number.

## Frequently asked questions

### Can I start numbering at a number other than 1?

Yes. Set the starting number to any value from 1 to 999999.

### Can I skip the cover page?

Yes. Choose selected pages and enter the pages you want to number, such as `2-20`.

### Does `Page 1 of N` count the cover?

It counts the pages you selected to number. If the cover is not selected, it is not included in `N`.

### Will the page numbers be searchable?

Yes. They are added as native text, so they remain selectable and searchable.

### Can I add numbers to a scanned PDF?

Yes, the tool adds text on top of the page. If the scan is not searchable, the existing content remains an image; the numbers themselves are text.

## Number the section, not the file

Decide on the pages, position and format before you start. Use [Add Page Numbers](/workspace/page-numbers) for the numbering, [Rotate PDF](/workspace/rotate) first if a page is sideways, and [Watermark PDF](/workspace/watermark) if the document also needs a status mark. For the watermark details, read [How to watermark a PDF without covering content](/blog/watermark-pdf-without-covering-content). Check the first and last numbered pages before sending.

_Last reviewed: 28 November 2026._
