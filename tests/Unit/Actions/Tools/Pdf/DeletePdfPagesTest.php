<?php

use App\Actions\Tools\Pdf\DeletePdfPages;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

function deletePagesOperation(): array
{
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);

    return [$manager, $operation, $manager->markInspected($operation, 'source.pdf', $upload->getSize(), 8)];
}

it('extracts the server-computed remaining pages and returns pages-removed.pdf', function () {
    [$manager, $operation, $state] = deletePagesOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('extractPages')->once()->withArgs(function (string $source, array $pages, string $output): bool {
        expect($pages)->toBe([1, 3, 4, 8]);
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 4));
    $action = new DeletePdfPages($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], '2, 5-7');

    expect($result->filename)->toBe('source.pdf')
        ->and($result->pageCount)->toBe(4)
        ->and($result->deletedPageCount)->toBe(4)
        ->and($result->downloadUrl)->toContain('/tools/download/');
});

it('does not consume the capability when deletion would leave an empty PDF', function () {
    [$manager, $operation, $state] = deletePagesOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $action = new DeletePdfPages($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    expect(fn () => $action->handle($operation->id, $state['capability'], '1-8'))
        ->toThrow(RuntimeException::class, 'You must keep at least one page');
    expect($manager->metadata($operation)['status'])->toBe('inspected');
});

it('uses a custom output file name for page deletion', function () {
    [$manager, $operation, $state] = deletePagesOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('extractPages')->once()->withArgs(function (string $source, array $pages, string $output): bool {
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 4));
    $action = new DeletePdfPages($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], '2, 5-7', 'Trimmed Report');

    expect($result->filename)->toBe('trimmed-report.pdf');
});
