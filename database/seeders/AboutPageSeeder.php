<?php

namespace Database\Seeders;

use App\Enums\ContentStatus;
use App\Models\Page;
use Illuminate\Database\Seeder;

class AboutPageSeeder extends Seeder
{
    public function run(): void
    {
        $page = Page::query()->firstOrNew(['slug' => 'about']);

        $page->fill([
            'title' => 'About Benchly Labs',
            'excerpt' => 'Who builds Benchly Labs, what the free PDF and document tools do, and how the site is designed.',
            'seo_title' => 'About Benchly Labs | Free PDF & Document Tools',
            'seo_description' => 'Learn who builds Benchly Labs, what the free PDF and document tools do, and how the site is designed for everyday work.',
            'status' => ContentStatus::Published,
            'published_at' => $page->published_at ?? now(),
            'body' => <<<'MARKDOWN'
_Benchly Labs builds free, browser-based PDF and document tools for everyday work._

## What we do

Benchly Labs is an independent workspace for common PDF and document tasks. You can merge, split, compress, convert, rotate, number, watermark, protect, unlock, OCR and create PDF files, or generate invoices, receipts and quotations without installing software or creating an account.

Every tool is designed around a single job. Its page explains what the tool changes, which files it accepts, the current limits, and what to do when something does not fit.

## Who it is for

The tools are for freelancers, small businesses, students, administrators and everyday users who need to finish a document task quickly: preparing a job application, combining signed contracts, shrinking a file to fit an email limit, making a scan searchable, creating an invoice or quotation, or tidying up pages before sending a report.

You do not need an account, a subscription, or an email address to use the tools.

## How the site works

1. Choose a tool, browse the workspace by task, or drop a file on the home page to see which tools accept it.
2. Review the limits and what the tool changes before you start.
3. Add your file or document details, run the tool, and download the result.

Some tools work on your device. Others use private temporary storage for processing and remove files automatically. Each tool page explains its handling before you begin.

## What we believe

- A tool should explain itself before it asks for a file.
- The free version should be genuinely usable, not a demo of a paid one.
- Results should be predictable, and failures should say what went wrong.
- Guidance should be written in plain language, not marketing filler.

_Last reviewed: 29 December 2026._
MARKDOWN,
        ]);

        $page->save();
    }
}
