<?php

use App\Contracts\Pdf\PdfDocumentComposer;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfDocumentComposeResult;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(fn () => Storage::fake('tools'));

function createPdfFeatureElement(array $overrides = []): array
{
    return array_merge([
        'type' => 'text', 'x' => 72, 'y' => 72, 'width' => 300, 'height' => 48,
        'text' => 'Hello Benchly', 'fontFamily' => 'helvetica', 'fontSize' => 18,
        'bold' => false, 'italic' => false, 'color' => '#111827', 'align' => 'left',
        'lineHeight' => 1.3, 'opacity' => 1,
    ], $overrides);
}

function createPdfFeaturePayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Quarterly report',
        'pageSize' => 'a4',
        'orientation' => 'portrait',
        'pages' => [['elements' => [createPdfFeatureElement()]]],
    ], $overrides);
}

function fakePdfComposer(int $pageCount = 1, ?Throwable $failure = null, string $fixture = 'compress-text-heavy.pdf'): void
{
    app()->instance(PdfDocumentComposer::class, new class($pageCount, $failure, $fixture) implements PdfDocumentComposer
    {
        public function __construct(private readonly int $pageCount, private readonly ?Throwable $failure, private readonly string $fixture) {}

        public function compose(string $documentPath, array $imagePaths, string $outputPath): PdfDocumentComposeResult
        {
            if ($this->failure !== null) {
                throw $this->failure;
            }

            copy(base_path('tests/Fixtures/'.$this->fixture), $outputPath);
            $document = json_decode((string) file_get_contents($documentPath), true, flags: JSON_THROW_ON_ERROR);
            $elements = collect($document['pages'] ?? [])->flatMap(fn (array $page): array => $page['elements'] ?? []);

            return new PdfDocumentComposeResult(12, $this->pageCount, $elements->count(), $elements->where('type', 'image')->count());
        }

        public function version(): string
        {
            return 'fake composer';
        }
    });
}

function createPdfPng(int $width = 20, int $height = 20): string
{
    $image = imagecreatetruecolor($width, $height);
    ob_start();
    imagepng($image);
    $contents = ob_get_clean();
    imagedestroy($image);

    return $contents;
}

it('renders the create PDF editor with configured limits and discovery data', function () {
    $this->get('/workspace/create')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/create')
        ->where('tool.id', 'create-pdf')
        ->where('tool.name', 'Create PDF')
        ->where('tool.route', '/workspace/create')
        ->where('seo.title', 'Free Create PDF Online | PDF Maker & Editor | Benchly Labs')
        ->where('limits.maxPages', 20)
        ->where('limits.maxElementsPerPage', 100)
        ->where('limits.maxImages', 10)
        ->where('limits.maxPayloadBytes', 1048576)
        ->where('limits.pageSizes.0.id', 'a4')
        ->where('limits.fonts.0', 'helvetica')
        ->where('ads.placements.tool-interstitial.min_height', 250)
        ->has('relatedTools', 3)
        ->has('fileActionManifest'));
});

it('keeps the top, result and floating ad surfaces on the create editor', function () {
    $source = file_get_contents(resource_path('js/pages/tools/pdf/create.tsx'));

    expect($source)
        ->toContain('FloatingInterstitial', 'tool-interstitial')
        ->not->toContain('showResultAd={false}', 'AdRailLayout', 'tool-right', 'content-inline', 'AdSlot');
});

