<?php

use App\Services\Pdf\PdfPageSelection;

it('computes the ordered complement of normalized pages', function () {
    expect(PdfPageSelection::remaining(10, [2, 4, 5, 6]))->toBe([1, 3, 7, 8, 9, 10]);
});

it('rejects deleting every page', function () {
    expect(fn () => PdfPageSelection::remaining(5, [1, 2, 3, 4, 5]))
        ->toThrow(InvalidArgumentException::class, 'You must keep at least one page');
});

it('allows one remaining page', function () {
    expect(PdfPageSelection::remaining(5, [1, 2, 3, 4]))->toBe([5]);
});
