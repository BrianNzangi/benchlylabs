<?php

namespace Database\Seeders;

use App\Enums\ContentStatus;
use App\Models\Page;
use Illuminate\Database\Seeder;

class GuidePageSeeder extends Seeder
{
    public function run(): void
    {
        $page = Page::query()->firstOrNew(['slug' => 'choose-the-right-pdf-tool']);

        $page->fill([
            'title' => 'Which free PDF tool do I need?',
            'excerpt' => 'Match the PDF task in front of you to the right free tool, from merging and compressing to OCR and password protection.',
            'seo_title' => 'Which Free PDF Tool Do I Need? | Benchly Labs',
            'seo_description' => 'Use this guide to pick the right free PDF tool for merging, splitting, compressing, converting, OCR, page numbers, watermarks and passwords.',
            'status' => ContentStatus::Published,
            'published_at' => $page->published_at ?? now(),
            'body' => <<<'MARKDOWN'
_Use this guide to match the task in front of you to the right Benchly Labs tool. Every tool is free, works in a modern browser, and needs no account._

## Start with the task

| If you need to... | Use |
| --- | --- |
| Combine several PDFs into one document | [Merge PDF](/workspace/merge) |
| Make a PDF smaller for an email or upload limit | [Compress PDF](/workspace/compress) |
| Keep only some pages | [Extract PDF Pages](/workspace/extract-pages) |
| Remove pages you do not need | [Delete PDF Pages](/workspace/delete-pages) |
| Split one PDF into separate files | [Split PDF](/workspace/split) |
| Turn PDF pages into images | [PDF to JPG](/workspace/to-jpg) |
| Turn JPG images into a PDF | [JPG to PDF](/workspace/from-jpg) |
| Edit the text in a PDF | [PDF to Word](/workspace/to-word) |
| Turn a Word document into a PDF | [Word to PDF](/workspace/from-word) |
| Make a scan searchable | [OCR PDF](/workspace/ocr) |
| Add a password | [Protect PDF](/workspace/protect) |
| Remove a password you know | [Unlock PDF](/workspace/unlock) |
| Add page numbers | [Add Page Numbers](/workspace/page-numbers) |
| Add a text watermark | [Watermark PDF](/workspace/watermark) |
| Build a new document | [Create PDF](/workspace/create) |
| Correct sideways pages | [Rotate PDF](/workspace/rotate) |

## Combine or reorganise pages

Use [Merge PDF](/workspace/merge) when the job is "put these documents together". The order of the file cards becomes the order of the merged PDF, and page sizes are preserved.

Use [Extract PDF Pages](/workspace/extract-pages) when you want to keep selected pages in a new file, [Delete PDF Pages](/workspace/delete-pages) when you want to remove pages from a copy, and [Split PDF](/workspace/split) when one document should become several files.

If a page is sideways, [Rotate PDF](/workspace/rotate) fixes the orientation before you merge or share the file.

## Reduce the file size

[Compress PDF](/workspace/compress) is the right starting point when a portal or email rejects a file for being too large. It offers balanced, strong and maximum compression. Balanced keeps good quality; the stronger levels reduce image quality further for a smaller result.

Compression never changes the file on your device. You receive a new PDF and can compare the sizes before deciding which version to send.

## Change the format

Choose [PDF to Word](/workspace/to-word) when you need editable text, [PDF to JPG](/workspace/to-jpg) when you need images of each page, and [Word to PDF](/workspace/from-word) when a DOCX needs to become a fixed-layout document.

For images, [JPG to PDF](/workspace/from-jpg) combines one or more JPG files into a single PDF, keeping the original image quality.

## Work with scans

A scanned PDF often contains a picture of text instead of selectable text. [OCR PDF](/workspace/ocr) adds a searchable text layer so you can select, copy and search the words.

OCR is not the same as editing. If you need to rewrite the text, run OCR first and then convert the result with [PDF to Word](/workspace/to-word).

## Secure or mark a document

Use [Protect PDF](/workspace/protect) to add a password, and [Unlock PDF](/workspace/unlock) to remove a password when you know it. Unlocking a file you do not own is not permitted.

[Add Page Numbers](/workspace/page-numbers) numbers the pages you choose, and [Watermark PDF](/workspace/watermark) adds a text mark such as "Draft" or "Confidential" with controlled placement and opacity.

## Start from a blank page

[Create PDF](/workspace/create) builds a new document from scratch. Add text, shapes, images, highlights and multiple pages, then download the finished PDF. Nothing is uploaded while you edit; the document is sent only when you create the PDF.

## Frequently asked questions

### Is Benchly Labs free?

Yes. The PDF tools are free to use at the time of writing and do not require an account.

### Do I need to install anything?

No. The tools run in a modern web browser. Some tools work on your device; others use private temporary storage for processing and remove files automatically.

### Which tool should I use for a scanned contract?

Start with [OCR PDF](/workspace/ocr) to make the scan searchable. If you need to edit the wording, convert the searchable PDF with [PDF to Word](/workspace/to-word).

### Can I combine different page sizes?

Yes. [Merge PDF](/workspace/merge) keeps each page's original size and orientation. A merged file can contain A4, Letter, portrait and landscape pages together.

_Last reviewed: 28 November 2026._
MARKDOWN,
        ]);

        $page->save();
    }
}
