<?php

namespace App\Http\Controllers;

use App\Models\Article;
use App\Models\ContentCategory;
use App\Models\Page;
use App\Services\Advertising\AdvertisementResolver;
use App\Services\Seo\OpenGraphSettings;
use App\Support\Documents\Currency;
use App\Support\Documents\DocumentTemplateRegistry;
use App\Support\Documents\DocumentType;
use App\Support\Seo\CanonicalUrl;
use App\Support\Seo\SeoData;
use App\Support\Seo\StructuredData;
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
        private readonly OpenGraphSettings $openGraph,
    ) {}

    public function home(): InertiaResponse
    {
        return Inertia::render('home', [
            'fileActionManifest' => $this->fileActions->manifest(),
            'toolGroups' => $this->toolGroups(ToolCategory::Pdf, featuredOnly: true),
            'ads' => $this->advertisements->payload(),
            'seo' => $this->seo(
                'Benchly Labs | Free PDF & Document Tools Online',
                'Edit, convert, compress and merge PDFs, or create invoices, receipts and quotations — free browser-based document tools with no signup or install.',
                '/',
                jsonLd: [StructuredData::webPage('Free PDF & Document Tools', 'Free browser-based PDF and document tools for everyday work.', CanonicalUrl::to('/'))],
                openGraphKey: OpenGraphSettings::HOMEPAGE_KEY,
            ),
        ]);
    }

    public function workspace(): InertiaResponse
    {
        $title = 'All Free PDF & Document Tools | Benchly Labs';
        $description = 'Browse every Benchly Labs PDF tool and document generator by task. Search the workspace or upload a file to see the actions that fit.';

        return Inertia::render('tools/workspace/apps', [
            'groups' => $this->workspaceGroups(),
            'categories' => $this->workspaceCategories(),
            'fileActionManifest' => $this->fileActions->manifest(),
            'ads' => $this->advertisements->payload(),
            'seo' => $this->seo($title, $description, '/workspace', jsonLd: [
                StructuredData::collectionPage('All Free PDF & Document Tools', $description, CanonicalUrl::to('/workspace')),
                StructuredData::breadcrumbs([
                    ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                    ['name' => 'Workspace', 'url' => CanonicalUrl::to('/workspace')],
                ]),
            ]),
        ]);
    }

    public function workspaceTool(string $slug): InertiaResponse
    {
        $tool = $this->tools->findPublicBySlugAcrossCategories($slug);
        abort_unless($tool, 404);

        return $tool->category === ToolCategory::Documents
            ? $this->documentTool($slug)
            : $this->tool($slug);
    }

    public function documentTool(string $slug): InertiaResponse
    {
        $tool = $this->tools->findPublicBySlug(ToolCategory::Documents, $slug);
        abort_unless($tool, 404);

        $type = match ($tool->id) {
            'invoice-generator' => DocumentType::Invoice,
            'receipt-generator' => DocumentType::Receipt,
            'quotation-generator' => DocumentType::Quotation,
            default => abort(404),
        };

        $canonical = CanonicalUrl::to($tool->route());
        $templates = new DocumentTemplateRegistry;

        $props = [
            'tool' => $tool,
            'relatedTools' => $this->tools->related($tool),
            'appGroups' => $this->workspaceGroups(),
            'appCategories' => $this->workspaceCategories(),
            'fileActionManifest' => $this->fileActions->manifest(),
            'seo' => $this->seo(
                $tool->seoTitle ?? $tool->name.' | Benchly Labs',
                $tool->seoDescription ?? $tool->description,
                $tool->route(),
                jsonLd: [
                    StructuredData::webApplication($tool, $canonical),
                    StructuredData::breadcrumbs([
                        ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                        ['name' => 'Workspace', 'url' => CanonicalUrl::to('/workspace')],
                        ['name' => $tool->name, 'url' => $canonical],
                    ]),
                ],
                openGraphKey: 'tool:'.$tool->id,
            ),
            'ads' => $this->advertisements->payload(),
            'limits' => [
                'maxLineItems' => config('documents.generation.max_line_items'),
                'maxCharges' => config('documents.generation.max_charges'),
                'maxDescriptionLength' => config('documents.generation.max_description_length'),
                'maxTextLength' => config('documents.generation.max_text_length'),
                'maxNameLength' => config('documents.generation.max_name_length'),
                'maxPayloadBytes' => config('documents.generation.max_payload_bytes'),
                'maxLogoSizeBytes' => config('documents.generation.max_logo_size_mb') * 1024 * 1024,
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
                'paperSizes' => [
                    ['id' => 'a4', 'label' => 'A4'],
                    ['id' => 'letter', 'label' => 'US Letter'],
                ],
            ],
            'templates' => $templates->forType($type),
            'currencies' => Currency::catalog(),
            'accentColors' => array_values((array) config('documents.generation.accent_colors')),
            'fontFamilies' => collect((array) config('documents.generation.fonts', []))
                ->map(fn (array $font, string $id): array => ['value' => $id, 'label' => (string) ($font['label'] ?? $id)])
                ->values()
                ->all(),
            'defaults' => [
                'type' => $type->value,
                'template' => $type->defaultTemplate(),
                'paperSize' => 'a4',
                'currency' => 'USD',
                'issueDate' => now()->toDateString(),
                'dueDate' => now()->addDays(30)->toDateString(),
                'validUntil' => now()->addDays(30)->toDateString(),
            ],
        ];

        return Inertia::render('tools/documents/'.$slug, $props);
    }

    public function tool(string $slug): InertiaResponse
    {
        $tool = $this->tools->findPublicBySlug(ToolCategory::Pdf, $slug);
        abort_unless($tool, 404);

        $canonical = CanonicalUrl::to($tool->route());

        $props = [
            'tool' => $tool,
            'relatedTools' => $this->tools->related($tool),
            'appGroups' => $this->workspaceGroups(),
            'appCategories' => $this->workspaceCategories(),
            'fileActionManifest' => $this->fileActions->manifest(),
            'seo' => $this->seo(
                $tool->seoTitle ?? $tool->name.' | Benchly Labs',
                $tool->seoDescription ?? $tool->description,
                $tool->route(),
                jsonLd: [
                    StructuredData::webApplication($tool, $canonical),
                    StructuredData::breadcrumbs([
                        ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                        ['name' => 'Workspace', 'url' => CanonicalUrl::to('/workspace')],
                        ['name' => $tool->name, 'url' => $canonical],
                    ]),
                ],
                openGraphKey: 'tool:'.$tool->id,
            ),
            'ads' => $this->advertisements->payload(),
        ];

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
            $props['limits'] = [
                'maxFileSizeBytes' => config('pdf.to_word.max_file_size_mb') * 1024 * 1024,
                'maxOperationSizeBytes' => config('pdf.to_word.max_total_size_mb') * 1024 * 1024,
                'maxPages' => config('pdf.to_word.max_pages'),
                'maxTotalPages' => config('pdf.to_word.max_total_pages'),
                'maxOcrPages' => config('pdf.to_word.max_ocr_pages'),
                'maxFiles' => config('pdf.to_word.max_files'),
                'ttlMinutes' => config('tools.temporary_file_ttl_minutes'),
            ];

            return Inertia::render('tools/pdf/to-word', $props);
        }

        if ($slug === 'from-word') {
            $props['limits'] = [
                'maxFileSizeBytes' => config('documents.word_to_pdf.max_file_size_mb') * 1024 * 1024,
                'maxOperationSizeBytes' => config('documents.word_to_pdf.max_total_size_mb') * 1024 * 1024,
                'maxFiles' => config('documents.word_to_pdf.max_files'),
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
        $aboutExists = Page::public()->where('slug', 'about')->exists();

        $static = collect(['/', '/workspace', '/blog'])
            ->when($aboutExists, fn ($urls) => $urls->push('/about'))
            ->push('/contact');

        $urls = $static
            ->map(fn (string $path): array => ['loc' => CanonicalUrl::to($path), 'lastmod' => null])
            ->merge($this->tools->enabled()->map(fn (Tool $tool): array => ['loc' => CanonicalUrl::to($tool->route()), 'lastmod' => null]))
            ->merge(Article::public()->get()->map(fn (Article $article): array => ['loc' => CanonicalUrl::to('/blog/'.$article->slug), 'lastmod' => $article->updated_at?->toAtomString()]))
            ->merge(Page::public()->where('slug', '!=', 'about')->get()->map(fn (Page $page): array => ['loc' => CanonicalUrl::to('/pages/'.$page->slug), 'lastmod' => $page->updated_at?->toAtomString()]))
            ->merge(ContentCategory::query()->orderBy('name')->get()->map(fn (ContentCategory $category): array => ['loc' => CanonicalUrl::to('/blog/categories/'.$category->slug), 'lastmod' => $category->updated_at?->toAtomString()]))
            ->values();

        return response()->view('sitemap', ['urls' => $urls], 200, ['Content-Type' => 'application/xml; charset=UTF-8']);
    }

    public function robots(): Response
    {
        $searchCrawlers = array_map(fn (string $bot): string => 'User-agent: '.$bot, (array) config('seo.ai_search_crawlers'));
        $trainingCrawlers = array_map(fn (string $bot): string => 'User-agent: '.$bot, (array) config('seo.ai_training_crawlers'));

        $lines = [
            'User-agent: *',
            'Allow: /',
            'Disallow: /admin',
            'Disallow: /storage/',
            'Disallow: /vendor/',
            'Disallow: /tools/download/',
            '',
            '# AI search and answer engines',
            ...$searchCrawlers,
            'Allow: /',
            '',
            '# AI training crawlers',
            ...$trainingCrawlers,
            config('seo.allow_ai_training') ? 'Allow: /' : 'Disallow: /',
            '',
            'Sitemap: '.CanonicalUrl::to('/sitemap.xml'),
        ];

        return response(implode("\n", $lines)."\n", 200, ['Content-Type' => 'text/plain; charset=UTF-8']);
    }

    private function seo(string $title, string $description, string $path, string $robots = 'index, follow', array $jsonLd = [], ?string $openGraphKey = null): array
    {
        $override = match (true) {
            $openGraphKey === OpenGraphSettings::HOMEPAGE_KEY => $this->openGraph->homepage(),
            is_string($openGraphKey) && str_starts_with($openGraphKey, 'tool:') => $this->openGraph->forTool(substr($openGraphKey, 5)),
            default => null,
        };

        return (new SeoData(
            $title,
            $description,
            CanonicalUrl::to($path),
            $robots,
            image: $override['image'] ?? $this->openGraph->defaultImage(),
            imageAlt: $override['imageAlt'] ?? null,
            openGraphTitle: $override['title'] ?? null,
            openGraphDescription: $override['description'] ?? null,
            jsonLd: $jsonLd,
        ))->toArray();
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
            'seo' => $this->seo($metadata['seoTitle'], $metadata['seoDescription'], '/'.$category->value, jsonLd: [
                StructuredData::collectionPage($metadata['name'], $metadata['seoDescription'], CanonicalUrl::to('/'.$category->value)),
                StructuredData::breadcrumbs([
                    ['name' => 'Home', 'url' => CanonicalUrl::to('/')],
                    ['name' => $metadata['name'], 'url' => CanonicalUrl::to('/'.$category->value)],
                ]),
            ]),
        ]);
    }

    /** @return list<array{id: string, name: string, description: string, tools: list<array{id: string, name: string, route: string, shortDescription: string, icon: string, iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string}>}> */
    private function workspaceCategories(): array
    {
        return collect(ToolCategory::cases())
            ->map(function (ToolCategory $category): array {
                $tools = $this->tools->byCategory($category)->map(fn (Tool $tool): array => $this->publicTool($tool))->values()->all();

                return [
                    'id' => $category->value,
                    'name' => $category->label(),
                    'description' => $category->description(),
                    'tools' => $tools,
                ];
            })
            ->filter(fn (array $category): bool => $category['tools'] !== [])
            ->values()
            ->all();
    }

    /** @return list<array{id: string, name: string, tools: list<array{id: string, name: string, route: string, shortDescription: string, icon: string, iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string}>}> */
    private function workspaceGroups(): array
    {
        $groups = $this->toolGroups(ToolCategory::Pdf);
        $documents = $this->tools->byCategory(ToolCategory::Documents);

        if ($documents->isNotEmpty()) {
            $groups[] = [
                'id' => 'documents',
                'name' => 'Create documents',
                'tools' => $documents->map(fn (Tool $tool): array => $this->publicTool($tool))->values()->all(),
            ];
        }

        return $groups;
    }

    /** @return list<array{id: string, name: string, tools: list<array{id: string, name: string, route: string, shortDescription: string, icon: string, iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string}>}> */
    private function toolGroups(ToolCategory $category, bool $featuredOnly = false): array
    {
        $groups = $featuredOnly ? $this->tools->featuredGroups($category) : $this->tools->catalogGroups($category);

        return $groups
            ->map(fn (array $group): array => [
                'id' => $group['id'],
                'name' => $group['name'],
                'tools' => $group['tools']->map(fn (Tool $tool): array => $this->publicTool($tool))->values()->all(),
            ])->all();
    }

    /** @return array{id: string, name: string, route: string, shortDescription: string, icon: string, iconUrl: ?string, iconBackground: string, artworkUrl: ?string, artworkIsCustom: bool, artworkAlt: ?string} */
    private function publicTool(Tool $tool): array
    {
        return [
            'id' => $tool->id,
            'name' => $tool->name,
            'route' => $tool->route(),
            'shortDescription' => $tool->shortDescription,
            'icon' => $tool->icon,
            'iconUrl' => $tool->iconUrl,
            'iconBackground' => $tool->iconBackground,
            'artworkUrl' => $tool->artworkUrl,
            'artworkIsCustom' => $tool->artworkIsCustom,
            'artworkAlt' => $tool->artworkAlt,
        ];
    }

    /** @return array{name: string, description: string, seoDescription: string, privacy: string, supportingTitle: string, supportingDescription: string, seoTitle: string} */
    private function categoryMetadata(ToolCategory $category): array
    {
        return match ($category) {
            ToolCategory::Pdf => [
                'name' => 'PDF Tools',
                'description' => $category->description(),
                'seoDescription' => 'Merge, split, compress, convert, rotate, OCR, protect and create PDFs online. Free browser-based PDF tools with clear limits and automatic file expiry.',
                'privacy' => 'PDF tools may securely upload files for temporary processing. Each tool explains its handling before you begin.',
                'supportingTitle' => 'Choose the right PDF workflow',
                'supportingDescription' => 'Organize pages, convert between PDF and common document formats, reduce file size, make scans searchable, or manage password protection.',
                'seoTitle' => 'Free PDF Tools Online | Edit, Convert, Secure | Benchly Labs',
            ],
            ToolCategory::Documents => [
                'name' => 'Documents',
                'description' => $category->description(),
                'seoDescription' => 'Create branded invoices, receipts and quotations with line items, tax, discounts and totals, then download print-ready PDFs. Free, with no signup.',
                'privacy' => 'Document generators keep your content in the browser. It is sent only when you export a PDF, held in private temporary storage, and expiry-cleaned.',
                'supportingTitle' => 'Create, preview and export business documents',
                'supportingDescription' => 'Build an invoice, receipt or quotation with line items, tax, discounts and your branding, then download or print it in A4 or US Letter.',
                'seoTitle' => 'Free Invoice, Receipt & Quotation Generators | Benchly Labs',
            ],
        };
    }
}
