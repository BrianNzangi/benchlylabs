Email providers and upload portals have limits. Gmail rejects attachments over 25 MB, Outlook commonly caps at 20 MB, and many application portals set their own limit below 10 MB. A PDF that opens fine on your laptop can still be rejected before the recipient sees it.

Compression is usually the fastest fix, but it is not the only one. This guide covers the practical sequence: measure the file, compress it, check the result, and remove or split content if it is still too large.

## First, find the real limit

Before you compress, confirm the limit you need to meet. It may be:

- The email provider's attachment limit.
- The recipient's mailbox limit, which can be lower.
- A portal's per-file limit.
- A combined limit for several attachments.

Also check the current file size. On Windows, right-click the file and choose Properties; on macOS, select it and press Command-I. A file described as "20 MB" by one tool may be 20.9 MB in bytes, which can still fail a 20 MB limit.

## The three levers

### 1. Compress the PDF

[Compress PDF](/workspace/compress) reduces file size by re-encoding images and removing redundant data. Text stays selectable. Start with Balanced, then move to Strong or Maximum only if the file is still too large.

### 2. Remove pages you do not need

A PDF with a blank page, an outdated cover or an internal appendix may be larger than necessary. Remove pages with [Delete PDF Pages](/workspace/delete-pages) before compressing. Fewer pages usually means a smaller file.

### 3. Split the document

If the recipient only needs one section, split it out with [Split PDF](/workspace/split) and send the smaller file. For a document that must arrive in full, send it in two parts with clear filenames.

## Step by step

1. **Check the size and the limit.** Write both numbers down.
2. **Remove anything unnecessary.** Delete blank pages or internal sections first.
3. **Compress with Balanced.** Download the new file and check its size.
4. **Inspect the quality.** Zoom in on small text, charts and photos.
5. **Try a stronger level only if needed.** Strong and Maximum reduce image quality further.
6. **If it still does not fit, split or remove more content.** Compressing the same file repeatedly is not a good strategy.
7. **Rename the file clearly.** Use a name the recipient can identify, such as `invoice-2026-11-compressed.pdf`.

## Choosing a compression level

**Balanced** is the right default for contracts, reports and proposals. It usually keeps photos clear at normal viewing size and preserves text.

**Strong** is useful for text-heavy documents with a few images. Check small labels, signatures and chart details before sending.

**Maximum** is for cases where fitting the limit matters more than image quality, such as an internal draft or a reference copy. Do not use it for a portfolio or a product brochure.

For a deeper explanation of what changes, read [How PDF compression works](/blog/how-pdf-compression-works).

## What to check after compression

- The page count is unchanged.
- The text is still selectable.
- Small text inside images is readable.
- Photos are acceptable at the size they will be viewed.
- Links and form fields still work.
- The file size is safely below the limit, not exactly on it.

A file that is 19.9 MB against a 20 MB limit may still fail because different systems count megabytes differently. Leave a small margin.

## If compression is not enough

Some PDFs are already close to their minimum. A text-only PDF with embedded fonts and no images has little to remove. A scan stored at low quality may also resist further compression.

In that case:

- **Remove pages** that are not essential.
- **Split the document** into smaller parts.
- **Replace large images** with smaller versions before creating the PDF.
- **Use a link** to a cloud file if the recipient's email supports it.
- **Ask the recipient** whether a different format or a secure transfer is acceptable.

Do not simply rename a large file or change its extension; that does not reduce its size.

## Common mistakes

- **Compressing the wrong file.** Check that you are working on the final version.
- **Choosing Maximum first.** Start with Balanced and compare.
- **Compressing repeatedly.** Each pass can degrade images further.
- **Forgetting the email's own limit.** The recipient's mailbox may be smaller than your provider's attachment limit.
- **Sending a ZIP when the portal expects a PDF.** Check the accepted formats.
- **Losing the original.** Keep the uncompressed source until the recipient confirms receipt.

## Frequently asked questions

### What is a safe PDF size for email?

Aim for under 10 MB for general email, and under 20 MB only when you know the recipient's mailbox accepts it. Smaller is always safer.

### Does compression make text blurry?

No. Text stays as text. Blurriness comes from image compression, especially photos and scans.

### Why did my PDF barely shrink?

It may already be optimized, or it may contain little that can be reduced. Text-only PDFs have limited room for compression.

### Can I compress a password-protected PDF?

Unlock it first with [Unlock PDF](/workspace/unlock), then compress the unlocked copy.

### Is it better to compress or split?

If the recipient needs the whole document, compress. If they only need part of it, split or remove pages first, then compress if necessary.

## Measure, compress, verify

The reliable workflow is to check the limit, remove what you do not need, compress with Balanced, and verify the quality. Use [Compress PDF](/workspace/compress) for the size, [Delete PDF Pages](/workspace/delete-pages) for unnecessary pages and [Split PDF](/workspace/split) when the document can travel in parts.

_Last reviewed: 28 November 2026._
