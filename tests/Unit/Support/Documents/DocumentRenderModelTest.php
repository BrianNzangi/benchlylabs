<?php

use App\Support\Documents\BusinessDocument;
use App\Support\Documents\DocumentCalculator;
use App\Support\Documents\DocumentRenderModel;

function documentRenderFixture(): array
{
    static $fixture;

    return $fixture ??= json_decode(
        (string) file_get_contents(dirname(__DIR__, 3).'/Fixtures/documents/calculations.json'),
        true,
        flags: JSON_THROW_ON_ERROR,
    );
}

function documentRenderPayload(string $base, array $overrides = []): array
{
    $fixture = documentRenderFixture();

    return array_replace($fixture['bases'][$base], $overrides);
}

function documentRenderModel(array $payload): array
{
    $document = BusinessDocument::fromArray($payload);

    return (new DocumentRenderModel($document, (new DocumentCalculator)->calculate($document)))->toArray();
}

it('builds an invoice render model with a complete totals block', function () {
    $model = documentRenderModel(documentRenderPayload('invoice', [
        'items' => [[
            'description' => 'Consulting', 'quantityMilli' => 2000, 'unit' => 'hour',
            'unitPriceMinor' => 150000, 'discount' => ['type' => 'percent', 'valueBps' => 500], 'taxRateBps' => 750,
        ]],
        'charges' => [['label' => 'Delivery', 'amountMinor' => 2500]],
        'amountPaidMinor' => 100000,
    ]));

    expect($model['title'])->toBe('INVOICE')
        ->and($model['documentNumber'])->toBe(['label' => 'Invoice number', 'value' => 'INV-001'])
        ->and($model['page']['label'])->toBe('A4')
        ->and($model['customer']['label'])->toBe('Bill to')
        ->and($model['customer']['name'])->toBe('Analytical Ltd')
        ->and($model['meta'][0])->toBe(['label' => 'Issue date', 'value' => '10 Dec 2026'])
        ->and($model['meta'][1])->toBe(['label' => 'Due date', 'value' => '09 Jan 2027'])
        ->and($model['items']['showUnit'])->toBeTrue()
        ->and($model['items']['showDiscount'])->toBeFalse()
        ->and($model['items']['showTax'])->toBeFalse()
        ->and($model['items']['rows'][0])->toMatchArray([
            'quantity' => '2', 'unit' => 'hour', 'unitPrice' => '$1,500.00',
            'discount' => '$150.00', 'tax' => '7.5%', 'total' => '$3,000.00',
        ]);

    $rows = collect($model['totals']['rows'])->map(fn (array $row): string => $row['label'].'|'.$row['value'])->all();

    expect($rows)->toBe([
        'Subtotal|$3,000.00',
        'Discount|-$150.00',
        'Tax|$213.75',
        'Delivery|$25.00',
        'Total|$3,088.75',
    ])
        ->and($model['totals']['rows'][4]['emphasis'])->toBeTrue()
        ->and($model['totals']['balanceRows'])->toBe([
            ['label' => 'Amount paid', 'value' => '$1,000.00', 'emphasis' => false],
            ['label' => 'Balance due', 'value' => '$2,088.75', 'emphasis' => true],
        ]);
});

it('labels tax as included when prices are tax inclusive', function () {
    $model = documentRenderModel(documentRenderPayload('invoice', [
        'pricesIncludeTax' => true,
        'items' => [[
            'description' => 'Inclusive', 'quantityMilli' => 1000, 'unit' => null,
            'unitPriceMinor' => 10000, 'discount' => null, 'taxRateBps' => 1000,
        ]],
    ]));

    $labels = collect($model['totals']['rows'])->pluck('label')->all();

    expect($labels)->toBe(['Subtotal (incl. tax)', 'Tax included', 'Total'])
        ->and($model['totals']['rows'][0]['value'])->toBe('$100.00')
        ->and($model['totals']['rows'][1]['value'])->toBe('$9.09');
});

it('labels each tax rate when more than one rate is used', function () {
    $model = documentRenderModel(documentRenderPayload('invoice', [
        'items' => [
            ['description' => 'A', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 1000, 'discount' => null, 'taxRateBps' => 750],
            ['description' => 'B', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 1000, 'discount' => null, 'taxRateBps' => 1500],
        ],
    ]));

    $labels = collect($model['totals']['rows'])->pluck('label')->all();

    expect($labels)->toBe(['Subtotal', 'Tax (7.5%)', 'Tax (15%)', 'Total']);
});

it('builds a receipt render model with change and receipt sections', function () {
    $model = documentRenderModel(documentRenderPayload('receipt', [
        'items' => [[
            'description' => 'Service', 'quantityMilli' => 1000, 'unit' => null,
            'unitPriceMinor' => 50000, 'discount' => null, 'taxRateBps' => 0,
        ]],
        'amountPaidMinor' => 60000,
        'notes' => 'Thanks for visiting.',
        'thankYou' => 'See you again.',
        'refundPolicy' => 'Refunds within 14 days.',
    ]));

    expect($model['customer']['label'])->toBe('Customer')
        ->and($model['totals']['balanceRows'])->toBe([
            ['label' => 'Amount received', 'value' => '$600.00', 'emphasis' => false],
            ['label' => 'Change returned', 'value' => '$100.00', 'emphasis' => false],
        ])
        ->and(collect($model['sections'])->pluck('title')->all())->toBe(['Notes', 'Thank you', 'Refund and return policy'])
        ->and($model['acceptance'])->toBeNull();
});

it('builds a quotation render model with scope and acceptance', function () {
    $model = documentRenderModel(documentRenderPayload('quotation', [
        'scope' => 'Design and build the marketing site.',
        'deliveryTerms' => 'Six weeks from acceptance.',
        'validityConditions' => 'Valid for 30 days.',
        'acceptance' => ['statement' => 'I accept this quotation.', 'signatureLabel' => 'Authorised signature', 'showDate' => true],
        'payment' => ['terms' => '50% deposit.'],
    ]));

    expect($model['customer']['label'])->toBe('Prepared for')
        ->and(collect($model['sections'])->pluck('title')->all())->toBe([
            'Scope of work', 'Payment terms', 'Delivery terms', 'Validity',
        ])
        ->and($model['acceptance'])->toBe([
            'statement' => 'I accept this quotation.',
            'signatureLabel' => 'Authorised signature',
            'showDate' => true,
        ])
        ->and($model['totals']['balanceRows'])->toBe([]);
});

it('omits optional item columns when no line uses them', function () {
    $model = documentRenderModel(documentRenderPayload('invoice', [
        'items' => [[
            'description' => 'Plain', 'quantityMilli' => 1000, 'unit' => null,
            'unitPriceMinor' => 1000, 'discount' => null, 'taxRateBps' => 0,
        ]],
    ]));

    expect($model['items']['showUnit'])->toBeFalse()
        ->and($model['items']['showDiscount'])->toBeFalse()
        ->and($model['items']['showTax'])->toBeFalse()
        ->and($model['sections'])->toBe([]);
});

it('applies a chosen accent colour to the resolved template', function () {
    $model = documentRenderModel(documentRenderPayload('invoice', ['accentColor' => '#b91c1c']));

    expect($model['template']['accentColor'])->toBe('#b91c1c')
        ->and($model['template']['id'])->toBe('standard');
});
