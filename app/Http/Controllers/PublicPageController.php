<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\Page;
use App\Services\Advertising\AdvertisementResolver;
use App\Support\Seo\SeoData;
use App\Support\Tools\FileActionResolver;
use App\Support\Tools\Tool;
use App\Support\Tools\ToolCategory;
use App\Support\Tools\ToolRegistry;
use Illuminate\Http\Response;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

final class PublicPageController extends Controller
{
    public function __construct(
        private readonly ToolRegistry $tools,
        private readonly FileActionResolver $fileActions,
        private readonly AdvertisementResolver $advertisements,
    ) {}

    public function home(): InertiaResponse
    {
        return Inertia::render('home', [
            'fileActionManifest' => $this->fileActions->manifest(),
            'toolGroups' => $this->toolGroups(ToolCategory::Pdf, featuredOnly: true),
            'ads' => $this->advertisements->payload(),
            'seo' => $this->seo(
                'Free PDF Tools | Benchly Labs',
                'Merge, split, compress, convert, edit and secure PDF files online. Drop a PDF, JPG or Word file to see every tool that can handle it.',
                '/',
            ),
        ]);
    }

    public function pdf(): InertiaResponse
    {
        return $this->categoryPage(ToolCategory::Pdf);
    }

    public function tool(string $slug): InertiaResponse
    {
        $tool = $this->tools->findPublicBySlug(ToolCategory::Pdf, $slug);
        abort_unless($tool, 404);

        $props = ['tool' => $tool, 'relatedTools' => $this->tools->related($tool), 'fileActionManifest' => $this->fileActions->manifest(), 'seo' => $this->seo($tool->seoTitle ?? $tool->name.' | Benchly Labs', $tool->seoDescription ?? $tool->description, $tool->route()), 'ads' => $this->advertisements->payload()];

        if ($slug === 'merge') {
            $props['limits'] = [
                'minFiles' => 2,
                'maxFiles' => config('tools.max_files_per_operation'),
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'maxOperationSizeBytes' => config('tools.max_operation_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/merge', $props);
        }

        if ($slug === 'split') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'maxOutputs' => config('pdf.split.max_outputs'),
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/split', $props);
        }

        if ($slug === 'compress') {
            $props['limits'] = ['maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024, 'maxPages' => config('pdf.compressor.max_pages'), 'ttlMinutes' => config('tools.temporary_file_ttl_minutes')];

            return Inertia::render('tools/pdf/compress', $props);
        }

        if ($slug === 'rotate') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/rotate', $props);
        }

        if ($slug === 'delete-pages') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/delete-pages', $props);
        }

