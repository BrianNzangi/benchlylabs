Extracting and deleting pages sound similar, but they answer different questions. Extraction asks, "Which pages do I want to keep?" Deletion asks, "Which pages do I want to remove?" The tool you choose depends on which list is shorter and what should happen to the rest of the document.

Both operations create a new file; neither changes the original on your device. The difference is the starting point and the result.

## The simple comparison

| Task | Tool | Result |
| --- | --- | --- |
| Keep pages 3–5 in a new file | [Extract PDF Pages](/workspace/extract-pages) | A new PDF containing only pages 3–5 |
| Remove pages 3–5 from a copy | [Delete PDF Pages](/workspace/delete-pages) | A new PDF containing everything except pages 3–5 |
| Split every chapter into its own file | [Split PDF](/workspace/split) | Several new PDFs, one per range |
| Keep the original untouched | Any of the above | The input file stays as it is |

## When to extract

Extraction is the better choice when the pages you want are a small, specific set:

- The signature page and the terms page from a contract.
- A single invoice from a monthly statement.
- Pages 10–14 from a report that is otherwise irrelevant.
- A portfolio piece from a larger document.

The advantage is that you list only what you need. You do not have to enumerate all the pages you want to leave behind.

## When to delete

Deletion is the better choice when most of the document should stay and only a few pages are unwanted:

- Remove a blank page from the end of a report.
- Remove an outdated cover page.
- Drop an internal appendix before sending a client copy.
- Remove a duplicate page from a scan.

The advantage is that you list only what should go. The rest of the document keeps its original order and structure.

## A worked example

Suppose a 20-page PDF contains:

- Pages 1–2: cover and contents.
- Pages 3–18: the report.
- Page 19: an internal appendix.
- Page 20: a blank page.

If you need the report only, extract pages 3–18. That is one range and a clear result.

If you need everything except the appendix and the blank page, delete pages 19–20. That is one range and keeps the cover and contents.

If you need the report and the cover but not the appendix, the choice is less obvious. You could extract pages 1–18, or delete pages 19–20. Both produce the same pages, but the instructions are different. Choose the one that is easier to verify.

## Step by step for extraction

1. Open the PDF and note the physical page numbers you want.
2. Use [Extract PDF Pages](/workspace/extract-pages).
3. Enter the pages or ranges, such as `3-5, 9, 12-14`.
4. Run the extraction and download the new PDF.
5. Check the first and last page, and confirm the total page count.

## Step by step for deletion

1. Open the PDF and note the pages you want to remove.
2. Use [Delete PDF Pages](/workspace/delete-pages).
3. Enter the pages or ranges to remove.
4. Run the deletion and download the new PDF.
5. Check that the remaining pages are in the original order and that nothing important disappeared.

## Safety checks

- **Use the viewer's page counter.** Printed page numbers may be offset by a cover or contents page.
- **Keep the original.** Both tools create a new file. If you make a mistake, start again from the original.
- **Check the page count.** The new count should equal the original count minus the deleted pages, or equal the number of extracted pages.
- **Check the joins.** When pages are removed, the page before and after the gap become neighbours. Make sure the document still reads correctly.
- **Check links and bookmarks.** References to removed pages may break.
- **Rotate before extracting.** If a page is sideways, rotate it first with [Rotate PDF](/workspace/rotate).

## Common mistakes

- **Deleting the pages you meant to keep.** Deletion removes the listed pages, not the others.
- **Extracting with an empty selection.** The tool needs at least one page.
- **Using printed page numbers.** The physical page count is what the tool uses.
- **Forgetting that the original is unchanged.** Re-download the result if you need it again.
- **Assuming a scanned page is searchable.** Extraction does not add OCR. Read [What is OCR?](/blog/what-is-ocr).

## Frequently asked questions

### Does extraction change the page order?

No. The selected pages keep their original order unless you explicitly rearrange them.

### Does deletion change the page size?

No. The remaining pages keep their original size and orientation. The document may contain mixed sizes if it did before.

### Can I extract pages from a password-protected PDF?

Unlock it first with [Unlock PDF](/workspace/unlock), then extract from the unlocked copy.

### What is the difference between split and extract?

Split creates several outputs from ranges. Extract creates one output from the pages you select. For multiple sections, use [Split PDF](/workspace/split).

### Can I undo a deletion?

Not in the output file, but the original is unchanged. Run the deletion again with a different page list if needed.

## Choose the shorter list

If you are keeping a few pages, extract. If you are removing a few pages, delete. If you are dividing a document into several sections, split. Use [Extract PDF Pages](/workspace/extract-pages), [Delete PDF Pages](/workspace/delete-pages) and [Split PDF](/workspace/split) accordingly, and always check the result against the original. For a full walkthrough, read [How to split a PDF into separate files](/blog/split-pdf-into-separate-files).

_Last reviewed: 28 November 2026._