it('provides rich text flow editing, rulers, snap guides and predefined page layouts', function () {
    $page = file_get_contents(resource_path('js/pages/tools/pdf/create.tsx'));
    $canvas = file_get_contents(resource_path('js/components/tools/pdf/create-pdf-canvas.tsx'));
    $flowEditor = file_get_contents(resource_path('js/components/tools/pdf/create-pdf-flow-editor.tsx'));
    $flow = file_get_contents(resource_path('js/lib/pdf-flow.ts'));
    $formatting = file_get_contents(resource_path('js/components/tools/pdf/create-pdf-text-formatting.tsx'));
    $picker = file_get_contents(resource_path('js/components/tools/pdf/create-pdf-layout-picker.tsx'));
    $model = file_get_contents(resource_path('js/lib/pdf-editor-model.ts'));
    $headerFooter = file_get_contents(resource_path('js/components/tools/pdf/create-pdf-header-footer.tsx'));
    $headerFooterLib = file_get_contents(resource_path('js/lib/pdf-header-footer.ts'));
    $css = file_get_contents(resource_path('css/app.css'));

    expect($page)
        ->toContain('snapEnabled', 'applyLayout', 'editor.applyLayout', 'sidebarTab', 'role="tablist"', 'Settings', 'CreatePdfInspector')
        ->toContain('CreatePdfLayoutSelect', 'CreatePdfTextFormatting', 'flowEditorRef', 'xl:absolute xl:right-full xl:top-0')
        ->toContain('CreatePdfHeaderFooterSettings', 'headerFooterImageInput', 'onHeaderFooterChange', 'appendHeaderFooterToken', 'differentFirstPage')
        ->toContain('onBodyChange={editor.updatePageBody}', 'onOverflow={handleFlowOverflow}', 'onPullFromNext={handlePullFromNext}', 'CreatePdfToolbar', 'onAddImage')
        ->toContain('format={flowFormat}', 'fontFamilies={limits.fonts}', 'onFontFamilyChange', 'onStyleChange', 'onFontSizeChange', 'onToggleBold', 'onToggleItalic', 'onAlignChange', 'onColorChange')
        ->and($css)
        ->toContain('.bg-workspace', '#F5F5F5', "@font-face { font-family: 'Inter'", "@font-face { font-family: 'Lora'", "@font-face { font-family: 'JetBrains Mono'", 'data-font-family="inter"')
        ->and($headerFooter)
        ->toContain('InlineZoneInput', 'Different first page', 'All pages', 'First page', 'Insert token', 'Image / logo', 'Replace', '{page}', '{pages}', '{title}', '{date}')
        ->and($headerFooterLib)
        ->toContain('compileHeaderFooterPage', 'differentFirstPage', 'leftImageIndex', 'firstHeader', 'firstFooter', 'resolveHeaderFooterTokens')
        ->not->toContain('xl:grid-cols-[104px_minmax(0,1fr)_288px]')
        ->not->toContain('Used as the filename', 'Generated PDFs use Helvetica', 'Title, date and editable body text', 'Applies to Page')
        ->and($canvas)
        ->toContain('CreatePdfFlowEditor', 'CreatePdfRuler', 'snapAxis', 'data-guide', 'snapEnabled', 'CreatePdfHeaderFooter', 'paper-surface')
        ->and($flowEditor)
        ->toContain('contentEditable', 'execCommand', 'applyBlockStyle', 'applyFontSize', 'toggleBold', 'toggleItalic', 'applyAlign', 'applyColor', 'onBeforeInput', 'onPaste', 'data-block')
        ->toContain('resolveOverflow', 'pullFromNextPage', 'splitOverflowingBlock', 'scheduleReflow')
        ->and($flow)
        ->toContain('FLOW_BLOCK_STYLES', 'compileFlowPage', 'flowTemplate', 'legacyTextElementsToFlowHtml', 'DEFAULT_FLOW_FORMAT', 'FONT_FAMILY_LABELS', 'fontFamilyFromValue')
        ->and($picker)
        ->toContain('PDF_LAYOUTS', 'ariaLabel="Page layout"')
        ->not->toContain('Replaces the current page', 'Applies to Page')
        ->and($formatting)
        ->toContain('Text formatting', 'Text style', 'Font size', 'Bold', 'Italic', 'Alignment', 'Text color')
        ->not->toContain('Select text to format it', 'No text selected')
        ->and($model)
        ->toContain('PDF_LAYOUTS', 'DEFAULT_PDF_LAYOUT', "id: 'document'", 'Title page', 'Report', 'Two columns', 'Letter', 'Checklist', 'Invoice', 'Blank page');
});

