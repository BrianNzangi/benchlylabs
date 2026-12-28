Splitting a PDF turns one document into several smaller ones. You might need one file per chapter, a separate file for each invoice, or just the signed pages from a long application. The right split mode depends on whether you want every page separated, a few page ranges, or one extracted section.

This guide explains the common modes, how to choose page ranges and what to check before you send the outputs.

## Three ways to split

### 1. Every page becomes its own file

This is the simplest split. A 12-page PDF becomes 12 single-page PDFs. Use it for scanned forms, individual receipts or pages that need to be uploaded separately.

The output is predictable, but the number of files can grow quickly. A 200-page document becomes 200 files, which is rarely useful unless the receiving system expects single pages.

### 2. Split by page ranges

A range split lets you define groups. For example:

- Pages 1–4 → `chapter-1.pdf`
- Pages 5–9 → `chapter-2.pdf`
- Pages 10–12 → `chapter-3.pdf`

This is the best mode for chapters, sections or batches of invoices. It preserves the page order inside each output.

### 3. Extract selected pages

Extraction creates one new PDF from the pages you choose. It is technically a split with a single output. Use [Extract PDF Pages](/workspace/extract-pages) when you need a subset, such as the signature page and the terms page.

For a comparison of extraction and deletion, read [Extract vs. delete PDF pages](/blog/extract-vs-delete-pdf-pages).

## Step by step

1. **Open the PDF and note the page count.** The page numbers in the viewer should match the numbers you will enter.
2. **Decide on the outputs.** Write down the ranges before you start. Guessing ranges is the most common cause of missing pages.
3. **Choose the split mode.** Use single pages for separate records, ranges for chapters, or extraction for one subset.
4. **Enter the ranges carefully.** Check that the ranges cover every page you need and do not overlap unless you intend to duplicate pages.
5. **Run the split.** The tool creates new files; the original stays unchanged.
6. **Check the outputs.** Open each file and confirm the first and last page. A quick page count catches most mistakes.

## Choosing ranges without mistakes

Page numbers in a PDF viewer are not always the printed page numbers. A document may have a cover page, a table of contents and Roman numerals before page 1 of the body. The viewer counts physical pages from the first page of the file.

Use the viewer's page counter, not the number printed at the bottom of the page. If the document has front matter, note the offset before entering ranges.

For example, if the printed page 1 is the fifth physical page, then printed pages 1–10 are physical pages 5–14. Write the physical ranges down and check them twice.

## What happens to links, bookmarks and forms

A split can preserve links and bookmarks that point within the same output. Links to pages in another output may become broken because the target is no longer in the same file. Form fields are usually kept in the output that contains them, but test interactive documents before sending.

If the split is for archival storage, broken cross-references are usually acceptable. If it is for an interactive report, check the navigation after splitting.

## Splitting vs. extracting vs. deleting

- **Split** creates several outputs from one input.
- **Extract** creates one output from selected pages.
- **Delete** removes selected pages from a copy and keeps the rest in one output.

The difference is what happens to the pages you did not select. Split distributes them, extract ignores them, and delete removes them. Read [Extract vs. delete PDF pages](/blog/extract-vs-delete-pdf-pages) for the full comparison.

## Common mistakes

- **Using printed page numbers instead of physical pages.** Check the viewer counter.
- **Leaving a gap between ranges.** Page 7 disappears because the first range ends at 6 and the second starts at 8.
- **Overlapping ranges.** The same page appears in two outputs, which can confuse a recipient.
- **Splitting before rotating.** Rotate sideways pages first so every output is readable. Use [Rotate PDF](/workspace/rotate).
- **Not checking the last page of each output.** A range that ends one page early is easy to miss.
- **Splitting a scanned document and expecting searchable text.** Splitting does not add OCR. Read [How to make a scanned PDF searchable](/blog/make-scanned-pdf-searchable).

## Frequently asked questions

### Does splitting reduce quality?

No. A split copies pages into new PDFs; it does not rasterize them. Text remains selectable and images keep their original quality.

### Can I split a password-protected PDF?

Unlock it first with [Unlock PDF](/workspace/unlock), then split the unlocked copy.

### Can I split by bookmarks or chapters automatically?

Some tools can detect bookmarks or headings and use them as split points. Benchly Labs uses page ranges, which are predictable and work with any PDF. Check the document's structure first and write the ranges down.

### What happens to the original file?

The original stays on your device and is not modified. The split outputs are new files.

### How many files can I create?

The practical limit depends on the document and the output size. For a very large split, work in batches so you can check the results.

## Plan the ranges, then split once

Splitting is simple when the ranges are clear. Use the viewer's page counter, write the ranges down, and check the first and last page of every output. Use [Split PDF](/workspace/split) for multiple outputs, [Extract PDF Pages](/workspace/extract-pages) for one subset, and [Merge PDF](/workspace/merge) if you later need to combine the results.

_Last reviewed: 28 November 2026._
