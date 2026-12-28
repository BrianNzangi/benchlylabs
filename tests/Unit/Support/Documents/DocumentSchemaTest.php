<?php

use App\Support\Documents\BusinessDocument;
use App\Support\Documents\DocumentTemplateRegistry;
use App\Support\Documents\DocumentType;
use App\Support\Documents\Exceptions\InvalidBusinessDocumentException;

function documentSchemaFixture(): array
{
    static $fixture;

    return $fixture ??= json_decode(
        (string) file_get_contents(dirname(__DIR__, 3).'/Fixtures/documents/calculations.json'),
        true,
        flags: JSON_THROW_ON_ERROR,
    );
}

function documentSchemaPayload(string $base = 'invoice'): array
{
    return documentSchemaFixture()['bases'][$base];
}

it('round-trips every document type through its canonical payload', function (string $base) {
    $payload = documentSchemaPayload($base);
    $document = BusinessDocument::fromArray($payload);

    expect($document->toArray())->toEqual($payload)
        ->and(BusinessDocument::fromArray($document->toArray())->toArray())->toEqual($payload);
})->with(['invoice', 'receipt', 'quotation']);

it('keeps the schema version and tax mode in the contract', function () {
    $payload = documentSchemaPayload();
    $payload['pricesIncludeTax'] = true;

    $document = BusinessDocument::fromArray($payload);

    expect($document->pricesIncludeTax)->toBeTrue()
        ->and($document->toArray()['pricesIncludeTax'])->toBeTrue()
        ->and($document->toArray()['version'])->toBe(BusinessDocument::SCHEMA_VERSION);
});

