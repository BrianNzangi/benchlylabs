A scanned PDF is usually a collection of pictures. It looks like a document, but the text is not text: you cannot select a sentence, search for a name or copy an address. OCR changes that by recognising the characters in the image and adding a text layer.

OCR stands for optical character recognition. It is the step that turns a picture of words into machine-readable text.

## Image versus text layer

Think of a scanned page as two possible layers:

- **The image layer** is what you see. It contains the pixels of the page: the paper, the ink, the shadows and the scan artefacts.
- **The text layer** is invisible. It contains the recognised characters and their positions on the page.

A scan without OCR has only the image layer. A searchable PDF has both. The page still looks the same, but the reader can find words, select text and copy it.

Some PDFs have a text layer that is out of sync with the image: the words are in the right place, but a search highlights the wrong area. That usually means the OCR was poor or the page was edited after OCR.

## How OCR works

A simplified pipeline:

1. **Preprocess the page.** The engine may deskew, denoise, adjust contrast and detect the page boundaries.
2. **Find the text regions.** It separates paragraphs, columns, tables and images.
3. **Recognise characters.** It compares shapes against language models and produces candidate words.
4. **Reconstruct the layout.** It assigns positions so the text layer lines up with the image.
5. **Write the text layer.** The recognised text is stored with the PDF.

The quality of each step depends on the input. A clean, straight, high-contrast scan produces better results than a crooked phone photo with shadows.

## What OCR can do

- Make a scanned document searchable.
- Let you select and copy text.
- Add a text layer that screen readers can use, if the document is otherwise accessible.
- Improve the value of archived paperwork.
- Prepare a scan for conversion to Word.

## What OCR cannot do

- **Recover text that is not visible.** A blurred, faded or cropped word cannot be recognised reliably.
- **Read handwriting consistently.** Modern engines can read some handwriting, but results vary widely.
- **Understand complex tables perfectly.** Cells, merged columns and rotated text are common failure points.
- **Fix a bad scan.** It can improve the text layer, but the image remains poor.
- **Guarantee accuracy.** Every OCR result needs review, especially numbers, names and legal text.
- **Replace the original image.** The scan stays as the visible page; OCR adds a layer.

## Language and handwriting

OCR engines use language models. The language of the document affects recognition: accents, character sets and common words all matter. If the tool offers a language choice, select the language that matches the document.

Handwriting is harder than print. A clean form filled in block capitals may work; cursive notes usually need manual correction. Do not rely on OCR for handwritten medical, legal or financial records without a careful review.

The current Benchly Labs OCR workflow is built around English text. If your document is in another language, check the available language options before relying on the result.

## OCR versus conversion

OCR adds text to a PDF. It does not create an editable Word document. If you need to rewrite the content, run OCR first and then convert with [PDF to Word](/workspace/to-word). Read [OCR vs. PDF to Word](/blog/ocr-vs-pdf-to-word) for the difference.

## Step by step

1. Open [OCR PDF](/workspace/ocr) and upload the scanned PDF.
2. Review the inspection result: it shows how many pages need OCR.
3. Choose the language if more than one is available.
4. Run OCR and download the searchable PDF.
5. Open the result, search for a word you know is on the page, and select a sentence.
6. Check numbers, names and dates against the image.

## Common mistakes

- **Assuming a scan is already searchable.** Try selecting text first.
- **Running OCR on a blurry scan and trusting the result.** Review before using it.
- **Using OCR when you need editable text.** OCR adds a text layer; it does not rebuild the document as Word.
- **Ignoring the language.** The wrong language model increases errors.
- **Skipping the review.** OCR errors are easy to miss until a search fails or a number is wrong.
- **Compressing before OCR.** Heavy compression can hurt recognition. OCR first, then compress if needed.

## Frequently asked questions

### Does OCR change how the PDF looks?

No. The visible page stays the same. OCR adds an invisible text layer above the image.

### Can I search a scanned PDF after OCR?

Yes. The recognised text becomes searchable and selectable.

### Is OCR always accurate?

No. Clean printed text is usually good; handwriting, tables and poor scans are less reliable. Review the output.

### Can OCR read handwriting?

Sometimes, but not reliably. Treat handwritten content as requiring manual review.

### Does OCR make the file larger?

It can, because the text layer adds data. The increase is usually modest compared with the image.

## Make the scan useful

OCR turns a picture of a document into something you can search and reuse. Start with the best scan you can, choose the right language, and review the result. Use [OCR PDF](/workspace/ocr) for the text layer and [PDF to Word](/workspace/to-word) if you need to edit the content.

_Last reviewed: 28 November 2026._
