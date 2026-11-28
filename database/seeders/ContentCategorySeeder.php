<?php

namespace Database\Seeders;

use App\Models\ContentCategory;
use Illuminate\Database\Seeder;

class ContentCategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'PDF Basics',
                'slug' => 'pdf-basics',
                'description' => 'Plain-language explanations of the PDF format, page sizes, quality, compression and security.',
            ],
            [
                'name' => 'Organize & Merge',
                'slug' => 'organize-merge',
                'description' => 'Guides for combining, splitting, extracting, deleting and reordering PDF pages.',
            ],
            [
                'name' => 'Compress & Convert',
                'slug' => 'compress-convert',
                'description' => 'How to reduce PDF size and convert between PDF, Word and image formats without surprises.',
            ],
            [
                'name' => 'Edit & Secure',
                'slug' => 'edit-secure',
                'description' => 'Page numbers, watermarks, passwords, permissions and creating PDFs from scratch.',
            ],
            [
                'name' => 'OCR & Scans',
                'slug' => 'ocr-scans',
                'description' => 'Making scanned documents searchable and getting better results from OCR.',
            ],
        ];

        foreach ($categories as $category) {
            ContentCategory::query()->updateOrCreate(
                ['slug' => $category['slug']],
                $category,
            );
        }

        ContentCategory::query()
            ->where('slug', 'ds')
            ->whereDoesntHave('articles')
            ->delete();
    }
}
