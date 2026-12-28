OCR is useful precisely because it makes guesses. It looks at shapes, compares them with language patterns and produces the most likely characters. Most of the time the guess is right. Sometimes it is wrong, and the wrong text can be harder to notice than a blank page because it looks plausible.

This guide explains why OCR errors happen and how to review the output efficiently.

## Why errors happen

### The image is not clear enough

Low resolution, blur, shadows, skew and compression artefacts all reduce the information available to the engine. A thin `l` and a `1` can look almost identical at 150 dpi. At 300 dpi, the difference is clearer.

### Characters look alike

Some character pairs are inherently ambiguous:

- `0` (zero) and `O` (letter O)
- `1` (one), `l` (lowercase L) and `I` (uppercase i)
- `5` (five) and `S`
- `rn` and `m`
- `cl` and `d`
- `vv` and `w`

The surrounding word usually resolves the ambiguity. In numbers, codes and names, there may be no context to help.

### The language model is wrong

OCR uses a language model to choose likely words. If the document is in a language the engine does not expect, or contains many technical terms, the model may prefer the wrong word. Select the correct language when the tool offers it.

### The layout is complex

Tables, columns, footnotes, sidebars and text boxes force the engine to decide the reading order. A two-column page may be read across the columns instead of down each one. A table may lose its cell boundaries.

### The content is handwritten

Handwriting varies enormously. Print handwriting in block capitals may work; cursive, signatures and medical notes usually need manual review.

### The document uses unusual symbols

Mathematical notation, currency symbols, legal citations and diacritics are common failure points. The engine may substitute a similar character or drop the symbol.

## What the errors look like

- **Character substitutions:** `1` becomes `l`, `0` becomes `O`.
- **Word merges:** two words become one, or one word splits into two.
- **Missing punctuation:** commas, periods and hyphens disappear.
- **Wrong reading order:** columns interleave; table rows merge.
- **Dropped lines:** faint text is skipped entirely.
- **Repeated text:** headers or footers are recognised more than once.
- **Garbled numbers:** amounts, dates and account numbers change.

## How to review efficiently

You do not need to read every word. Focus on the content where an error matters:

1. **Search for numbers.** Amounts, dates, phone numbers, account numbers and reference codes.
2. **Search for names.** People, companies and places.
3. **Check the first and last page.** Covers and signatures are often poorly recognised.
4. **Check tables.** Compare row and column boundaries with the image.
5. **Check the reading order.** Select a paragraph and read it in sequence.
6. **Run a spellcheck** on an extracted copy if the text will be reused.
7. **Compare a sample of pages** with the original image.

A practical trick: search for a distinctive value on each page, such as an invoice number or a date. If the search finds the right place and the highlighted text matches the image, the page is probably in good shape.

## When accuracy is critical

For legal, medical, financial or safety-related documents, treat OCR as a draft. Have a person compare the text with the image, especially for:

- Amounts and totals.
- Dates and deadlines.
- Names and identifiers.
- Dosages, measurements and units.
- Clauses and conditions.
- Signatures and handwritten notes.

Do not rely on a search result alone to prove that a document says something. Open the page and read the relevant passage.

## Fixing errors

- **Rescan at a higher resolution** if the image is the problem.
- **Rotate and crop** if the page is skewed or has a noisy border.
- **Choose the right language** if the model is mismatched.
- **Correct the text in an editable copy** if you need a clean document. Convert with [PDF to Word](/workspace/to-word), fix the text and export again.
- **Do not OCR an already searchable PDF** in the hope of improving it. It may add a second, conflicting text layer.

## Common mistakes

- **Trusting OCR because the page looks right.** The visible image can be perfect while the text layer is wrong.
- **Skipping numbers.** They are the highest-risk content and the hardest to spot.
- **Ignoring table structure.** A merged cell can change the meaning of a row.
- **Using OCR output as legal evidence without review.** Always verify against the image.
- **Re-running OCR on a searchable PDF.** Check for an existing text layer first.

## Frequently asked questions

### Is OCR ever 100% accurate?

No. Clean printed text can be very accurate, but no engine guarantees perfection. Review the content that matters.

### Why does OCR turn 1 into l?

The shapes are similar, especially at low resolution. The language model uses context to choose, and numbers often lack context.

### Can I improve OCR by scanning at a higher resolution?

Often yes, up to a point. 300 dpi is a good default; 400–600 dpi can help with small print. Beyond that, the benefits diminish.

### Does OCR handle tables?

It can recognise table text, but cell boundaries and reading order are often imperfect. Check tables carefully.

### Can I edit the text after OCR?

OCR adds a text layer; it does not make the PDF fully editable. Convert to Word if you need to rewrite the content.

## Review the text that matters

OCR saves time, but it is not a proofreader. Improve the scan, choose the right language, and review names, numbers, tables and signatures against the image. Use [OCR PDF](/workspace/ocr) for the text layer and [PDF to Word](/workspace/to-word) when you need to correct the content.

_Last reviewed: 28 November 2026._
