<?php

use App\Services\Pdf\OcrMyPdfProcessor;
use Illuminate\Process\PendingProcess;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;

it('passes selected pages and cleanup flags as bounded ocrmypdf arguments', function () {
    config([
        'pdf.ocr.binary' => base_path('tests/Fixtures/valid.pdf'),
        'pdf.ocr.tesseract_directory' => 'tesseract-test',
        'pdf.ocr.timeout_seconds' => 33,
        'pdf.ocr.max_image_mpixels' => 41,
        'pdf.ocr.tesseract_timeout_seconds' => 17,
    ]);
    $directory = storage_path('framework/testing/ocr-'.uniqid());
    File::ensureDirectoryExists($directory);
    $output = $directory.DIRECTORY_SEPARATOR.'output.pdf';
    $commands = [];
    $timeouts = [];
    Process::fake(function (PendingProcess $process) use (&$commands, &$timeouts, $output) {
        $commands[] = $process->command;
        $timeouts[] = $process->timeout;
        file_put_contents($output, '%PDF-1.5');

        return Process::result();
    });

    try {
        $processor = new OcrMyPdfProcessor;

        expect($processor->process('source.pdf', $output, 'eng', '1,3-4', true, true))->toBeInt()->toBeGreaterThanOrEqual(0);
        expect($processor->process('source.pdf', $output, 'eng'))->toBeInt()->toBeGreaterThanOrEqual(0);

        expect($commands)->toHaveCount(2)
            ->and($timeouts)->toBe([33, 33]);

        $selected = $commands[0];
        $pagesIndex = array_search('--pages', $selected, true);
        expect($pagesIndex)->not->toBeFalse()
            ->and($selected[$pagesIndex + 1])->toBe('1,3-4')
            ->and($selected)->toContain('--deskew', '--rotate-pages', '--mode', 'skip', '--language', 'eng', '--max-image-mpixels', '41', '--tesseract-timeout', '17', 'source.pdf', $output);

        $standard = $commands[1];
        expect($standard)->not->toContain('--pages', '--deskew', '--rotate-pages')
            ->and($standard)->toContain('--mode', 'skip', '--language', 'eng', 'source.pdf', $output);
    } finally {
        File::delete($output);
        File::deleteDirectory($directory);
    }
});