it('replaces toolbar scrolling with a more menu and persisted frequency preferences', function () {
    $toolbar = file_get_contents(resource_path('js/components/tools/pdf/create-pdf-toolbar.tsx'));
    $preferences = file_get_contents(resource_path('js/hooks/use-pdf-toolbar-preferences.ts'));
    $workbench = file_get_contents(resource_path('js/components/tools/tool-workbench.tsx'));
    $page = file_get_contents(resource_path('js/pages/tools/pdf/create.tsx'));

    expect($toolbar)
        ->toContain('MoreHorizontal', 'Frequently used', 'In toolbar', 'PinOff', 'usePdfToolbarPreferences', 'data-toolbar="create-pdf"', 'PDF_TOOLBAR_PROMOTION_THRESHOLD', 'role="toolbar"', 'aria-label="Create PDF tools"', 'Add image')
        ->toContain('FLOW_BLOCK_STYLE_IDS', 'FONT_FAMILY_LABELS', 'Text style', 'Font', 'aria-label="Font"', 'onFontFamilyChange', 'Font size', 'Bold', 'Italic', 'Align left', 'Align center', 'Align right', 'Text color', 'onStyleChange', 'onFontSizeChange', 'onToggleBold', 'onToggleItalic', 'onAlignChange', 'onColorChange')
        ->not->toContain('overflow-x-auto', 'Add text', 'Apply a page layout')
        ->and($preferences)
        ->toContain('benchly.create-pdf.toolbar.v1', 'PDF_TOOLBAR_PROMOTION_THRESHOLD = 3', 'suppressed', 'localStorage')
        ->and($workbench)
        ->toContain('toolbarScroll', 'ToolToolbar scroll={toolbarScroll}')
        ->and($page)
        ->toContain('sidebar={sidebar}', 'workspaceHeader={result ? undefined : workspaceHeader}', 'app={tool}', 'formId="create-pdf-form"', 'onSubmit={submit}')
        ->not->toContain('toolbar={result');
});

it('generates a PDF and exposes a private download with a sanitized filename', function () {
    Storage::fake('tools');
    fakePdfComposer();

    $response = $this->from('/workspace/create')->post('/pdf/create', [
        'document' => json_encode(createPdfFeaturePayload(['name' => '../../My Report: Final.pdf'])),
    ]);

    $response->assertRedirect('/workspace/create')->assertSessionHasNoErrors()->assertSessionHas('createPdfResult');
    $result = session('createPdfResult');

    expect($result)->toMatchArray([
        'success' => true,
        'filename' => 'my-report-final.pdf',
        'pageCount' => 1,
        'elementCount' => 1,
    ])->and($result['downloadUrl'])->toContain('/tools/download/');

    $this->get($result['downloadUrl'])
        ->assertDownload('my-report-final.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');
});

it('generates a PDF with an embedded Google font and extended Latin text', function () {
    Storage::fake('tools');
    fakePdfComposer();

    $payload = createPdfFeaturePayload([
        'pages' => [['elements' => [createPdfFeatureElement([
            'text' => "\u{0141}\u{00F3}d\u{017A} caf\u{00E9}",
            'fontFamily' => 'inter',
            'bold' => true,
            'italic' => true,
        ])]]],
    ]);

    $this->from('/workspace/create')->post('/pdf/create', ['document' => json_encode($payload)])
        ->assertRedirect('/workspace/create')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('createPdfResult');

    expect(session('createPdfResult'))->toMatchArray(['success' => true, 'filename' => 'quarterly-report.pdf']);
});

it('stores and validates uploaded images and allows shared image references across pages', function () {
    Storage::fake('tools');
    fakePdfComposer(2, null, 'ocr-mixed.pdf');

    $image = ['type' => 'image', 'x' => 72, 'y' => 200, 'width' => 200, 'height' => 120, 'opacity' => 1, 'image' => 0];
    $payload = createPdfFeaturePayload(['pages' => [['elements' => [$image]], ['elements' => [$image]]]]);

    $this->from('/workspace/create')->post('/pdf/create', [
        'document' => json_encode($payload),
        'images' => [UploadedFile::fake()->createWithContent('photo.png', createPdfPng())],
    ])->assertRedirect('/workspace/create')->assertSessionHasNoErrors()->assertSessionHas('createPdfResult');

    expect(collect(Storage::disk('tools')->allFiles())->contains(fn (string $path): bool => str_ends_with($path, 'asset-001.png')))->toBeTrue();
});

