<?php

use App\Support\Documents\BusinessDocument;
use App\Support\Documents\DocumentCalculator;
use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;

function documentCalculationFixture(): array
{
    static $fixture;

    return $fixture ??= json_decode(
        (string) file_get_contents(dirname(__DIR__, 3).'/Fixtures/documents/calculations.json'),
        true,
        flags: JSON_THROW_ON_ERROR,
    );
}

function documentCalculationPayload(array $case): array
{
    $fixture = documentCalculationFixture();

    return array_replace($fixture['bases'][$case['base']], $case['overrides']);
}

it('matches every shared calculation fixture', function (array $case) {
    $document = BusinessDocument::fromArray(documentCalculationPayload($case));
    $totals = (new DocumentCalculator)->calculate($document);
    $expected = $case['expected'];

    foreach (['grossSubtotalMinor', 'subtotalMinor', 'lineDiscountTotalMinor', 'documentDiscountMinor', 'discountTotalMinor', 'taxTotalMinor', 'chargesTotalMinor', 'grandTotalMinor', 'amountPaidMinor', 'balanceDueMinor', 'changeMinor'] as $key) {
        if (array_key_exists($key, $expected)) {
            expect($totals->{$key})->toBe($expected[$key], $case['name'].' > '.$key);
        }
    }

    expect($totals->taxBreakdown)->toEqual($expected['taxBreakdown'], $case['name'].' > taxBreakdown')
        ->and($totals->lines)->toHaveCount(count($expected['lines']));

    foreach ($expected['lines'] as $position => $line) {
        $actual = $totals->lines[$position];

        expect($actual->index)->toBe($line['index'], $case['name'].' > line index')
            ->and($actual->grossMinor)->toBe($line['grossMinor'], $case['name'].' > gross')
            ->and($actual->discountMinor)->toBe($line['discountMinor'], $case['name'].' > discount')
            ->and($actual->netMinor)->toBe($line['netMinor'], $case['name'].' > net')
            ->and($actual->taxMinor)->toBe($line['taxMinor'], $case['name'].' > tax')
            ->and($actual->totalMinor)->toBe($line['totalMinor'], $case['name'].' > total');
    }
})->with(fn () => collect(documentCalculationFixture()['cases'])
    ->mapWithKeys(fn (array $case): array => [$case['name'] => [$case]])
    ->all());

it('keeps the tax breakdown sorted by rate', function () {
    $totals = (new DocumentCalculator)->calculate(BusinessDocument::fromArray(documentCalculationPayload(
        collect(documentCalculationFixture()['cases'])->firstWhere('name', 'multiple tax rates are grouped in the breakdown'),
    )));

    expect(array_column($totals->taxBreakdown, 'rateBps'))->toBe([750, 1500]);
});

it('never double counts a line discount when tax is applied', function () {
    $payload = documentCalculationPayload([
        'base' => 'invoice',
        'overrides' => [
            'items' => [[
                'description' => 'Discounted', 'quantityMilli' => 1000, 'unit' => null,
                'unitPriceMinor' => 10000, 'discount' => ['type' => 'fixed', 'amountMinor' => 2000], 'taxRateBps' => 1000,
            ]],
        ],
    ]);

    $totals = (new DocumentCalculator)->calculate(BusinessDocument::fromArray($payload));

    expect($totals->subtotalMinor)->toBe(8000)
        ->and($totals->taxTotalMinor)->toBe(800)
        ->and($totals->grandTotalMinor)->toBe(8800);
});

it('applies a document discount before tax', function () {
    $payload = documentCalculationPayload([
        'base' => 'invoice',
        'overrides' => [
            'items' => [[
                'description' => 'Line', 'quantityMilli' => 1000, 'unit' => null,
                'unitPriceMinor' => 10000, 'discount' => null, 'taxRateBps' => 1000,
            ]],
            'documentDiscount' => ['type' => 'percent', 'valueBps' => 1000],
        ],
    ]);

    $totals = (new DocumentCalculator)->calculate(BusinessDocument::fromArray($payload));

    expect($totals->documentDiscountMinor)->toBe(1000)
        ->and($totals->taxTotalMinor)->toBe(900)
        ->and($totals->grandTotalMinor)->toBe(9900);
});

