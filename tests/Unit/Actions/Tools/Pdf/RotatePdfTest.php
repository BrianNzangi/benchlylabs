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

it('rotates individual pages through a per-page rotation map and uses a custom output name', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markInspected($operation, 'source.pdf', $upload->getSize(), 3);
    $processor = Mockery::mock(PdfProcessor::class);
    $calls = [];
    $processor->shouldReceive('rotatePages')->twice()->withArgs(function (string $source, string $rotation, ?array $pages, string $output) use (&$calls): bool {
        $calls[] = [$rotation, $pages];
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 3));
    $action = new RotatePdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], 'all', 'clockwise', null, ['1' => 'clockwise', '3' => 'clockwise', '2' => 'half-turn'], 'Turned Pages');

    expect($calls)->toBe([['clockwise', [1, 3]], ['half-turn', [2]]])
        ->and($result->filename)->toBe('turned-pages.pdf')
        ->and($result->rotation)->toBe('mixed')
        ->and($result->rotatedPageCount)->toBe(3)
        ->and($result->pageCount)->toBe(3);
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
