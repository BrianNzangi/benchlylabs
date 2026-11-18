<?php

use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Pdf\PythonPdfWatermarker;

function watermarkOutput(): string
{
    return tempnam(sys_get_temp_dir(), 'watermarked').'.pdf';
}

it('adds extractable native text to every rotation with genuine transparency', function () {
    $output = watermarkOutput();
    try {
        $result = (new PythonPdfWatermarker)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), $output, [1, 2, 3, 4], 'CONFIDENTIAL', 'center', -45, 48, 0.25);

        expect($result->pageCount)->toBe(4)
            ->and($result->watermarkedPageCount)->toBe(4)
            ->and(array_column($result->placements, 'source_rotation'))->toBe([0, 90, 180, 270])
            ->and(array_column($result->placements, 'watermark_rotation'))->toBe([-45, -45, -45, -45])
            ->and(file_get_contents($output))->toContain('/ExtGState');
        $text = new PdfTextAnalyzer;
        foreach ([1, 2, 3, 4] as $page) {
            expect($text->extractPage($output, $page))->toContain('CONFIDENTIAL');
        }
    } finally {
        @unlink($output);
    }
});

it('keeps hostile PDF operators literal and preserves source text', function () {
    $output = watermarkOutput();
    $hostile = ')(\\ BT ET q Q stream endstream /T1';
    try {
        (new PythonPdfWatermarker)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), $output, [1], $hostile, 'top-left', 0, 24, 0.8);
        $text = (new PdfTextAnalyzer)->extractPage($output, 1);
        expect($text)->toContain($hostile)->toContain('ALPHA');
    } finally {
        @unlink($output);
    }
});

it('supports each controlled position', function (string $position) {
    $output = watermarkOutput();
    try {
        $result = (new PythonPdfWatermarker)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), $output, [1], 'DRAFT 2026', $position, 0, 24, 0.4);
        $placement = $result->placements[0];
        expect($placement['visible_x'])->toBeGreaterThanOrEqual(24.0)
            ->and($placement['visible_y'])->toBeGreaterThanOrEqual(24.0)
            ->and($placement['visible_x'] + $placement['rotated_width'])->toBeLessThanOrEqual($placement['visible_width'] - 24.0 + 0.01)
            ->and($placement['visible_y'] + $placement['rotated_height'])->toBeLessThanOrEqual($placement['visible_height'] - 24.0 + 0.01);
    } finally {
        @unlink($output);
    }
})->with(['center', 'top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']);

it('supports controlled rotations, sizes, and opacity levels', function (int $rotation, int $fontSize, float $opacity) {
    $output = watermarkOutput();
    try {
        $result = (new PythonPdfWatermarker)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), $output, [2, 4], 'INTERNAL USE ONLY', 'center', $rotation, $fontSize, $opacity);
        expect($result->watermarkedPageCount)->toBe(2)
            ->and($result->placements[0]['watermark_rotation'])->toBe($rotation)
            ->and($result->placements[0]['requested_font_size'])->toBe($fontSize)
            ->and($result->placements[0]['opacity'])->toBe($opacity);
    } finally {
        @unlink($output);
    }
})->with([
    'negative, small, light' => [-45, 24, 0.15],
    'level, medium' => [0, 36, 0.25],
    'positive, regular' => [45, 48, 0.4],
    'level, large' => [0, 60, 0.6],
    'negative, largest, dark' => [-45, 72, 0.8],
]);

it('reduces long text to fit and fails when the minimum size cannot fit', function () {
    $output = watermarkOutput();
    try {
        $result = (new PythonPdfWatermarker)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), $output, [1], str_repeat('W', 30), 'center', 0, 72, 0.25);
        expect($result->placements[0]['effective_font_size'])->toBeLessThan(72)->toBeGreaterThanOrEqual(12);
    } finally {
        @unlink($output);
    }

    expect(fn () => (new PythonPdfWatermarker)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), watermarkOutput(), [1], str_repeat('W', 100), 'center', 0, 72, 0.25))
        ->toThrow(PdfProcessingException::class, 'too large to fit safely');
});

it('reports its pinned local engine version', function () {
    expect((new PythonPdfWatermarker)->version())->toBe('pikepdf 10.16.0');
});
