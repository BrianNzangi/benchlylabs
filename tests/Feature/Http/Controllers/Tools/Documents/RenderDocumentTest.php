<?php

use App\Contracts\Documents\DocumentRenderer;
use App\Services\Documents\DocumentRenderResult;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Support\Documents\DocumentRenderModel;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

beforeEach(fn () => Storage::fake('tools'));

function documentEndpointFixture(): array
{
    static $fixture;

    return $fixture ??= json_decode(
        (string) file_get_contents(dirname(__DIR__, 5).'/Fixtures/documents/calculations.json'),
        true,
        flags: JSON_THROW_ON_ERROR,
    );
}

function documentEndpointPayload(string $base = 'invoice', array $overrides = []): array
{
    $fixture = documentEndpointFixture();

    return array_replace($fixture['bases'][$base], $overrides);
}

function documentEndpointPng(int $width = 40, int $height = 24): string
{
    $image = imagecreatetruecolor($width, $height);
    imagefill($image, 0, 0, imagecolorallocate($image, 37, 99, 235));
    ob_start();
    imagepng($image);
    $contents = ob_get_clean();
    imagedestroy($image);

    return $contents;
}

function fakeDocumentRenderer(int $pageCount = 1, ?Throwable $failure = null, string $fixture = 'compress-text-heavy.pdf'): void
{
    app()->instance(DocumentRenderer::class, new class($pageCount, $failure, $fixture) implements DocumentRenderer
    {
        public function __construct(
            private readonly int $pageCount,
            private readonly ?Throwable $failure,
            private readonly string $fixture,
        ) {}

        public function render(DocumentRenderModel $model, ?string $logoPath, string $workDirectory, string $outputPath): DocumentRenderResult
        {
            if ($this->failure !== null) {
                throw $this->failure;
            }

            $data = $model->toArray();
            copy(base_path('tests/Fixtures/'.$this->fixture), $outputPath);
            file_put_contents($workDirectory.DIRECTORY_SEPARATOR.'document.json', json_encode($data, JSON_THROW_ON_ERROR));

            return new DocumentRenderResult(
                pageCount: $this->pageCount,
                itemCount: count($data['items']['rows']),
                sectionCount: count($data['sections']),
                hasLogo: $logoPath !== null,
                paperSize: $data['page']['size'],
                durationMilliseconds: 5,
            );
        }

        public function version(): string
        {
            return 'fake renderer';
        }
    });
}

it('renders an invoice for a guest and exposes a private download', function () {
    fakeDocumentRenderer();

    $response = $this->from('/workspace/invoice-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload()),
    ]);

    $response->assertRedirect('/workspace/invoice-generator')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('documentResult');

    $result = session('documentResult');

    expect($result)->toMatchArray([
        'success' => true,
        'filename' => 'invoice-inv-001.pdf',
        'pageCount' => 1,
        'itemCount' => 1,
    ])
        ->and($result['downloadUrl'])->toContain('/tools/download/')
        ->and($result['totals']['grandTotalMinor'])->toBe(100000)
        ->and($result['totals']['display']['grandTotal'])->toBe('$1,000.00');

    $this->get($result['downloadUrl'])
        ->assertDownload('invoice-inv-001.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');
});

it('renders every supported document type', function (string $base, string $filename) {
    fakeDocumentRenderer();

    $this->from('/workspace/'.$base.'-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload($base)),
    ])->assertSessionHasNoErrors();

    expect(session('documentResult'))->toMatchArray(['filename' => $filename]);
})->with([
    ['invoice', 'invoice-inv-001.pdf'],
    ['receipt', 'receipt-rct-001.pdf'],
    ['quotation', 'quotation-quo-001.pdf'],
]);

it('accepts a validated logo and stores it privately', function () {
    fakeDocumentRenderer();

    $this->from('/workspace/invoice-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload()),
        'logo' => UploadedFile::fake()->createWithContent('logo.png', documentEndpointPng()),
    ])->assertSessionHasNoErrors();

    $files = Storage::disk('tools')->allFiles();

    expect(collect($files)->contains(fn (string $path): bool => str_ends_with($path, 'asset-001.png')))->toBeTrue()
        ->and(collect($files)->contains(fn (string $path): bool => str_contains($path, 'logo')))->toBeFalse();
});

it('keeps document content out of the operation metadata and working directory', function () {
    fakeDocumentRenderer();

    $this->from('/workspace/invoice-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload('invoice', ['notes' => 'Private client note'])),
    ])->assertSessionHasNoErrors();

    $disk = Storage::disk('tools');
    $metadataPath = collect($disk->allFiles())->first(fn (string $path): bool => str_ends_with($path, 'operation.json'));

    expect($metadataPath)->not->toBeNull()
        ->and((string) $disk->get($metadataPath))->not->toContain('Private client note', 'Benchly Labs', 'Ada Lovelace', 'INV-001')
        ->and(collect($disk->allFiles())->contains(fn (string $path): bool => str_contains($path, 'document.json')))->toBeFalse()
        ->and(collect($disk->allFiles())->contains(fn (string $path): bool => str_contains($path, 'manifest.json')))->toBeFalse();
});

