<?php

use App\Actions\Tools\Pdf\AddPdfPageNumbers;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function pageNumbersUpload(string $name = 'pdf-page-numbers-mixed.pdf'): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, file_get_contents(base_path('tests/Fixtures/'.$name)));
}

function pageNumbersOperation(): array
{
    $manager = app(ToolOperationManager::class);
    $operation = $manager->create();
    $upload = pageNumbersUpload();
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markInspected($operation, $upload->getClientOriginalName(), (int) $upload->getSize(), 4);

    return [$manager, $operation, $state['capability']];
}

it('renders the Add Page Numbers page with controlled options', function () {
    $this->get('/workspace/page-numbers')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/page-numbers')
        ->where('seo.title', 'Free Add Page Numbers to PDF Online | Benchly Labs')
        ->where('limits.fontSizes', [8, 10, 12, 14, 16]));
});

it('inspects a real PDF and returns a processing capability', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 4));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/page-numbers')->post('/pdf/page-numbers/inspect', ['file' => pageNumbersUpload()])
        ->assertRedirect('/workspace/page-numbers')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('pageNumbersInspection', fn (array $value): bool => $value['pageCount'] === 4 && strlen($value['capability']) === 64);
});

it('rejects arbitrary numbering controls and invalid starting numbers', function () {
    $payload = ['operation' => '11111111-1111-4111-8111-111111111111', 'capability' => str_repeat('a', 64), 'scope' => 'all', 'starting_number' => 0, 'format' => '{{evil}}', 'position' => '10,20', 'font_size' => 72, 'content_stream' => 'BT /F1 99 Tf'];

    $this->from('/workspace/page-numbers')->post('/pdf/page-numbers/process', $payload)
        ->assertRedirect('/workspace/page-numbers')
        ->assertSessionHasErrors(['starting_number', 'format', 'position', 'font_size']);
});

it('requires a selection when selected-page mode is used', function () {
    $payload = ['operation' => '11111111-1111-4111-8111-111111111111', 'capability' => str_repeat('a', 64), 'scope' => 'selected', 'starting_number' => 1, 'format' => 'number', 'position' => 'bottom-center', 'font_size' => 10];

    $this->from('/workspace/page-numbers')->post('/pdf/page-numbers/process', $payload)
        ->assertSessionHasErrors('selection');
});

it('adds sequential numbers to selected pages and downloads numbered.pdf securely', function () {
    [$manager, $operation, $capability] = pageNumbersOperation();

    $result = app(AddPdfPageNumbers::class)->handle($operation->id, $capability, 'selected', '2-4', 10, 'page-number', 'bottom-center', 10);

    expect($result->success)->toBeTrue()
        ->and($result->pageCount)->toBe(4)
        ->and($result->numberedPageCount)->toBe(3)
        ->and($result->filename)->toBe('pdf-page-numbers-mixed.pdf');
    $metadata = $manager->metadata($operation);
    $path = Storage::disk('tools')->path($operation->outputPath($metadata['outputs']['result-1']['path']));
    $text = app(PdfTextAnalyzer::class);
    expect($text->extractPage($path, 1))->not->toContain('Page 10')
        ->and($text->extractPage($path, 2))->toContain('Page 10')
        ->and($text->extractPage($path, 3))->toContain('Page 11')
        ->and($text->extractPage($path, 4))->toContain('Page 12');
    $this->get($result->downloadUrl)
        ->assertDownload('pdf-page-numbers-mixed.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');
});

it('uses a custom output file name for numbered PDFs', function () {
    [$manager, $operation, $capability] = pageNumbersOperation();

    $result = app(AddPdfPageNumbers::class)->handle($operation->id, $capability, 'all', null, 1, 'number', 'bottom-center', 10, 'My Numbered Report');

    expect($result->filename)->toBe('my-numbered-report.pdf')
        ->and($result->numberedPageCount)->toBe(4);
});

it('requires a valid operation capability', function () {
    Storage::fake('tools');
    [$manager, $operation] = pageNumbersOperation();

    expect(fn () => $manager->authorizeProcessing($operation->id, str_repeat('x', 64)))
        ->toThrow(Exception::class);
});

it('applies the page-number processing limiter', function () {
    $route = app('router')->getRoutes()->getByName('pdf.page-numbers.process');

    expect(collect($route?->gatherMiddleware()))->toContain('throttle:pdf-page-numbers');
});
