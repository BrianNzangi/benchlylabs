<?php

use App\Support\Pdf\CreatePdfDocument;
use App\Support\Pdf\Exceptions\InvalidCreatePdfDocumentException;

function createPdfTextElement(array $overrides = []): array
{
    return array_merge([
        'type' => 'text',
        'x' => 72,
        'y' => 72,
        'width' => 300,
        'height' => 48,
        'text' => 'Hello PDF',
        'fontFamily' => 'helvetica',
        'fontSize' => 18,
        'bold' => false,
        'italic' => false,
        'color' => '#111827',
        'align' => 'left',
        'lineHeight' => 1.3,
        'opacity' => 1,
    ], $overrides);
}

function createPdfDocumentPayload(array $overrides = []): array
{
    return array_merge([
        'name' => 'Quarterly report',
        'pageSize' => 'a4',
        'orientation' => 'portrait',
        'pages' => [['elements' => [createPdfTextElement()]]],
    ], $overrides);
}

it('normalizes a valid document and resolves page geometry', function () {
    $document = CreatePdfDocument::fromArray(createPdfDocumentPayload());
    $payload = $document->toArray();

    expect($document->name)->toBe('Quarterly report')
        ->and($document->pageSize)->toBe('a4')
        ->and($document->orientation)->toBe('portrait')
        ->and($document->elementCount)->toBe(1)
        ->and($document->imageCount)->toBe(0)
        ->and($document->pageWidth)->toBe(595.276)
        ->and($document->pageHeight)->toBe(841.89)
        ->and($document->safeDownloadName())->toBe('quarterly-report.pdf')
        ->and($payload['pages'][0]['elements'][0])->toMatchArray([
            'type' => 'text',
            'x' => 72.0,
            'y' => 72.0,
            'width' => 300.0,
            'height' => 48.0,
            'opacity' => 1.0,
            'fontSize' => 18,
            'align' => 'left',
        ]);
});

it('swaps page dimensions for landscape orientation', function () {
    $document = CreatePdfDocument::fromArray(createPdfDocumentPayload(['orientation' => 'landscape']));

    expect($document->pageWidth)->toBe(841.89)
        ->and($document->pageHeight)->toBe(595.276);
});

it('accepts Latin-1 and WinAnsi punctuation', function () {
    $document = CreatePdfDocument::fromArray(createPdfDocumentPayload([
        'name' => 'Résumé — café',
        'pages' => [['elements' => [createPdfTextElement(['text' => "Größe – naïve’s “quote”\nSecond line"])]]],
    ]));

    expect($document->pages[0]['elements'][0]['text'])->toContain('Größe');
});

it('accepts extended latin text with an embedded Google font', function () {
    $document = CreatePdfDocument::fromArray(createPdfDocumentPayload([
        'pages' => [['elements' => [createPdfTextElement(['text' => "\u{0141}\u{00F3}d\u{017A} caf\u{00E9}", 'fontFamily' => 'inter'])]]],
    ]));

    expect($document->pages[0]['elements'][0]['fontFamily'])->toBe('inter')
        ->and($document->pages[0]['elements'][0]['text'])->toContain("\u{0141}\u{00F3}d\u{017A}");

    expect(fn () => CreatePdfDocument::fromArray(createPdfDocumentPayload([
        'pages' => [['elements' => [createPdfTextElement(['text' => "\u{0141}\u{00F3}d\u{017A}", 'fontFamily' => 'helvetica'])]]],
    ])))->toThrow(InvalidCreatePdfDocumentException::class, 'printable Latin-1');
});

it('rejects documents that are outside the supported schema', function (array $payload, string $message) {
    expect(fn () => CreatePdfDocument::fromArray($payload))->toThrow(InvalidCreatePdfDocumentException::class, $message);
})->with([
    'unknown field' => [createPdfDocumentPayload(['extra' => true]), 'unsupported fields'],
    'empty pages' => [createPdfDocumentPayload(['pages' => []]), 'at least one page'],
    'blank name' => [createPdfDocumentPayload(['name' => '   ']), 'valid document name'],
    'unsupported page size' => [createPdfDocumentPayload(['pageSize' => 'legal']), 'supported page size'],
    'unsupported orientation' => [createPdfDocumentPayload(['orientation' => 'diagonal']), 'supported page orientation'],
    'unsupported element type' => [createPdfDocumentPayload(['pages' => [['elements' => [['type' => 'script']]]]]), 'not supported'],
    'unknown element field' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['raw' => 'BT /F1 Tf'])]]]]), 'unsupported fields'],
    'element outside page' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['x' => 500])]]]]), 'outside the page'],
    'zero sized text' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['width' => 0])]]]]), 'invalid size'],
    'empty text' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['text' => '   '])]]]]), 'Text elements must contain'],
    'non-latin text' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['text' => 'Hello 日本語'])]]]]), 'extended Latin'],
    'unsupported font' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['fontFamily' => '../../font'])]]]]), 'supported font'],
    'unsupported color' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['color' => 'red'])]]]]), 'valid color'],
    'bad alignment' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['align' => 'justify'])]]]]), 'valid text alignment'],
    'bad opacity' => [createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(['opacity' => 1.5])]]]]), 'invalid opacity'],
    'bad image index' => [createPdfDocumentPayload(['pages' => [['elements' => [[
        'type' => 'image', 'x' => 10, 'y' => 10, 'width' => 50, 'height' => 50, 'opacity' => 1, 'image' => 999,
    ]]]]]), 'image reference is invalid'],
]);

it('enforces page and element limits from configuration', function () {
    config(['pdf.create.max_pages' => 1]);
    expect(fn () => CreatePdfDocument::fromArray(createPdfDocumentPayload(['pages' => [['elements' => []], ['elements' => []]]])))
        ->toThrow(InvalidCreatePdfDocumentException::class, 'too many pages');

    config(['pdf.create.max_pages' => 20, 'pdf.create.max_elements_per_page' => 1]);
    expect(fn () => CreatePdfDocument::fromArray(createPdfDocumentPayload(['pages' => [['elements' => [createPdfTextElement(), createPdfTextElement()]]]])))
        ->toThrow(InvalidCreatePdfDocumentException::class, 'too many elements');
});

it('sanitizes download names and bounds the document name length', function () {
    $document = CreatePdfDocument::fromArray(createPdfDocumentPayload(['name' => '../../My Report: Final.pdf']));
    expect($document->safeDownloadName())->toBe('my-report-final.pdf');

    config(['pdf.create.max_name_length' => 5]);
    expect(fn () => CreatePdfDocument::fromArray(createPdfDocumentPayload(['name' => 'Too long'])))
        ->toThrow(InvalidCreatePdfDocumentException::class, 'valid document name');
});
