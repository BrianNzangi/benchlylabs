<?php

use App\Services\Pdf\PdfPageSelection;

it('normalizes extracted page ranges in source order', function () {
    expect(PdfPageSelection::parse('1, 3-5, 3, 9', 10)->pages)->toBe([1, 3, 4, 5, 9]);
});

it('rejects invalid extraction selections', function (string $selection) {
    expect(fn () => PdfPageSelection::parse($selection, 5))->toThrow(InvalidArgumentException::class);
})->with(['', '0', '6', '4-2', '1,,3']);
