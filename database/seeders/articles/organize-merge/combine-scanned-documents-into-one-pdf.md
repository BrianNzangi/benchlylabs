Scanned paperwork rarely arrives as one tidy file. A signed contract may be a PDF, a receipt may be a JPG, and a handwritten form may be a photo taken at an angle. Combining them into one PDF makes the set easier to store, send and review.

The workflow is straightforward, but the order and quality of the inputs matter. This guide covers the practical sequence for combining scans without losing legibility.

## Decide what the final document should contain

Before you combine anything, list the pages in order. A typical set might be:

1. Cover sheet
2. Signed contract
3. Identification document
4. Supporting receipts
5. Handwritten notes

Write the order down. It is much easier to arrange files before merging than to fix the page order afterwards.

## Prepare each scan

A clean input produces a clean output. Check each file for:

- **Orientation.** A sideways page stays sideways after merging. Rotate it first with [Rotate PDF](/workspace/rotate).
- **Cropping.** Black borders, desk edges and fingers are common in phone photos. Crop them before combining if the tool allows it.
- **Resolution.** Text should be readable at 100% zoom. A blurry scan will stay blurry.
- **Colour vs. grayscale.** A grayscale scan is usually smaller and fine for text. Keep colour for stamps, signatures or identity documents if the colour matters.
- **Page size.** Mixed sizes are allowed, but a uniform size looks better. A4 or Letter is a sensible default.

If a scan is unreadable, rescanning is usually better than trying to fix it later. For more detail, read [How to improve scan quality before OCR](/blog/improve-scan-quality-before-ocr).

## Combining PDFs and images

There are two common cases:

### All inputs are PDFs

Use [Merge PDF](/workspace/merge). Add the files, arrange the cards in the order you want, check the Pages view and merge. Each page keeps its original size and orientation.

### Some inputs are JPGs or photos

Convert the images to PDF first with [JPG to PDF](/workspace/from-jpg), then merge the resulting PDFs with [Merge PDF](/workspace/merge). You can also add multiple images directly to the JPG to PDF tool and export one PDF.

If the images are the whole document, converting them in one pass is usually simpler. If they are mixed with existing PDFs, convert the images, then merge everything in the final order.

## Add OCR before or after merging?

OCR adds a searchable text layer to scanned pages. You can run it before or after merging:

- **Before merging:** OCR each scan, then merge the searchable PDFs. This is useful when each file needs its own language setting.
- **After merging:** Merge first, then run OCR on the combined PDF. This is fewer steps and keeps the page order in one place.

For a single combined document, running OCR after merging is usually simpler. Use [OCR PDF](/workspace/ocr), choose the language of the text, and review the result. Read [What is OCR?](/blog/what-is-ocr) for the basics.

## Step by step

1. Gather every page and put the files in a folder.
2. Open each file and check orientation and readability.
3. Rotate or crop anything that needs it.
4. Convert images to PDF with [JPG to PDF](/workspace/from-jpg).
5. Merge the PDFs in the intended order with [Merge PDF](/workspace/merge).
6. Check the page count and scroll through the joins.
7. If the document is a scan, run [OCR PDF](/workspace/ocr).
8. Download the final PDF and keep the originals.

## Quality and file size

Combining scans can produce a large file, especially if the images are high-resolution photos. A few practical rules:

- Do not recompress the same scan repeatedly. Each pass can reduce quality.
- Compress the final merged PDF, not each input, if the size is too large. Use [Compress PDF](/workspace/compress).
- Keep the resolution high enough for the text to remain readable at normal zoom.
- Remove blank pages and duplicates before merging.

## Common mistakes

- **Merging in the wrong order.** Arrange the file cards before merging.
- **Leaving pages sideways.** Rotate first; merging will not fix orientation.
- **Mixing up colour and grayscale.** Check that signatures and stamps are still visible.
- **Running OCR on a poor scan.** OCR cannot recover text that is not legible in the image.
- **Compressing before OCR.** Compress after OCR if the searchable file is too large; heavy compression can hurt recognition.
- **Forgetting to keep the originals.** Keep the source files until the final PDF is verified.

## Frequently asked questions

### Can I combine JPGs and PDFs into one file?

Yes. Convert the JPGs to a PDF with [JPG to PDF](/workspace/from-jpg), then merge that PDF with the other PDFs using [Merge PDF](/workspace/merge).

### Will combining scans make the text searchable?

Not by itself. A scan is an image until OCR adds a text layer. Use [OCR PDF](/workspace/ocr) after merging.

### Can I combine pages of different sizes?

Yes. Each page keeps its original size. If you need a uniform document, rebuild the pages at one size.

### Does merging reduce scan quality?

A direct merge does not rasterize pages, so the images keep their original encoding. Quality loss comes from compression or from re-saving the images before merging.

### How many files can I combine?

The current merge limit is 20 files, 50 MB each and 100 MB combined. For larger sets, combine in batches and then merge the batches.

## One document, one page order

The reliable workflow is: check the scans, fix orientation, convert images, merge in order, then run OCR if needed. Use [Rotate PDF](/workspace/rotate), [JPG to PDF](/workspace/from-jpg), [Merge PDF](/workspace/merge) and [OCR PDF](/workspace/ocr) in that sequence. For a broader cleanup, read [How to reorder, rotate and rebuild a messy PDF](/blog/reorder-rotate-rebuild-pdf).

_Last reviewed: 28 November 2026._