it('applies a document-level percentage tax', function () {
    $payload = documentCalculationPayload([
        'base' => 'invoice',
        'overrides' => [
            'items' => [[
                'description' => 'Line', 'quantityMilli' => 1000, 'unit' => null,
                'unitPriceMinor' => 10000, 'discount' => null, 'taxRateBps' => 0,
            ]],
            'documentTax' => ['type' => 'percent', 'valueBps' => 1000],
        ],
    ]);

    $totals = (new DocumentCalculator)->calculate(BusinessDocument::fromArray($payload));

    expect($totals->subtotalMinor)->toBe(10000)
        ->and($totals->taxTotalMinor)->toBe(1000)
        ->and($totals->grandTotalMinor)->toBe(11000)
        ->and($totals->lines[0]->taxRateBps)->toBe(1000)
        ->and($totals->lines[0]->taxMinor)->toBe(1000)
        ->and($totals->lines[0]->totalMinor)->toBe(11000)
        ->and($totals->taxBreakdown)->toBe([['rateBps' => 1000, 'baseMinor' => 10000, 'taxMinor' => 1000]]);
});

it('applies a fixed document-level tax amount across lines', function () {
    $payload = documentCalculationPayload([
        'base' => 'invoice',
        'overrides' => [
            'items' => [
                ['description' => 'Line A', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 6000, 'discount' => null, 'taxRateBps' => 0],
                ['description' => 'Line B', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 4000, 'discount' => null, 'taxRateBps' => 0],
            ],
            'documentTax' => ['type' => 'fixed', 'amountMinor' => 2000],
        ],
    ]);

    $totals = (new DocumentCalculator)->calculate(BusinessDocument::fromArray($payload));

    expect($totals->subtotalMinor)->toBe(10000)
        ->and($totals->taxTotalMinor)->toBe(2000)
        ->and($totals->grandTotalMinor)->toBe(12000)
        ->and($totals->lines[0]->taxMinor)->toBe(1200)
        ->and($totals->lines[0]->totalMinor)->toBe(7200)
        ->and($totals->lines[1]->taxMinor)->toBe(800)
        ->and($totals->lines[1]->totalMinor)->toBe(4800)
        ->and($totals->taxBreakdown)->toBe([['rateBps' => 0, 'baseMinor' => 10000, 'taxMinor' => 2000]]);
});

it('rejects a document whose total is zero', function () {
    $payload = documentCalculationPayload([
        'base' => 'invoice',
        'overrides' => [
            'items' => [[
                'description' => 'Free', 'quantityMilli' => 1000, 'unit' => null,
                'unitPriceMinor' => 0, 'discount' => null, 'taxRateBps' => 0,
            ]],
        ],
    ]);

    (new DocumentCalculator)->calculate(BusinessDocument::fromArray($payload));
})->throws(InvalidBusinessDocumentException::class, 'The document total must be greater than zero.');

it('rejects a line total above the supported maximum', function () {
    $payload = documentCalculationPayload([
        'base' => 'invoice',
        'overrides' => [
            'items' => [[
                'description' => 'Huge', 'quantityMilli' => 1000000, 'unit' => null,
                'unitPriceMinor' => 1000000000, 'discount' => null, 'taxRateBps' => 0,
            ]],
        ],
    ]);

    (new DocumentCalculator)->calculate(BusinessDocument::fromArray($payload));
})->throws(InvalidBusinessDocumentException::class, 'A line total is too large.');

it('rejects a document total above the supported maximum', function () {
    $items = array_fill(0, 3, [
        'description' => 'Large', 'quantityMilli' => 1000, 'unit' => null,
        'unitPriceMinor' => 1000000000, 'discount' => null, 'taxRateBps' => 0,
    ]);

    $payload = documentCalculationPayload(['base' => 'invoice', 'overrides' => ['items' => $items]]);

    (new DocumentCalculator)->calculate(BusinessDocument::fromArray($payload));
})->throws(InvalidBusinessDocumentException::class);

it('rejects an amount paid above the supported maximum', function () {
    $payload = documentCalculationPayload([
        'base' => 'invoice',
        'overrides' => ['amountPaidMinor' => 2000000001],
    ]);

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class);
