<?php

namespace Database\Seeders;

use App\Enums\ContentStatus;
use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\User;
use App\Services\Content\ArticleCoverGenerator;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class ArticleLibrarySeeder extends Seeder
{
    /** @var list<string> */
    private const FEATURED_SLUGS = [
        'what-is-a-pdf',
        'merge-pdfs-without-losing-quality',
        'make-scanned-pdf-searchable',
    ];

    public function run(): void
    {
        $authorId = User::query()->where('is_admin', true)->orderBy('id')->value('id');

        if (! $authorId) {
            throw new RuntimeException('An administrator is required before seeding the article library.');
        }

        $categories = ContentCategory::query()->get()->keyBy('slug');
        $coverGenerator = app(ArticleCoverGenerator::class);

        Storage::disk('articles')->makeDirectory('covers');

        foreach ($this->articles() as $article) {
            $category = $categories->get($article['category']);

            if (! $category) {
                throw new RuntimeException("Missing category [{$article['category']}] for article [{$article['slug']}].");
            }

            $path = database_path('seeders/articles/'.$article['file']);

            if (! File::exists($path)) {
                throw new RuntimeException("Missing article body [{$path}].");
            }

            $coverPath = 'covers/'.$article['slug'].'.svg';
            $existingImage = Article::query()->where('slug', $article['slug'])->value('featured_image');
            $featuredImage = $existingImage;

            if ($existingImage === null || $existingImage === $coverPath) {
                Storage::disk('articles')->put(
                    $coverPath,
                    $coverGenerator->render($article['title'], $category->name, $category->slug, $article['slug']),
                );
                $featuredImage = $coverPath;
            }

            Article::query()->updateOrCreate(
                ['slug' => $article['slug']],
                [
                    'author_id' => $authorId,
                    'category_id' => $category->getKey(),
                    'title' => $article['title'],
                    'excerpt' => $article['excerpt'],
                    'body' => File::get($path),
                    'status' => ContentStatus::Published,
                    'seo_title' => $article['seo_title'],
                    'seo_description' => $article['seo_description'],
                    'canonical_url' => null,
                    'featured' => in_array($article['slug'], self::FEATURED_SLUGS, true),
                    'featured_image' => $featuredImage,
                    'published_at' => CarbonImmutable::parse($article['published_at']),
                    'scheduled_at' => null,
                ],
            );
        }
    }

    /**
     * @return list<array{slug: string, category: string, title: string, excerpt: string, seo_title: string, seo_description: string, published_at: string, file: string}>
     */
    private function articles(): array
    {
        return [
            [
                'slug' => 'what-is-a-pdf',
                'category' => 'pdf-basics',
                'title' => 'What Is a PDF? A Plain-Language Guide to the Format',
                'excerpt' => 'A PDF keeps a document layout the same on almost any device. Here is what the format does, what it does not do, and when to use it.',
                'seo_title' => 'What Is a PDF? A Plain-Language Guide | Benchly Labs',
                'seo_description' => 'Learn what a PDF is, why it keeps layouts consistent, what is inside the file, and when to use a PDF instead of Word or an image.',
                'published_at' => '2026-09-01 09:00:00',
                'file' => 'pdf-basics/what-is-a-pdf.md',
            ],
            [
                'slug' => 'pdf-vs-word-vs-jpg',
                'category' => 'pdf-basics',
                'title' => 'PDF vs. Word vs. JPG: Which Format Should You Use?',
                'excerpt' => 'The right format depends on whether you need editing, fixed layout or images. Compare PDF, Word and JPG for common document tasks.',
                'seo_title' => 'PDF vs. Word vs. JPG: Which Format Should You Use? | Benchly Labs',
                'seo_description' => 'Compare PDF, Word and JPG by editing, layout, sharing, file size and searchability, and choose the right format for the task in front of you.',
                'published_at' => '2026-09-04 09:00:00',
                'file' => 'pdf-basics/pdf-vs-word-vs-jpg.md',
            ],
            [
                'slug' => 'pdf-page-sizes',
                'category' => 'pdf-basics',
                'title' => 'PDF Page Sizes Explained: A4, Letter, Legal and When They Matter',
                'excerpt' => 'A4, Letter and Legal are not interchangeable. Learn the dimensions, where each size is used, and how page size affects printing and sharing.',
                'seo_title' => 'PDF Page Sizes Explained: A4, Letter, Legal | Benchly Labs',
                'seo_description' => 'Understand A4, Letter, Legal and other PDF page sizes, including dimensions in millimetres and inches, and when each size matters.',
                'published_at' => '2026-09-07 09:00:00',
                'file' => 'pdf-basics/pdf-page-sizes.md',
            ],
            [
                'slug' => 'how-pdf-compression-works',
                'category' => 'pdf-basics',
                'title' => 'How PDF Compression Works (and What You Lose)',
                'excerpt' => 'Compression can shrink a PDF dramatically, but the result depends on what is inside the file. Learn what balanced, strong and maximum compression change.',
                'seo_title' => 'How PDF Compression Works (and What You Lose) | Benchly Labs',
                'seo_description' => 'See how PDF compression reduces file size, which parts of a PDF are affected, and how to choose a compression level without ruining readability.',
                'published_at' => '2026-09-10 09:00:00',
                'file' => 'pdf-basics/how-pdf-compression-works.md',
            ],
            [
                'slug' => 'pdf-security-basics',
                'category' => 'pdf-basics',
                'title' => 'PDF Security Basics: Passwords, Permissions and Encryption',
                'excerpt' => 'A password is only one part of PDF security. Learn the difference between opening passwords, permission restrictions and encryption.',
                'seo_title' => 'PDF Security Basics: Passwords, Permissions, Encryption | Benchly Labs',
                'seo_description' => 'Understand PDF passwords, permission restrictions and encryption, plus the practical limits of each control when you share a document.',
                'published_at' => '2026-09-13 09:00:00',
                'file' => 'pdf-basics/pdf-security-basics.md',
            ],
            [
                'slug' => 'merge-pdfs-without-losing-quality',
                'category' => 'organize-merge',
                'title' => 'How to Merge PDFs Without Losing Quality',
                'excerpt' => 'Merging should not turn text into screenshots or change page sizes. Follow these steps to combine PDFs while keeping the original content intact.',
                'seo_title' => 'How to Merge PDFs Without Losing Quality | Benchly Labs',
                'seo_description' => 'Learn how to merge multiple PDFs into one document without rasterizing pages, losing text, or changing page sizes and orientation.',
                'published_at' => '2026-09-16 09:00:00',
                'file' => 'organize-merge/merge-pdfs-without-losing-quality.md',
            ],
            [
                'slug' => 'split-pdf-into-separate-files',
                'category' => 'organize-merge',
                'title' => 'How to Split a PDF into Separate Files',
                'excerpt' => 'Split a PDF by page ranges, individual pages or selected sections. Choose the right split mode and avoid duplicating or losing pages.',
                'seo_title' => 'How to Split a PDF into Separate Files | Benchly Labs',
                'seo_description' => 'Split a PDF into separate files by page range or single pages, check the output order, and avoid common page-selection mistakes.',
                'published_at' => '2026-09-19 09:00:00',
                'file' => 'organize-merge/split-pdf-into-separate-files.md',
            ],
            [
                'slug' => 'extract-vs-delete-pdf-pages',
                'category' => 'organize-merge',
                'title' => 'Extract vs. Delete PDF Pages: Which Do You Need?',
                'excerpt' => 'Extract keeps selected pages in a new file. Delete removes them from a copy. The difference matters when you need to preserve the original.',
                'seo_title' => 'Extract vs. Delete PDF Pages: Which Do You Need? | Benchly Labs',
                'seo_description' => 'Compare extracting and deleting PDF pages, see when each tool is the right choice, and learn how to keep the original document unchanged.',
                'published_at' => '2026-09-22 09:00:00',
                'file' => 'organize-merge/extract-vs-delete-pdf-pages.md',
            ],
            [
                'slug' => 'combine-scanned-documents-into-one-pdf',
                'category' => 'organize-merge',
                'title' => 'How to Combine Scanned Documents into One PDF',
                'excerpt' => 'Scanned paperwork often arrives as separate files or images. Learn how to combine it into one tidy PDF without losing legibility.',
                'seo_title' => 'How to Combine Scanned Documents into One PDF | Benchly Labs',
                'seo_description' => 'Combine scanned PDFs and JPG images into one document, keep the right order, and decide whether OCR is needed before or after merging.',
                'published_at' => '2026-09-25 09:00:00',
                'file' => 'organize-merge/combine-scanned-documents-into-one-pdf.md',
            ],
            [
                'slug' => 'reorder-rotate-rebuild-pdf',
                'category' => 'organize-merge',
                'title' => 'How to Reorder, Rotate and Rebuild a Messy PDF',
                'excerpt' => 'Wrong page order, sideways scans and pages that do not belong: use a simple sequence to rebuild the document correctly.',
                'seo_title' => 'How to Reorder, Rotate and Rebuild a Messy PDF | Benchly Labs',
                'seo_description' => 'Fix a messy PDF by rotating pages, deleting or extracting sections, and merging the result in the right order.',
                'published_at' => '2026-09-28 09:00:00',
                'file' => 'organize-merge/reorder-rotate-rebuild-pdf.md',
            ],
            [
                'slug' => 'compress-pdf-for-email',
                'category' => 'compress-convert',
                'title' => 'How to Compress a PDF for Email and Upload Limits',
                'excerpt' => 'Most email and portal limits are solved by compression, but not every PDF shrinks the same way. Learn what to try first and what to check.',
                'seo_title' => 'How to Compress a PDF for Email and Upload Limits | Benchly Labs',
                'seo_description' => 'Compress a PDF to fit an email or upload limit, choose the right compression level, and check readability before sending.',
                'published_at' => '2026-10-01 09:00:00',
                'file' => 'compress-convert/compress-pdf-for-email.md',
            ],
            [
                'slug' => 'pdf-to-word-when-it-works',
                'category' => 'compress-convert',
                'title' => "PDF to Word: When Conversion Works and When It Doesn't",
                'excerpt' => 'Native PDFs convert well. Scans and complex layouts need more care. Learn what PDF to Word can preserve and when OCR is required.',
                'seo_title' => "PDF to Word: When Conversion Works and When It Doesn't | Benchly Labs",
                'seo_description' => 'Learn when PDF to Word conversion preserves text and layout, when OCR is needed, and what to check in the converted DOCX.',
                'published_at' => '2026-10-04 09:00:00',
                'file' => 'compress-convert/pdf-to-word-when-it-works.md',
            ],
            [
                'slug' => 'pdf-to-jpg-vs-jpg-to-pdf',
                'category' => 'compress-convert',
                'title' => 'PDF to JPG vs. JPG to PDF: Choosing the Right Direction',
                'excerpt' => 'One turns pages into images; the other turns images into a document. Choose the direction that matches what you need to do next.',
                'seo_title' => 'PDF to JPG vs. JPG to PDF: Choosing the Right Direction | Benchly Labs',
                'seo_description' => 'Compare PDF to JPG and JPG to PDF, including quality, searchability, file size and the tasks each conversion is best for.',
                'published_at' => '2026-10-07 09:00:00',
                'file' => 'compress-convert/pdf-to-jpg-vs-jpg-to-pdf.md',
            ],
            [
                'slug' => 'word-to-pdf-without-breaking-layout',
                'category' => 'compress-convert',
                'title' => 'Word to PDF Without Breaking Layout, Fonts or Images',
                'excerpt' => 'A Word file can look perfect on your screen and different in the PDF. Learn how fonts, margins and images affect the conversion.',
                'seo_title' => 'Word to PDF Without Breaking Layout, Fonts or Images | Benchly Labs',
                'seo_description' => 'Convert DOCX to PDF while keeping fonts, margins, images and page breaks intact, and know what to check before sharing.',
                'published_at' => '2026-10-10 09:00:00',
                'file' => 'compress-convert/word-to-pdf-without-breaking-layout.md',
            ],
            [
                'slug' => 'why-converted-pdfs-look-different',
                'category' => 'compress-convert',
                'title' => 'Why Your Converted PDF Looks Different (and How to Fix It)',
                'excerpt' => 'Missing fonts, shifted tables and blurry images are common conversion problems. Learn the cause and the practical fix for each.',
                'seo_title' => 'Why Your Converted PDF Looks Different (and How to Fix It) | Benchly Labs',
                'seo_description' => 'Diagnose common PDF conversion problems such as missing fonts, shifted layouts, blurry images and broken tables, with practical fixes.',
                'published_at' => '2026-10-13 09:00:00',
                'file' => 'compress-convert/why-converted-pdfs-look-different.md',
            ],
            [
                'slug' => 'add-page-numbers-to-pdf',
                'category' => 'edit-secure',
                'title' => 'How to Add Page Numbers to a PDF',
                'excerpt' => 'Page numbers make long documents easier to navigate and reference. Learn how to choose the pages, position, format and starting number.',
                'seo_title' => 'How to Add Page Numbers to a PDF | Benchly Labs',
                'seo_description' => 'Add page numbers to a PDF with control over page range, position, format and starting number, and check the result before sharing.',
                'published_at' => '2026-10-16 09:00:00',
                'file' => 'edit-secure/add-page-numbers-to-pdf.md',
            ],
            [
                'slug' => 'watermark-pdf-without-covering-content',
                'category' => 'edit-secure',
                'title' => 'How to Watermark a PDF Without Covering the Content',
                'excerpt' => 'A watermark should mark the document, not hide it. Learn how position, size, opacity and rotation affect readability.',
                'seo_title' => 'How to Watermark a PDF Without Covering Content | Benchly Labs',
                'seo_description' => 'Add a readable text watermark to a PDF with the right position, size, rotation and opacity, without covering important content.',
                'published_at' => '2026-10-19 09:00:00',
                'file' => 'edit-secure/watermark-pdf-without-covering-content.md',
            ],
            [
                'slug' => 'password-protect-and-share-pdf',
                'category' => 'edit-secure',
                'title' => 'How to Password-Protect a PDF and Share It Safely',
                'excerpt' => 'A password protects the file, but the sharing method matters too. Learn how to choose a password and send it separately.',
                'seo_title' => 'How to Password-Protect a PDF and Share It Safely | Benchly Labs',
                'seo_description' => 'Password-protect a PDF, choose a strong password, and share the file and password through separate channels.',
                'published_at' => '2026-10-22 09:00:00',
                'file' => 'edit-secure/password-protect-and-share-pdf.md',
            ],
            [
                'slug' => 'remove-pdf-password-you-own',
                'category' => 'edit-secure',
                'title' => 'How to Remove a PDF Password You Own',
                'excerpt' => 'If you know the password, you can remove it and create an unprotected copy. Learn when that is appropriate and what to check.',
                'seo_title' => 'How to Remove a PDF Password You Own | Benchly Labs',
                'seo_description' => 'Remove a password from a PDF you own when you know the password, and understand the legal and security limits of unlocking.',
                'published_at' => '2026-10-25 09:00:00',
                'file' => 'edit-secure/remove-pdf-password-you-own.md',
            ],
            [
                'slug' => 'create-pdf-from-scratch',
                'category' => 'edit-secure',
                'title' => 'How to Create a PDF from Scratch: Layout, Text and Images',
                'excerpt' => 'A blank PDF can be a simple form, a one-page notice or a multi-page document. Learn a practical layout workflow.',
                'seo_title' => 'How to Create a PDF from Scratch: Layout, Text and Images | Benchly Labs',
                'seo_description' => 'Create a PDF from scratch with pages, text, shapes and images, and learn how to keep the layout readable on screen and in print.',
                'published_at' => '2026-10-28 09:00:00',
                'file' => 'edit-secure/create-pdf-from-scratch.md',
            ],
            [
                'slug' => 'what-is-ocr',
                'category' => 'ocr-scans',
                'title' => 'What Is OCR? How Scanned PDFs Become Searchable',
                'excerpt' => 'OCR turns pictures of text into selectable characters. Learn what it does, what it cannot do, and why scan quality matters.',
                'seo_title' => 'What Is OCR? How Scanned PDFs Become Searchable | Benchly Labs',
                'seo_description' => 'Learn how optical character recognition works, why scanned PDFs need OCR, and what affects accuracy and searchability.',
                'published_at' => '2026-11-01 09:00:00',
                'file' => 'ocr-scans/what-is-ocr.md',
            ],
            [
                'slug' => 'make-scanned-pdf-searchable',
                'category' => 'ocr-scans',
                'title' => 'How to Make a Scanned PDF Searchable',
                'excerpt' => 'A scanned PDF is an image until OCR adds a text layer. Follow these steps to make it searchable, selectable and easier to reuse.',
                'seo_title' => 'How to Make a Scanned PDF Searchable | Benchly Labs',
                'seo_description' => 'Make a scanned PDF searchable with OCR, choose the right language, and review the text layer before relying on it.',
                'published_at' => '2026-11-05 09:00:00',
                'file' => 'ocr-scans/make-scanned-pdf-searchable.md',
            ],
            [
                'slug' => 'ocr-vs-pdf-to-word',
                'category' => 'ocr-scans',
                'title' => 'OCR vs. PDF to Word: Which One Do You Need?',
                'excerpt' => 'OCR adds searchable text. PDF to Word creates an editable document. Some files need both, in a specific order.',
                'seo_title' => 'OCR vs. PDF to Word: Which One Do You Need? | Benchly Labs',
                'seo_description' => 'Compare OCR and PDF to Word, see which one to use for scans, native PDFs and mixed documents, and when to combine them.',
                'published_at' => '2026-11-09 09:00:00',
                'file' => 'ocr-scans/ocr-vs-pdf-to-word.md',
            ],
            [
                'slug' => 'improve-scan-quality-before-ocr',
                'category' => 'ocr-scans',
                'title' => 'How to Improve Scan Quality Before OCR',
                'excerpt' => 'OCR is only as good as the image it reads. Learn how resolution, contrast, skew and background affect recognition.',
                'seo_title' => 'How to Improve Scan Quality Before OCR | Benchly Labs',
                'seo_description' => 'Improve scan quality before OCR by fixing resolution, contrast, rotation and background, and learn when rescanning is the better choice.',
                'published_at' => '2026-11-13 09:00:00',
                'file' => 'ocr-scans/improve-scan-quality-before-ocr.md',
            ],
            [
                'slug' => 'why-ocr-makes-mistakes',
                'category' => 'ocr-scans',
                'title' => 'Why OCR Makes Mistakes (and How to Review the Text)',
                'excerpt' => 'OCR can confuse similar characters, break words and misread tables. Learn why errors happen and how to review the output efficiently.',
                'seo_title' => 'Why OCR Makes Mistakes (and How to Review the Text) | Benchly Labs',
                'seo_description' => 'Understand common OCR errors, why they happen, and how to review searchable PDFs and converted documents before relying on them.',
                'published_at' => '2026-11-17 09:00:00',
                'file' => 'ocr-scans/why-ocr-makes-mistakes.md',
            ],
        ];
    }
}
