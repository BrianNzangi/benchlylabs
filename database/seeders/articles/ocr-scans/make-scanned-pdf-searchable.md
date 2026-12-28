A scanned PDF can look perfectly readable and still be impossible to search. The page is an image, so the reader has no text to find. Making it searchable means running OCR: optical character recognition adds a text layer above the image without changing how the page looks.

This guide covers the workflow, the checks and the cases where OCR is not the right fix.

## First, check whether it is already searchable

Open the PDF and try to select a sentence. If the words highlight and copy, the file already has a text layer. If the whole page selects as one block, or nothing selects, it is an image.

You can also search for a word you can see on the page. If the search finds nothing, the text is not there.

## Prepare the scan

OCR is only as good as the image. Before uploading:

- **Check orientation.** A sideways page should be rotated first. You can rotate the PDF with [Rotate PDF](/workspace/rotate) before OCR.
- **Check resolution.** Text should be readable at 100% zoom. A low-resolution scan may not have enough detail.
- **Check contrast.** Grey text on a grey background is harder to recognise than dark text on white paper.
- **Crop distractions.** Desk edges, fingers and shadows can confuse the layout detection.
- **Avoid heavy compression.** A heavily compressed JPG may have artefacts around letters.

For a detailed checklist, read [How to improve scan quality before OCR](/blog/improve-scan-quality-before-ocr).

## Run OCR

1. Open [OCR PDF](/workspace/ocr).
2. Upload the scanned PDF.
3. Review the inspection result. It shows the page count and how many pages need OCR.
4. Choose the language if the tool offers more than one.
5. Run OCR and download the searchable PDF.
6. Open the new file and search for a word you know is on the page.

The visible page should look the same. The difference is that the text is now selectable and searchable.

## Review the text layer

OCR is not perfect. Check:

- **Names and addresses.** Proper nouns are easy to misread.
- **Numbers.** Amounts, dates, account numbers and phone numbers are high-risk.
- **Similar characters.** `0` and `O`, `1` and `l`, `5` and `S`, `rn` and `m`.
- **Tables.** Columns can merge or shift.
- **Punctuation and symbols.** Currency signs and mathematical symbols are often misread.
- **Page order.** Make sure the text layer matches the page it belongs to.

A quick review method: search for a distinctive number on each page and compare the highlighted text with the image. Then select a paragraph and read it in the search results or a text editor.

## What changes and what stays

**Changes:**

- The PDF gains a text layer.
- The file may be slightly larger.
- Search and selection start working.
- Copying text becomes possible.

**Stays the same:**

- The visible page image.
- The page size and orientation.
- The number of pages.
- The original scan quality.

OCR does not turn the scan into an editable document. If you need to rewrite the text, convert the searchable PDF with [PDF to Word](/workspace/to-word). Read [OCR vs. PDF to Word](/blog/ocr-vs-pdf-to-word).

## When OCR is not the answer

- **You need to edit the text.** Run OCR, then convert to Word.
- **The scan is unreadable.** Rescan at a higher resolution; OCR cannot recover missing detail.
- **The document is a form.** OCR adds text, but it does not create fillable fields.
- **The file is already searchable.** Do not run OCR again; it will not improve the existing text layer and may add errors.
- **You need redaction.** OCR does not remove content. Use a dedicated redaction tool.

## Common mistakes

- **Running OCR before rotating.** A sideways page is harder to recognise.
- **Using the wrong language.** The wrong model increases errors.
- **Assuming OCR is exact.** Always review numbers, names and dates.
- **Compressing before OCR.** Heavy compression can blur letters.
- **OCR-ing an already searchable PDF.** Check first.
- **Forgetting to keep the original scan.** Keep it until the searchable copy is verified.

## Frequently asked questions

### Will OCR change the look of my PDF?

No. It adds an invisible text layer. The visible page stays the same.

### Can I OCR a PDF with some searchable pages?

Yes. The tool inspects the document and can run OCR on the pages that need it. Mixed documents are common.

### Does OCR work on JPGs?

The OCR tool accepts PDFs. If your scan is a JPG, convert it to PDF first with [JPG to PDF](/workspace/from-jpg), then run OCR.

### How accurate is OCR?

It depends on the scan. Clean printed text is usually good; handwriting, tables and poor scans need more review.

### Can I search the PDF after OCR?

Yes. That is the main benefit. Search for a word you can see on the page to confirm.

## Searchable, then reviewed

The workflow is: check for an existing text layer, prepare the scan, run OCR, and review the result. Use [OCR PDF](/workspace/ocr) for the text layer, [Rotate PDF](/workspace/rotate) for orientation and [PDF to Word](/workspace/to-word) if you need to edit. For the underlying concept, read [What is OCR?](/blog/what-is-ocr).

_Last reviewed: 28 November 2026._