it('rejects invalid documents before rendering', function (string $document) {
    fakeDocumentRenderer();

    $this->from('/workspace/invoice-generator')
        ->post('/documents/render', ['document' => $document])
        ->assertRedirect('/workspace/invoice-generator')
        ->assertSessionHasErrors(['document']);
})->with([
    'invalid json' => ['{not json'],
    'client totals' => [json_encode(documentEndpointPayload('invoice', ['grandTotal' => 1]))],
    'unsupported currency' => [json_encode(documentEndpointPayload('invoice', ['currency' => 'XYZ']))],
    'no items' => [json_encode(documentEndpointPayload('invoice', ['items' => []]))],
    'zero total' => [json_encode(documentEndpointPayload('invoice', [
        'items' => [['description' => 'Free', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 0, 'discount' => null, 'taxRateBps' => 0]],
    ]))],
    'quotation with amount paid' => [json_encode(documentEndpointPayload('quotation', ['amountPaidMinor' => 100]))],
]);

it('rejects unsupported logo uploads', function (UploadedFile $logo) {
    fakeDocumentRenderer();

    $this->from('/workspace/invoice-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload()),
        'logo' => $logo,
    ])->assertRedirect('/workspace/invoice-generator')->assertSessionHasErrors();
})->with([
    'fake png' => fn () => UploadedFile::fake()->createWithContent('logo.png', 'not an image'),
    'svg' => fn () => UploadedFile::fake()->createWithContent('logo.png', '<svg xmlns="http://www.w3.org/2000/svg"><rect width="10" height="10"/></svg>'),
]);

it('rejects a logo beyond the configured pixel limits', function () {
    fakeDocumentRenderer();
    config(['documents.generation.max_logo_width' => 10]);

    $this->from('/workspace/invoice-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload()),
        'logo' => UploadedFile::fake()->createWithContent('logo.png', documentEndpointPng(40, 24)),
    ])->assertSessionHasErrors();
});

it('cleans up the operation and logs no content when rendering fails', function () {
    Log::spy();
    fakeDocumentRenderer(1, new PdfProcessingException("We couldn't create this document."));

    $this->from('/workspace/invoice-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload()),
    ])->assertRedirect('/workspace/invoice-generator')->assertSessionHasErrors(['document']);

    expect(Storage::disk('tools')->allFiles())->toBeEmpty()
        ->and(Storage::disk('tools')->allDirectories())->toBeEmpty();

    Log::shouldHaveReceived('error')
        ->once()
        ->withArgs(function (string $message, array $context): bool {
            return $message === 'Business document render failed.'
                && array_keys($context) === ['tool', 'document_type', 'line_count', 'page_size', 'has_logo', 'duration_ms', 'failure_category']
                && ! in_array('number', array_keys($context), true);
        });
});

it('rate limits document rendering', function () {
    config(['tools.rate_limits.document_renders_per_minute' => 1]);

    $this->from('/workspace/invoice-generator')->post('/documents/render', ['document' => '{bad']);
    $this->from('/workspace/invoice-generator')->post('/documents/render', ['document' => '{bad'])->assertStatus(429);
});

it('accepts a webp logo without retaining the upload', function () {
    if (! function_exists('imagewebp')) {
        $this->markTestSkipped('GD WebP support is unavailable.');
    }

    fakeDocumentRenderer();

    $image = imagecreatetruecolor(40, 24);
    imagefill($image, 0, 0, imagecolorallocate($image, 15, 118, 110));
    ob_start();
    imagewebp($image);
    $contents = ob_get_clean();
    imagedestroy($image);

    $this->from('/workspace/invoice-generator')->post('/documents/render', [
        'document' => json_encode(documentEndpointPayload()),
        'logo' => UploadedFile::fake()->createWithContent('logo.webp', $contents),
    ])->assertSessionHasNoErrors();

    expect(collect(Storage::disk('tools')->allFiles())->contains(fn (string $path): bool => str_ends_with($path, 'asset-001.webp')))->toBeTrue();
});

it('exposes the public document pages to guests', function () {
    $this->get('/documents')->assertRedirect('/workspace')->assertStatus(301);
    $this->get('/workspace/invoice-generator')->assertOk();
    $this->get('/workspace/receipt-generator')->assertOk();
    $this->get('/workspace/quotation-generator')->assertOk();
    $this->get('/workspace/statement-generator')->assertNotFound();
});
