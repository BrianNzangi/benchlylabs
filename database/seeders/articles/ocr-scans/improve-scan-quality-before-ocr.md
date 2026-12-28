OCR is only as good as the image it reads. A clean, straight, high-contrast scan produces a reliable text layer. A crooked phone photo with shadows and a low resolution produces errors, even with a good OCR engine.

The practical rule is simple: improve the input before you run OCR. This guide covers the settings and checks that make the biggest difference.

## Resolution

Text needs enough pixels to be recognised. A common target for scanned documents is **300 dpi** at the original page size. Lower resolutions can work for large, clean text, but small print and numbers suffer.

More is not always better. A 1200 dpi scan of a noisy page can be slow and may not improve accuracy. 300 dpi is a sensible default for office documents; 400–600 dpi can help with small print or detailed forms.

## Contrast and exposure

OCR needs the text to stand out from the background. A grey page with faint text is harder than black text on white paper.

- Use the scanner's grayscale or black-and-white mode for text-only documents.
- Keep colour for stamps, signatures, highlights or identity documents where colour carries meaning.
- Avoid overexposing the page; blown-out highlights lose thin strokes.
- Avoid underexposing; dark shadows can look like ink.

If the scan is already made, a photo editor or scanner software may let you adjust contrast before uploading. Do not over-sharpen; artefacts can confuse recognition.

## Straighten the page

Skewed text is harder to recognise. Most scanners deskew automatically. If you are using a phone, use a scanning app that detects the page edges and corrects the perspective.

A page that is rotated 90° or 180° should be rotated before OCR. Use [Rotate PDF](/workspace/rotate) on the PDF, or rotate the image before converting it with [JPG to PDF](/workspace/from-jpg).

## Crop the background

Desk edges, fingers, shadows and coffee cups add noise. Crop to the page boundary so the OCR engine focuses on the document. Most scanning apps do this automatically.

If the page has a dark border from the scanner lid, crop it out or use a scanner setting that removes the background.

## Handle page curvature and binding

A thick book or a stapled document may curve near the spine. The text on the curve is distorted and harder to read. Press the page flat, use a book scanner, or scan the page in two halves and join them.

For bound documents, leave a margin near the binding and avoid placing important text in the curve.

## Choose the right colour mode

| Document | Recommended mode | Why |
| --- | --- | --- |
| Printed text | Grayscale or black-and-white | Smaller files, good contrast |
| Forms with coloured fields | Colour | Preserves field colours and stamps |
| Identity documents | Colour | Photos, seals and colour cues matter |
| Handwritten notes | Grayscale or colour | Pencil and coloured ink need contrast |
| Old or faded paper | Grayscale, adjusted contrast | Colour can amplify yellowing |

## Avoid heavy compression

A JPG compressed at a low quality setting develops blocky artefacts around letters. OCR may read `rn` as `m` or `1` as `l`. If the scan is a JPG, keep the quality high until after OCR. Compress the final searchable PDF later with [Compress PDF](/workspace/compress) if needed.

## A pre-OCR checklist

1. Page is straight and upright.
2. Text is readable at 100% zoom.
3. Contrast is good; the background is not grey.
4. The page is cropped to the document edges.
5. Resolution is around 300 dpi for office text.
6. Colour mode matches the content.
7. The file is not heavily compressed.
8. Page order is correct.

## When to rescan

Rescanning is usually faster than trying to repair a bad image. Rescan when:

- The text is blurry at normal viewing size.
- The page is badly skewed or curved.
- Large areas are shadowed or overexposed.
- The resolution is too low for the text size.
- The scan is a photo of a screen with moiré patterns.

A better scan improves both the visible page and the OCR text layer. Read [Why OCR makes mistakes](/blog/why-ocr-makes-mistakes) for the errors that survive a good scan.

## After OCR

Even a good scan can produce errors. Review names, numbers, dates and tables. Search for a distinctive value on each page and compare the highlighted text with the image.

If you need to edit the text, convert the searchable PDF with [PDF to Word](/workspace/to-word). If the file is too large, compress it after OCR, not before.

## Frequently asked questions

### What resolution should I scan at?

300 dpi is a good default for office documents. Use 400–600 dpi for small print or detailed forms.

### Should I scan in colour or grayscale?

Grayscale or black-and-white is usually better for printed text. Use colour when stamps, signatures or coloured fields matter.

### Can I improve a scan after it is made?

Sometimes. Cropping, rotating and adjusting contrast can help. If the text is blurry or the resolution is too low, rescanning is better.

### Does compression affect OCR?

Heavy compression can introduce artefacts that confuse recognition. Keep the scan quality high until after OCR.

### Can OCR read a photo of a page?

It can, but perspective, shadows and uneven lighting reduce accuracy. Use a scanning app that corrects perspective and crops the page.

## Better input, better text

The biggest OCR improvement comes before the tool runs: straighten the page, raise the contrast, crop the background and scan at a sensible resolution. Then run [OCR PDF](/workspace/ocr), review the text and compress only after the result is verified.

_Last reviewed: 28 November 2026._
