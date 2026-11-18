<?php

use App\Actions\Tools\Pdf\MergePdf;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PageCountMismatchException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

function mergePdfActionUpload(string $name): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, '%PDF-fixture');
}

it('merges inputs in order and returns only safe result metadata', function () {
    Storage::fake('tools');
    $files = [
        UploadedFile::fake()->createWithContent('first.pdf', '%PDF-first'),
        UploadedFile::fake()->createWithContent('second.pdf', '%PDF-second'),
    ];
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('merge')->once()->withArgs(function (array $paths, string $output): bool {
        expect(file_get_contents($paths[0]))->toBe('%PDF-first')
            ->and(file_get_contents($paths[1]))->toBe('%PDF-second');
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 5));
    $action = new MergePdf(new ToolOperationManager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($files, [new PdfInspection(true, false, 2), new PdfInspection(true, false, 3)]);

    expect($result->success)->toBeTrue()
        ->and($result->filename)->toBe('merged.pdf')
        ->and($result->pageCount)->toBe(5)
        ->and($result->downloadUrl)->toContain('/tools/download/')
        ->and($result->jsonSerialize())->not->toHaveKeys(['operationId', 'token', 'path']);
});

it('deletes the operation when output page integrity fails', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('merge')->once()->withArgs(function (array $paths, string $output): bool {
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 2));
    $action = new MergePdf(new ToolOperationManager, $processor, new PdfOutputValidator(new PdfInspector($processor)));
    $files = [mergePdfActionUpload('one.pdf'), mergePdfActionUpload('two.pdf')];

    expect(fn () => $action->handle($files, [new PdfInspection(true, false, 2), new PdfInspection(true, false, 3)]))
        ->toThrow(PageCountMismatchException::class);
    expect(Storage::disk('tools')->allDirectories())->toBeEmpty();
});
