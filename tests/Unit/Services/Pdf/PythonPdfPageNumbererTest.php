<?php

use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Pdf\PythonPdfPageNumberer;

it('uses exact Helvetica metrics and rotation-aware bottom-center placement', function () {
    $output = tempnam(sys_get_temp_dir(), 'numbered').'.pdf';
    try {
        $result = (new PythonPdfPageNumberer)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), $output, [1, 2, 3, 4], 1, 'page-number-of-total', 'bottom-center', 10);

        expect($result->pageCount)->toBe(4)
            ->and($result->numberedPageCount)->toBe(4)
            ->and(array_column($result->placements, 'rotation'))->toBe([0, 90, 180, 270])
            ->and(array_column($result->placements, 'visible_y'))->toBe([24.0, 24.0, 24.0, 24.0]);
        foreach ($result->placements as $placement) {
            expect(abs(($placement['visible_width'] - $placement['text_width']) / 2 - $placement['visible_x']))->toBeLessThan(0.01);
        }
        expect((new PdfTextAnalyzer)->extractPage($output, 4))->toContain('Page 4 of 4');
    } finally {
        @unlink($output);
    }
});

it('supports every controlled position', function (string $position) {
    $output = tempnam(sys_get_temp_dir(), 'numbered').'.pdf';
    try {
        $result = (new PythonPdfPageNumberer)->apply(base_path('tests/Fixtures/pdf-page-numbers-mixed.pdf'), $output, [1], 999999, 'page-number-of-total', $position, 16);
        $placement = $result->placements[0];

        expect($placement['visible_x'])->toBeGreaterThanOrEqual(24.0)
            ->and($placement['visible_y'])->toBeGreaterThanOrEqual(24.0)
            ->and($placement['visible_x'] + $placement['text_width'])->toBeLessThanOrEqual($placement['visible_width'] - 24.0 + 0.01)
            ->and($placement['visible_y'] + 16)->toBeLessThanOrEqual($placement['visible_height'] - 24.0 + 0.01);
    } finally {
        @unlink($output);
    }
})->with(['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-center', 'bottom-right']);

it('reports its pinned local engine version', function () {
    expect((new PythonPdfPageNumberer)->version())->toBe('pikepdf 10.16.0');
});
