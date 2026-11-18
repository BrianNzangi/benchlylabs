<?php

use App\Actions\Tools\Pdf\SplitPdf;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the operational split page with configured limits', function () {
    $this->get('/pdf/split')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/split')
        ->where('limits.maxOutputs', 50)
        ->where('limits.maxFileSizeBytes', 50 * 1024 * 1024));
});

it('inspects one PDF and returns a hashed operation capability', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 12));
    app()->instance(PdfProcessor::class, $processor);
    $file = UploadedFile::fake()->createWithContent('report.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));

    $this->from('/pdf/split')->post('/pdf/split/inspect', ['file' => $file])
        ->assertRedirect('/pdf/split')
        ->assertSessionHas('splitInspection', fn (array $value): bool => $value['filename'] === 'report.pdf' && $value['pageCount'] === 12 && strlen($value['capability']) === 64);

    $directory = Storage::disk('tools')->directories()[0];
    $metadata = Storage::disk('tools')->json($directory.'/operation.json');
    expect($metadata['status'])->toBe('inspected')
        ->and($metadata)->toHaveKey('processing_capability_hash')
        ->not->toHaveKey('processing_capability');
    Storage::disk('tools')->assertMissing($directory.'/.processing');
});

it('requires the correct capability for split processing', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $state = $manager->markInspected($operation, 'report.pdf', 100, 5);

    expect(fn () => $manager->authorizeProcessing($operation->id, str_repeat('x', 64)))
        ->toThrow(RuntimeException::class, 'invalid or has expired');

    $authorized = $manager->authorizeProcessing($operation->id, $state['capability']);
    expect($authorized->id)->toBe($operation->id)
        ->and($manager->metadata($operation)['status'])->toBe('processing');
    Storage::disk('tools')->assertExists($operation->processingMarkerPath());
});

it('applies the tools rate limiter to both split endpoints', function () {
    $routes = collect(app('router')->getRoutes());
    foreach (['pdf.split.inspect', 'pdf.split.process'] as $name) {
        expect($routes->first(fn ($route) => $route->getName() === $name)->gatherMiddleware())->toContain('throttle:tools');
    }
});

it('creates validated every-page outputs and a controlled ZIP archive', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markInspected($operation, 'source.pdf', $upload->getSize(), 3);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('extractPages')->times(3)->withArgs(function (string $source, array $pages, string $output): bool {
        expect($pages)->toHaveCount(1);
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->times(3)->andReturn(new PdfInspection(true, false, 1));
    $action = new SplitPdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], 'every', null, []);

    expect($result->files)->toHaveCount(3)->and($result->downloadAllUrl)->not->toBeNull();
    $zip = new ZipArchive;
    expect($zip->open(Storage::disk('tools')->path($operation->outputPath('split-pdf.zip'))))->toBeTrue()
        ->and($zip->numFiles)->toBe(3)
        ->and([$zip->getNameIndex(0), $zip->getNameIndex(1), $zip->getNameIndex(2)])->toBe(['page-1.pdf', 'page-2.pdf', 'page-3.pdf']);
    $zip->close();
});

it('rejects every-page output counts above the configured limit without consuming the inspected operation', function () {
    Storage::fake('tools');
    config(['pdf.split.max_outputs' => 2]);
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $manager->storeInput($operation, UploadedFile::fake()->createWithContent('source.pdf', '%PDF-source'), 1);
    $state = $manager->markInspected($operation, 'source.pdf', 11, 3);
    $processor = Mockery::mock(PdfProcessor::class);
    $action = new SplitPdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    expect(fn () => $action->handle($operation->id, $state['capability'], 'every', null, []))
        ->toThrow(RuntimeException::class, 'limited to 2 output files');
    Storage::disk('tools')->assertExists($operation->rootPath());
    expect($manager->metadata($operation)['status'])->toBe('inspected');
});
