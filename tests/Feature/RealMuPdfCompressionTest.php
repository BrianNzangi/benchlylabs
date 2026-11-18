<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\MuPdfCompressor;
use App\Services\Pdf\PdfCompressionOptions;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;

it('runs all real MuPDF presets and preserves representative PDF structure', function () {
    $compressor = new MuPdfCompressor;
    expect($compressor->version())->toBe('1.28.5');
    $root = storage_path('framework/testing/real-mupdf-'.uniqid());
    File::ensureDirectoryExists($root);
    $source = base_path('tests/Fixtures/compress-image-heavy.pdf');
    $processor = app(PdfProcessor::class);
    try {
        foreach (config('pdf.compressor.presets') as $level => $preset) {
            $output = $root.'/'.$level.'.pdf';
            $result = $compressor->compress($source, $output, new PdfCompressionOptions($level, $preset['dpi'], $preset['jpeg_quality']));
            $inspection = $processor->inspect($output);
            expect($inspection->valid)->toBeTrue()->and($inspection->encrypted)->toBeFalse()->and($inspection->pageCount)->toBe(3)
                ->and(filesize($output))->toBeLessThan(filesize($source))->and($result->durationMilliseconds)->toBeGreaterThan(0);
        }

        $textSource = base_path('tests/Fixtures/compress-text-heavy.pdf');
        $textOutput = $root.'/text.pdf';
        $compressor->compress($textSource, $textOutput, new PdfCompressionOptions('balanced', 150, 82));
        $text = Process::run([(string) config('pdf.compressor.binary'), 'draw', '-F', 'txt', '-o', '-', $textOutput])->output();
        expect($text)->toContain('Selectable text and vector preservation')->toContain('Benchly compression must preserve searchable text.');
    } finally {
        File::deleteDirectory($root);
    }
});