        if ($slug === 'extract-pages') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/extract-pages', $props);
        }

        if ($slug === 'protect') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/protect', $props);
        }

        if ($slug === 'unlock') {
            $props['limits'] = ['maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024, 'ttlMinutes' => config('tools.temporary_file_ttl_minutes')];

            return Inertia::render('tools/pdf/unlock', $props);
        }

        if ($slug === 'to-jpg') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'maxRenderPages' => config('pdf.renderer.max_pages'),
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/to-jpg', $props);
        }

        if ($slug === 'from-jpg') {
            $props['limits'] = [
                'maxImages' => config('pdf.jpg_to_pdf.max_images'),
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'maxOperationSizeBytes' => config('tools.max_operation_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/from-jpg', $props);
        }

        if ($slug === 'ocr') {
            $props['limits'] = ['maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024, 'maxPages' => config('pdf.ocr.max_pages'), 'ttlMinutes' => config('tools.temporary_file_ttl_minutes')];

            return Inertia::render('tools/pdf/ocr', $props);
        }

        if ($slug === 'to-word') {
            $props['limits'] = ['maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024, 'maxPages' => config('pdf.to_word.max_pages'), 'ttlMinutes' => config('tools.temporary_file_ttl_minutes')];

            return Inertia::render('tools/pdf/to-word', $props);
        }

        if ($slug === 'from-word') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/from-word', $props);
        }

        if ($slug === 'page-numbers') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
                'fontSizes' => [8, 10, 12, 14, 16],
            ];

            return Inertia::render('tools/pdf/page-numbers', $props);
        }

        if ($slug === 'watermark') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('tools.max_upload_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
                'maxTextLength' => config('pdf.watermark.max_text_length'),
                'fontSizes' => [24, 36, 48, 60, 72],
                'opacityValues' => [0.15, 0.25, 0.4, 0.6, 0.8],
            ];

            return Inertia::render('tools/pdf/watermark', $props);
        }

        if ($slug === 'create') {
            $props['limits'] = [
                'maxPages' => config('pdf.create.max_pages'),
                'maxElementsPerPage' => config('pdf.create.max_elements_per_page'),
                'maxElements' => config('pdf.create.max_elements'),
                'maxTextLength' => config('pdf.create.max_text_length'),
                'maxImages' => config('pdf.create.max_images'),
                'maxImageSizeBytes' => config('pdf.create.max_image_size_mb') * 1024 * 1024,
                'maxImagePixels' => config('pdf.create.max_image_pixels'),
                'maxPayloadBytes' => config('pdf.create.max_payload_bytes'),
                'maxNameLength' => config('pdf.create.max_name_length'),
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
                'pageSizes' => collect(config('pdf.create.page_sizes'))->map(fn (array $size, string $id): array => ['id' => $id, 'label' => $size['label'], 'width' => $size['width'], 'height' => $size['height']])->values()->all(),
                'fonts' => array_keys(config('pdf.create.font_families')),
                'fontSizes' => config('pdf.create.font_sizes'),
                'colors' => config('pdf.create.colors'),
                'highlightColor' => config('pdf.create.highlight_color'),
                'blackoutColor' => config('pdf.create.blackout_color'),
            ];

            return Inertia::render('tools/pdf/create', $props);
        }

        return Inertia::render('tools/show', $props);
    }

    public function sitemap(): Response
    {
        $urls = collect(['/', '/pdf', '/contact'])
            ->merge($this->tools->enabled()->map->route())
            ->merge(Article::public()->pluck('slug')->map(fn (string $slug): string => '/blog/'.$slug))
            ->merge(Page::public()->pluck('slug')->map(fn (string $slug): string => '/pages/'.$slug));

        return response()->view('sitemap', ['urls' => $urls], 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public function robots(): Response
    {
        return response("User-agent: *\nAllow: /\nDisallow: /storage/\nDisallow: /vendor/\nSitemap: ".url('/sitemap.xml')."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    private function seo(string $title, string $description, string $path, string $robots = 'index, follow'): array
    {
        return (new SeoData($title, $description, url($path), $robots))->toArray();
    }

    private function categoryPage(ToolCategory $category): InertiaResponse
    {
        $metadata = $this->categoryMetadata($category);

        return Inertia::render('tools/category', [
            'category' => [
                'id' => $category->value,
                'name' => $metadata['name'],
                'description' => $metadata['description'],
                'route' => '/'.$category->value,
                'toolCount' => $this->tools->byCategory($category)->count(),
                'privacy' => $metadata['privacy'],
                'supportingTitle' => $metadata['supportingTitle'],
                'supportingDescription' => $metadata['supportingDescription'],
            ],
            'groups' => $this->toolGroups($category),
            'ads' => $this->advertisements->payload(),
            'seo' => $this->seo($metadata['seoTitle'], $metadata['description'], '/'.$category->value),
        ]);
    }

    /** @return list<array{id: string, name: string, tools: list<array{id: string, name: string, route: string, shortDescription: string, icon: string}>}> */
    private function toolGroups(ToolCategory $category, bool $featuredOnly = false): array
    {
        $groups = $featuredOnly ? $this->tools->featuredGroups($category) : $this->tools->catalogGroups($category);

        return $groups
            ->map(fn (array $group): array => [
                'id' => $group['id'],
                'name' => $group['name'],
                'tools' => $group['tools']->map(fn (Tool $tool): array => [
                    'id' => $tool->id,
                    'name' => $tool->name,
                    'route' => $tool->route(),
                    'shortDescription' => $tool->shortDescription,
                    'icon' => $tool->icon,
                ])->values()->all(),
            ])->all();
    }

    /** @return array{name: string, description: string, privacy: string, supportingTitle: string, supportingDescription: string, seoTitle: string} */
    private function categoryMetadata(ToolCategory $category): array
    {
        return [
            'name' => 'PDF Tools',
            'description' => $category->description(),
            'privacy' => 'PDF tools may securely upload files for temporary processing. Each tool explains its handling before you begin.',
            'supportingTitle' => 'Choose the right PDF workflow',
            'supportingDescription' => 'Organize pages, convert between PDF and common document formats, reduce file size, make scans searchable, or manage password protection.',
            'seoTitle' => 'PDF Tools | Benchly Labs',
        ];
    }
}
