<?php

use App\Actions\Tools\Pdf\ProtectPdf;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfOutputValidator;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

function protectOperation(): array
{
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);

    return [$manager, $operation, $manager->markInspected($operation, 'source.pdf', $upload->getSize(), 1)];
}

it('protects a PDF and never stores the password in operation metadata', function () {
    [$manager, $operation, $state] = protectOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('protect')->once()->withArgs(function (string $source, string $output, string $password, string $owner): bool {
        expect($password)->toBe('correct horse battery staple')
            ->and($owner)->not->toBe('correct horse battery staple');
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, true, null));
    $processor->shouldReceive('inspectWithPassword')->once()->andReturn(new PdfInspection(true, true, 1));
    $action = new ProtectPdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], 'correct horse battery staple');

    expect($result->filename)->toBe('source.pdf')->and($result->pageCount)->toBe(1);
    expect(json_encode($manager->metadata($operation)))->not->toContain('correct horse battery staple');
});

it('does not consume the capability when qpdf protection fails', function () {
    [$manager, $operation, $state] = protectOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('protect')->once()->andThrow(new RuntimeException('qpdf failed'));
    $action = new ProtectPdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    expect(fn () => $action->handle($operation->id, $state['capability'], 'password with spaces'))
        ->toThrow(PdfProcessingException::class);
});

it('uses a custom output file name for protected PDFs', function () {
    [$manager, $operation, $state] = protectOperation();
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('protect')->once()->withArgs(function (string $source, string $output, string $password, string $owner): bool {
        copy(base_path('tests/Fixtures/valid.pdf'), $output);

        return true;
    })->andReturn(Process::result());
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, true, null));
    $processor->shouldReceive('inspectWithPassword')->once()->andReturn(new PdfInspection(true, true, 1));
    $action = new ProtectPdf($manager, $processor, new PdfOutputValidator(new PdfInspector($processor)));

    $result = $action->handle($operation->id, $state['capability'], 'correct horse battery staple', 'Locked Report');

    expect($result->filename)->toBe('locked-report.pdf');
});
