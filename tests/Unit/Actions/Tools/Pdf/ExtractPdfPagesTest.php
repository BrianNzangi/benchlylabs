<?php

use App\Actions\Tools\Pdf\ExtractPdfPages;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

function extractPagesOperation(): array
{
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);

    return [$manager, $operation, $manager->markInspected($operation, 'source.pdf', $upload->getSize(), 10)];
}

it('extracts selected pages and returns extracted-pages.pdf', function () {
    [$manager, $operation, $state] = extractPagesOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('extractPages')->once()->withArgs(function (string $source, array $pages, string $output): bool {
        expect($pages)->toBe([1, 3, 4, 5, 9]);
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 5));
    $action = new ExtractPdfPages($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], '1,3-5,9');

    expect($result->filename)->toBe('source.pdf')
        ->and($result->pageCount)->toBe(5)
        ->and($result->downloadUrl)->toContain('/tools/download/');
});

it('keeps the operation inspected when selection is invalid', function () {
    [$manager, $operation, $state] = extractPagesOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $action = new ExtractPdfPages($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    expect(fn () => $action->handle($operation->id, $state['capability'], '1-11'))
        ->toThrow(PdfProcessingException::class);
    expect($manager->metadata($operation)['status'])->toBe('inspected');
});

it('uses a custom output file name for page extraction', function () {
    [$manager, $operation, $state] = extractPagesOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('extractPages')->once()->withArgs(function (string $source, array $pages, string $output): bool {
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 5));
    $action = new ExtractPdfPages($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], '1,3-5,9', 'Selected Pages');

    expect($result->filename)->toBe('selected-pages.pdf');
});