it('rejects invalid documents before generation', function (string $document, string $expected) {
    $this->from('/workspace/create')->post('/pdf/create', ['document' => $document])
        ->assertRedirect('/workspace/create')
        ->assertSessionHasErrors(['document' => $expected]);
})->with([
    'invalid json' => ['{not json', 'The document payload is invalid.'],
    'missing pages' => [json_encode(['name' => 'Doc', 'pageSize' => 'a4', 'orientation' => 'portrait', 'pages' => []]), 'Add at least one page to the document.'],
    'raw pdf syntax field' => [json_encode(createPdfFeaturePayload(['pages' => [['elements' => [createPdfFeatureElement(['raw' => 'BT /F1 Tf'])]]]])), 'The document contains unsupported fields.'],
    'outside page' => [json_encode(createPdfFeaturePayload(['pages' => [['elements' => [createPdfFeatureElement(['x' => 900])]]]])), 'An element is outside the page.'],
    'missing image upload' => [json_encode(createPdfFeaturePayload(['pages' => [['elements' => [[
        'type' => 'image', 'x' => 10, 'y' => 10, 'width' => 50, 'height' => 50, 'opacity' => 1, 'image' => 0,
    ]]]]])), 'One or more images are missing from the document.'],
]);

it('rejects unsupported image uploads', function (UploadedFile $file) {
    Storage::fake('tools');

    $this->from('/workspace/create')->post('/pdf/create', [
        'document' => json_encode(createPdfFeaturePayload()),
        'images' => [$file],
    ])->assertRedirect('/workspace/create')->assertSessionHasErrors();
})->with([
    'fake png' => fn () => UploadedFile::fake()->createWithContent('fake.png', 'not an image'),
    'svg' => fn () => UploadedFile::fake()->createWithContent('vector.png', '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>'),
    'truncated jpeg' => fn () => UploadedFile::fake()->createWithContent('broken.jpg', substr(file_get_contents(base_path('tests/Fixtures/jpg-to-pdf-one.jpg')), 0, -40)),
]);

it('enforces uploaded image dimensions and payload bounds', function () {
    Storage::fake('tools');
    fakePdfComposer();

    config(['pdf.create.max_image_width' => 10]);
    $this->from('/workspace/create')->post('/pdf/create', [
        'document' => json_encode(createPdfFeaturePayload(['pages' => [['elements' => [[
            'type' => 'image', 'x' => 10, 'y' => 10, 'width' => 50, 'height' => 50, 'opacity' => 1, 'image' => 0,
        ]]]]])),
        'images' => [UploadedFile::fake()->createWithContent('large.jpg', file_get_contents(base_path('tests/Fixtures/jpg-to-pdf-one.jpg')))],
    ])->assertRedirect('/workspace/create')->assertSessionHasErrors(['document' => 'One or more images are too large to process safely.']);

    config(['pdf.create.max_payload_bytes' => 10]);
    $this->from('/workspace/create')->post('/pdf/create', ['document' => json_encode(createPdfFeaturePayload())])
        ->assertRedirect('/workspace/create')->assertSessionHasErrors(['document']);
});

it('cleans up the operation when generation fails', function () {
    Storage::fake('tools');
    fakePdfComposer(1, new PdfProcessingException("We couldn't create this PDF."));

    $this->from('/workspace/create')->post('/pdf/create', ['document' => json_encode(createPdfFeaturePayload())])
        ->assertRedirect('/workspace/create')
        ->assertSessionHasErrors(['document' => "We couldn't create this PDF."]);

    expect(Storage::disk('tools')->allDirectories())->toBeEmpty()
        ->and(Storage::disk('tools')->allFiles())->toBeEmpty();
});

it('rate limits document creation requests', function () {
    config(['tools.rate_limits.pdf_document_creates_per_minute' => 1]);

    $this->from('/workspace/create')->post('/pdf/create', ['document' => '{bad']);
    $this->from('/workspace/create')->post('/pdf/create', ['document' => '{bad'])->assertStatus(429);
});