it('rejects unknown fields at every level', function (callable $mutate) {
    $payload = documentSchemaPayload();
    $mutate($payload);

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class)->with([
    'client totals' => [fn (array &$payload) => $payload['grandTotal'] = 1],
    'client logo path' => [fn (array &$payload) => $payload['logo'] = '/etc/passwd'],
    'unknown business field' => [fn (array &$payload) => $payload['business']['raw'] = 'x'],
    'unknown meta field' => [fn (array &$payload) => $payload['meta']['grandTotal'] = 1],
    'unknown item field' => [fn (array &$payload) => $payload['items'][0]['totalMinor'] = 1],
    'unknown payment field' => [fn (array &$payload) => $payload['payment']['secret'] = 'x'],
    'unknown charge field' => [fn (array &$payload) => $payload['charges'] = [['label' => 'Fee', 'amountMinor' => 1, 'tax' => 2]]],
]);

it('rejects unsupported versions, types, currencies, templates and paper sizes', function (callable $mutate) {
    $payload = documentSchemaPayload();
    $mutate($payload);

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class)->with([
    'missing version' => [fn (array &$payload) => $payload['version'] = 2],
    'unknown type' => [fn (array &$payload) => $payload['type'] = 'statement'],
    'unknown currency' => [fn (array &$payload) => $payload['currency'] = 'XYZ'],
    'unknown template' => [fn (array &$payload) => $payload['template'] = 'neon'],
    'unknown paper size' => [fn (array &$payload) => $payload['paperSize'] = 'a3'],
    'non boolean tax mode' => [fn (array &$payload) => $payload['pricesIncludeTax'] = 'yes'],
]);

it('requires business and customer identities', function () {
    $payload = documentSchemaPayload();
    $payload['business']['name'] = '   ';

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class, 'Enter the business name.');

it('requires a customer name for invoices', function () {
    $payload = documentSchemaPayload();
    $payload['customer']['name'] = '';

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class, 'Enter the customer name.');

it('allows a receipt without a named customer', function () {
    $payload = documentSchemaPayload('receipt');
    $payload['customer']['name'] = null;
    $payload['customer']['company'] = 'Walk-in';

    $document = BusinessDocument::fromArray($payload);

    expect($document->customer->name)->toBeNull()
        ->and($document->customer->displayName())->toBe('Walk-in');
});

it('rejects malformed contact details', function (callable $mutate, string $expected) {
    $payload = documentSchemaPayload();
    $mutate($payload);

    expect(fn () => BusinessDocument::fromArray($payload))
        ->toThrow(InvalidBusinessDocumentException::class, $expected);
})->with([
    'invalid email' => [fn (array &$payload) => $payload['customer']['email'] = 'not-an-email', 'Enter a valid email address.'],
    'long phone' => [fn (array &$payload) => $payload['business']['phone'] = str_repeat('9', 41), 'The business phone number must be 40 characters or fewer.'],
    'too many address lines' => [fn (array &$payload) => $payload['business']['addressLines'] = array_fill(0, 6, 'Line'), 'The address has too many lines.'],
]);

it('validates document dates', function (callable $mutate, string $message) {
    $payload = documentSchemaPayload();
    $mutate($payload);

    expect(fn () => BusinessDocument::fromArray($payload))
        ->toThrow(InvalidBusinessDocumentException::class, $message);
})->with([
    'impossible date' => [fn (array &$payload) => $payload['meta']['issueDate'] = '2026-02-31', 'Enter a valid issue date (YYYY-MM-DD).'],
    'wrong format' => [fn (array &$payload) => $payload['meta']['issueDate'] = '10/12/2026', 'Enter a valid issue date (YYYY-MM-DD).'],
    'due before issue' => [fn (array &$payload) => $payload['meta']['dueDate'] = '2026-12-09', 'The due date cannot be before the issue date.'],
]);

it('enforces type specific sections', function (callable $mutate) {
    $payload = documentSchemaPayload('receipt');
    $mutate($payload);

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class)->with([
    'receipt with invoice metadata' => [fn (array &$payload) => $payload['meta']['dueDate'] = '2027-01-09'],
    'receipt with acceptance' => [fn (array &$payload) => $payload['acceptance'] = ['statement' => 'Agreed', 'signatureLabel' => 'Signature', 'showDate' => true]],
    'receipt with payment instructions' => [fn (array &$payload) => $payload['payment']['instructions'] = 'Pay us'],
]);

it('rejects a quotation with an amount paid', function () {
    $payload = documentSchemaPayload('quotation');
    $payload['amountPaidMinor'] = 1000;

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class);

it('requires a valid quotation acceptance section when present', function () {
    $payload = documentSchemaPayload('quotation');
    $payload['acceptance'] = ['statement' => '  ', 'signatureLabel' => 'Signature', 'showDate' => true];

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class, 'Enter the acceptance statement.');

it('accepts a complete quotation acceptance section', function () {
    $payload = documentSchemaPayload('quotation');
    $payload['acceptance'] = ['statement' => 'I accept this quotation.', 'signatureLabel' => 'Authorised signature', 'showDate' => true];

    $document = BusinessDocument::fromArray($payload);

    expect($document->acceptance)->toBe([
        'statement' => 'I accept this quotation.',
        'signatureLabel' => 'Authorised signature',
        'showDate' => true,
    ]);
});

it('accepts document-level percentage and fixed tax settings', function () {
    $payload = documentSchemaPayload();
    $payload['documentTax'] = ['type' => 'percent', 'valueBps' => 1600];

    $document = BusinessDocument::fromArray($payload);

    expect($document->toArray()['documentTax'])->toBe(['type' => 'percent', 'valueBps' => 1600]);

    $payload['documentTax'] = ['type' => 'fixed', 'amountMinor' => 2500];

    expect(BusinessDocument::fromArray($payload)->toArray()['documentTax'])->toBe(['type' => 'fixed', 'amountMinor' => 2500]);
});

it('rejects invalid document-level tax settings', function (array $tax) {
    $payload = documentSchemaPayload();
    $payload['documentTax'] = $tax;

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class)->with([
    'unknown type' => [['type' => 'bogus', 'valueBps' => 100]],
    'negative percentage' => [['type' => 'percent', 'valueBps' => -1]],
    'negative amount' => [['type' => 'fixed', 'amountMinor' => -1]],
]);

it('accepts supported document font families and rejects unknown ones', function () {
    foreach (['inter', 'lora', 'jetbrains-mono', 'dejavu'] as $font) {
        $payload = documentSchemaPayload();
        $payload['fontFamily'] = $font;

        expect(BusinessDocument::fromArray($payload)->toArray()['fontFamily'])->toBe($font);
    }

    $payload = documentSchemaPayload();
    $payload['fontFamily'] = 'comic-sans';

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class, 'Choose a supported font.');

it('validates line item boundaries', function (callable $mutate, string $message) {
    $payload = documentSchemaPayload();
    $mutate($payload);

    expect(fn () => BusinessDocument::fromArray($payload))
        ->toThrow(InvalidBusinessDocumentException::class, $message);
})->with([
    'empty description' => [fn (array &$payload) => $payload['items'][0]['description'] = '', 'Enter the line item description.'],
    'zero quantity' => [fn (array &$payload) => $payload['items'][0]['quantityMilli'] = 0, 'The quantity is outside the allowed range.'],
    'quantity above max' => [fn (array &$payload) => $payload['items'][0]['quantityMilli'] = 1000001, 'The quantity is outside the allowed range.'],
    'negative price' => [fn (array &$payload) => $payload['items'][0]['unitPriceMinor'] = -1, 'The unit price is outside the allowed range.'],
    'tax above 100 percent' => [fn (array &$payload) => $payload['items'][0]['taxRateBps'] = 10001, 'The tax rate is outside the allowed range.'],
    'no items' => [fn (array &$payload) => $payload['items'] = [], 'Add at least one line item.'],
    'discount above 100 percent' => [fn (array &$payload) => $payload['items'][0]['discount'] = ['type' => 'percent', 'valueBps' => 10001], 'The line discount percentage is outside the allowed range.'],
    'unknown discount type' => [fn (array &$payload) => $payload['items'][0]['discount'] = ['type' => 'bogus'], 'The line discount is invalid.'],
]);

it('enforces configured document limits', function () {
    config(['documents.generation.max_line_items' => 1]);
    $payload = documentSchemaPayload();
    $payload['items'][] = $payload['items'][0];

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class, 'The document has too many line items.');

it('enforces configured charge limits', function () {
    config(['documents.generation.max_charges' => 1]);
    $payload = documentSchemaPayload();
    $payload['charges'] = [
        ['label' => 'Delivery', 'amountMinor' => 100],
        ['label' => 'Handling', 'amountMinor' => 100],
    ];

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class, 'There are too many additional charges.');

it('enforces payment method limits and lengths', function (callable $mutate) {
    $payload = documentSchemaPayload();
    $mutate($payload);

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class)->with([
    'too many methods' => [fn (array &$payload) => $payload['payment']['methods'] = ['A', 'B', 'C', 'D', 'E', 'F']],
    'method too long' => [fn (array &$payload) => $payload['payment']['methods'] = [str_repeat('x', 41)]],
    'invalid methods list' => [fn (array &$payload) => $payload['payment']['methods'] = 'Cash'],
]);

it('normalises optional payment data', function () {
    $document = BusinessDocument::fromArray(documentSchemaPayload('invoice'));

    expect($document->payment)->toBe([
        'instructions' => null,
        'bankDetails' => null,
        'methods' => [],
        'terms' => null,
    ]);
});

it('builds a sanitised download filename', function () {
    $payload = documentSchemaPayload();
    $payload['meta']['number'] = '../../INV: 001/2026';

    expect(BusinessDocument::fromArray($payload)->safeDownloadName())->toBe('invoice-inv-0012026.pdf');
});

it('returns a template that supports the document type and paper size', function () {
    $document = BusinessDocument::fromArray(documentSchemaPayload('quotation'));

    expect($document->template()->id)->toBe('standard')
        ->and($document->template()->supports(DocumentType::Quotation))->toBeTrue()
        ->and($document->template()->supportsPaper('letter'))->toBeTrue();
});

it('rejects a payload that is not an object', function () {
    BusinessDocument::fromArray(['invoice']);
})->throws(InvalidBusinessDocumentException::class, 'The document payload is invalid.');

it('keeps the template registry deterministic and type aware', function () {
    $registry = new DocumentTemplateRegistry;

    expect(array_keys($registry->all()))->toBe([
        'standard', 'compact', 'minimal', 'modern', 'professional', 'corporate', 'retail', 'service', 'simple',
    ])
        ->and($registry->catalog())->toHaveCount(9)
        ->and($registry->find('missing'))->toBeNull()
        ->and($registry->find('compact')->margins['top'])->toBe(36.0)
        ->and(array_column($registry->forType(DocumentType::Invoice), 'id'))->toBe(['standard', 'minimal', 'modern', 'professional', 'corporate'])
        ->and(array_column($registry->forType(DocumentType::Receipt), 'id'))->toBe(['standard', 'compact', 'modern', 'retail', 'service'])
        ->and(array_column($registry->forType(DocumentType::Quotation), 'id'))->toBe(['standard', 'modern', 'professional', 'corporate', 'simple']);

    foreach ($registry->forType(DocumentType::Invoice) as $template) {
        expect($template['supportedTypes'])->toContain(DocumentType::Invoice->value);
    }
});

it('accepts preset and custom accent colours', function () {
    $payload = documentSchemaPayload();
    $payload['accentColor'] = '#2563EB';

    expect(BusinessDocument::fromArray($payload)->toArray()['accentColor'])->toBe('#2563eb');

    $payload['accentColor'] = '#123456';

    expect(BusinessDocument::fromArray($payload)->toArray()['accentColor'])->toBe('#123456');
});

it('rejects malformed accent colours', function (string $color) {
    $payload = documentSchemaPayload();
    $payload['accentColor'] = $color;

    BusinessDocument::fromArray($payload);
})->throws(InvalidBusinessDocumentException::class, 'Choose a valid accent colour.')->with([
    'named colour' => ['red'],
    'short hex' => ['#12345'],
    'long hex' => ['#1234567'],
    'invalid digits' => ['#gggggg'],
]);
