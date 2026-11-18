<?php

use App\Actions\Tools\Pdf\RotatePdf;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

it('rotates all pages, preserves page count, and returns the secure result shape', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markInspected($operation, 'source.pdf', $upload->getSize(), 4);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('rotatePages')->once()->withArgs(function (string $source, string $rotation, ?array $pages, string $output): bool {
        expect($rotation)->toBe('clockwise')->and($pages)->toBeNull();
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 4));
    $action = new RotatePdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], 'all', 'clockwise', null);

    expect($result->success)->toBeTrue()
        ->and($result->filename)->toBe('rotated.pdf')
        ->and($result->pageCount)->toBe(4)
        ->and($result->rotatedPageCount)->toBe(4)
        ->and($result->downloadUrl)->toContain('/tools/download/');
});

it('passes only normalized selected pages and rejects bad capability', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markInspected($operation, 'source.pdf', $upload->getSize(), 8);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('rotatePages')->once()->withArgs(function (string $source, string $rotation, ?array $pages, string $output): bool {
        expect($rotation)->toBe('half-turn')->and($pages)->toBe([1, 3, 4, 5, 8]);
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 8));
    $action = new RotatePdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    expect(fn () => $action->handle($operation->id, str_repeat('x', 64), 'selected', 'half-turn', '1, 3-5, 8'))
        ->toThrow(RuntimeException::class, 'invalid or has expired');
    $result = $action->handle($operation->id, $state['capability'], 'selected', 'half-turn', '1, 3-5, 8');
    expect($result->rotatedPageCount)->toBe(5);
});
