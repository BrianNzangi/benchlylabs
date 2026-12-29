<?php

use App\Actions\Tools\Pdf\AddPdfWatermark;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function watermarkUpload(): UploadedFile
{
    return UploadedFile::fake()->createWithContent('mixed.pdf', file_get_contents(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf')));
}

function watermarkOperation(): array
{
    $manager = app(ToolOperationManager::class);
    $operation = $manager->create();
    $upload = watermarkUpload();
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markInspected($operation, $upload->getClientOriginalName(), (int) $upload->getSize(), 4);

    return [$manager, $operation, $state['capability']];
}

it('renders the Watermark PDF page with controlled options', function () {
    $this->get('/workspace/watermark')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/watermark')
        ->where('seo.title', 'Free Watermark PDF Online | Add Text Watermarks | Benchly Labs')
        ->where('limits.maxTextLength', 100)
        ->where('limits.fontSizes', [24, 36, 48, 60, 72])
        ->where('limits.opacityValues', [0.15, 0.25, 0.4, 0.6, 0.8]));
});

it('inspects a PDF and returns a processing capability', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 4));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/watermark')->post('/pdf/watermark/inspect', ['file' => watermarkUpload()])
        ->assertRedirect('/workspace/watermark')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('watermarkInspection', fn (array $value): bool => $value['pageCount'] === 4 && strlen($value['capability']) === 64);
});

it('rejects empty, non-ASCII, over-limit, and arbitrary controls', function (array $changes, array $errors) {
    $payload = [
        'operation' => '11111111-1111-4111-8111-111111111111', 'capability' => str_repeat('a', 64),
        'scope' => 'all', 'text' => 'CONFIDENTIAL', 'position' => 'center', 'rotation' => -45, 'font_size' => 48, 'opacity' => 0.25,
        ...$changes,
    ];

    $this->from('/workspace/watermark')->post('/pdf/watermark/process', $payload)
        ->assertRedirect('/workspace/watermark')
        ->assertSessionHasErrors($errors);
})->with([
    'empty text' => [['text' => '   '], ['text']],
    'non ASCII text' => [['text' => 'CONFIDENTIÁL'], ['text']],
    'long text' => [['text' => str_repeat('A', 101)], ['text']],
    'arbitrary position' => [['position' => '10,20'], ['position']],
    'arbitrary rotation' => [['rotation' => 90], ['rotation']],
    'arbitrary size' => [['font_size' => 49], ['font_size']],
    'zero opacity' => [['opacity' => 0], ['opacity']],
    'invalid opacity' => [['opacity' => 'NaN'], ['opacity']],
]);

it('requires a selection in selected-page mode', function () {
    $this->post('/pdf/watermark/process', [
        'operation' => '11111111-1111-4111-8111-111111111111', 'capability' => str_repeat('a', 64),
        'scope' => 'selected', 'text' => 'DRAFT', 'position' => 'center', 'rotation' => 0, 'font_size' => 24, 'opacity' => 0.4,
    ])->assertSessionHasErrors('selection');
});

it('watermarks only non-contiguous selected pages and downloads watermarked.pdf securely', function () {
    [$manager, $operation, $capability] = watermarkOperation();

    $result = app(AddPdfWatermark::class)->handle($operation->id, $capability, 'selected', '2,4', 'CONFIDENTIAL', 'bottom-right', 45, 36, 0.6);

    expect($result->success)->toBeTrue()
        ->and($result->pageCount)->toBe(4)
        ->and($result->watermarkedPageCount)->toBe(2)
        ->and($result->filename)->toBe('mixed.pdf');
    $metadata = $manager->metadata($operation);
    $path = Storage::disk('tools')->path($operation->outputPath($metadata['outputs']['result-1']['path']));
    $text = app(PdfTextAnalyzer::class);
    expect($text->extractPage($path, 1))->not->toContain('CONFIDENTIAL')
        ->and($text->extractPage($path, 2))->toContain('CONFIDENTIAL')->toContain('BRAVO')
        ->and($text->extractPage($path, 3))->not->toContain('CONFIDENTIAL')
        ->and($text->extractPage($path, 4))->toContain('CONFIDENTIAL')->toContain('DELTA');
    $this->get($result->downloadUrl)
        ->assertDownload('mixed.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');
});

it('uses a custom output file name for watermarked PDFs', function () {
    [$manager, $operation, $capability] = watermarkOperation();

    $result = app(AddPdfWatermark::class)->handle($operation->id, $capability, 'all', null, 'DRAFT', 'center', 0, 48, 0.4, 'Draft Copy');

    expect($result->filename)->toBe('draft-copy.pdf')
        ->and($result->watermarkedPageCount)->toBe(4);
});

it('requires a valid operation capability', function () {
    Storage::fake('tools');
    [$manager, $operation] = watermarkOperation();

    expect(fn () => $manager->authorizeProcessing($operation->id, str_repeat('x', 64)))
        ->toThrow(Exception::class);
});

it('applies the watermark processing limiter', function () {
    $route = app('router')->getRoutes()->getByName('pdf.watermark.process');

    expect(collect($route?->gatherMiddleware()))->toContain('throttle:pdf-watermark');
});
