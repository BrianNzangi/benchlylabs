<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\InvalidPdfException;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;

use function Pest\Laravel\mock;

it('accepts a content-verified PDF and returns structural inspection', function () {
    $processor = mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 1));

    $inspection = (new PdfInspector($processor))->inspect(base_path('tests/Fixtures/valid.pdf'));

    expect($inspection->valid)->toBeTrue()
        ->and($inspection->pageCount)->toBe(1);
});

it('accepts a content-valid PDF that qpdf can only read with warnings', function () {
    $inspection = app(PdfInspector::class)->inspect(base_path('tests/Fixtures/valid.pdf'));

    expect($inspection->valid)->toBeTrue()
        ->and($inspection->encrypted)->toBeFalse()
        ->and($inspection->pageCount)->toBe(1);
});

it('rejects plain text renamed with a PDF extension before invoking qpdf', function () {
    $processor = mock(PdfProcessor::class);
    $processor->shouldNotReceive('inspect');

    expect(fn () => (new PdfInspector($processor))->inspect(base_path('tests/Fixtures/renamed.pdf')))
        ->toThrow(InvalidPdfException::class, 'This file does not appear to be a valid PDF.');
});
