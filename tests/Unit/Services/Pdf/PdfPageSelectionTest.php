<?php

use App\Services\Pdf\PdfPageSelection;

it('parses page numbers and ranges while deduplicating overlaps', function (string $input, array $expected) {
    expect(PdfPageSelection::parse($input, 20)->pages)->toBe($expected);
})->with([
    ['1', [1]],
    ['1-5', [1, 2, 3, 4, 5]],
    ['1,3,5', [1, 3, 5]],
    ['1, 3-5, 8', [1, 3, 4, 5, 8]],
    ['1,2,2,3', [1, 2, 3]],
    ['1-5,3-7', [1, 2, 3, 4, 5, 6, 7]],
]);

it('rejects unsafe or invalid page syntax', function (string $input) {
    expect(fn () => PdfPageSelection::parse($input, 10))->toThrow(InvalidArgumentException::class);
})->with(['0', '-1', '8-3', 'abc', '1-z', '1;', '../', '--option', '11']);
