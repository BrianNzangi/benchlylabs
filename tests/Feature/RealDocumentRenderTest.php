<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Pdf\PopplerPdfRenderer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

function realDocumentPython(): string
{
    return (string) config('documents.generation.python');
}

function realDocumentDependenciesAvailable(): bool
{
    $python = realDocumentPython();
    $qpdf = (string) config('pdf.qpdf.binary');

    return $python !== ''
        && is_file($python)
        && Process::run([$qpdf, '--version'])->failed() === false;
}

function realDocumentPng(int $width = 240, int $height = 80): string
{
    $image = imagecreatetruecolor($width, $height);
    imagefill($image, 0, 0, imagecolorallocate($image, 15, 23, 42));
    ob_start();
    imagepng($image);
    $contents = ob_get_clean();
    imagedestroy($image);

    return $contents;
}

function realDocumentPayload(array $overrides = []): array
{
    return array_replace([
        'version' => 1,
        'type' => 'invoice',
        'currency' => 'NGN',
        'template' => 'standard',
        'paperSize' => 'a4',
        'pricesIncludeTax' => false,
        'business' => [
            'name' => 'Benchly Labs',
            'company' => 'Benchly Labs Limited',
            'addressLines' => ['12 Marina Road', 'Lagos Island', 'Lagos, Nigeria'],
            'email' => 'billing@benchlylabs.test',
            'phone' => '+234 801 234 5678',
            'website' => 'benchlylabs.test',
            'taxId' => 'TIN-12345678',
        ],
        'customer' => [
            'name' => 'Adaeze Okafor',
            'company' => 'ООО Ромашка',
            'addressLines' => ['45 Adeola Odeku Street', 'Victoria Island'],
            'email' => 'accounts@northwind.test',
            'phone' => null,
            'website' => null,
            'taxId' => null,
        ],
        'meta' => [
            'number' => 'INV-2026-0042',
            'issueDate' => '2026-12-10',
            'dueDate' => '2027-01-09',
            'reference' => null,
            'purchaseOrder' => null,
        ],
        'items' => [
            ['description' => 'Website design', 'quantityMilli' => 2000, 'unit' => 'hour', 'unitPriceMinor' => 50000, 'discount' => ['type' => 'percent', 'valueBps' => 1000], 'taxRateBps' => 750],
            ['description' => 'Hosting for ООО Ромашка', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 25000, 'discount' => null, 'taxRateBps' => 0],
            ['description' => 'Support plan', 'quantityMilli' => 1500, 'unit' => null, 'unitPriceMinor' => 20000, 'discount' => null, 'taxRateBps' => 750],
        ],
        'documentDiscount' => null,
        'charges' => [['label' => 'Courier delivery', 'amountMinor' => 5000]],
        'payment' => ['instructions' => null, 'bankDetails' => null, 'methods' => [], 'terms' => null],
        'notes' => 'Thank you for your business.',
        'terms' => null,
        'amountPaidMinor' => 50000,
    ], $overrides);
}

function realDocumentOutputPath(): string
{
    $output = collect(Storage::disk('tools')->allFiles())
        ->first(fn (string $path): bool => str_ends_with($path, 'output/result.pdf'));

    expect($output)->not->toBeNull();

    return Storage::disk('tools')->path((string) $output);
}

it('renders a real invoice with unicode text, a logo and an exact total', function () {
    if (! realDocumentDependenciesAvailable()) {
        $this->markTestSkipped('The configured document renderer runtime is unavailable.');
    }

    Storage::fake('tools');

    $this->from('/documents/invoice-generator')->post('/documents/render', [
        'document' => json_encode(realDocumentPayload()),
        'logo' => UploadedFile::fake()->createWithContent('logo.png', realDocumentPng()),
    ])->assertSessionHasNoErrors();

    $result = session('documentResult');

    expect($result)->toMatchArray([
        'success' => true,
        'filename' => 'invoice-inv-2026-0042.pdf',
        'pageCount' => 1,
        'itemCount' => 3,
    ])
        ->and($result['totals']['grandTotalMinor'])->toBe(159000)
        ->and($result['totals']['taxTotalMinor'])->toBe(9000)
        ->and($result['totals']['balanceDueMinor'])->toBe(109000)
        ->and($result['totals']['display']['grandTotal'])->toBe('₦1,590.00');

    $path = realDocumentOutputPath();
    $inspection = (new PdfInspector(app(PdfProcessor::class)))->inspect($path);

    expect($inspection->valid)->toBeTrue()
        ->and($inspection->encrypted)->toBeFalse()
        ->and($inspection->pageCount)->toBe(1);

    $size = filesize($path);
    expect($size)->toBeGreaterThan(10000);

    $mutool = (string) config('pdf.compressor.binary');
    if (Process::run([$mutool, '--version'])->failed() === false) {
        $text = (new PdfTextAnalyzer)->extractPage($path, 1);

        expect($text)->toContain('INVOICE')
            ->and($text)->toContain('INV-2026-0042')
            ->and($text)->toContain('Ромашка')
            ->and($text)->toContain('1,590.00')
            ->and($text)->toContain('Page 1 of 1');
    }

    $poppler = (string) config('pdf.renderer.binary');
    if (Process::run([$poppler, '-v'])->failed() === false) {
        $directory = storage_path('framework/testing/document-render-'.uniqid());
        $rendered = (new PopplerPdfRenderer)->render($path, $directory, [1], 72, 90);
        $dimensions = getimagesize($rendered[1]);

        expect([$dimensions[0], $dimensions[1]])->toBe([596, 842]);

        File::deleteDirectory($directory);
    }

    expect(collect(Storage::disk('tools')->allFiles())->contains(fn (string $path): bool => str_contains($path, 'document.json')))->toBeFalse();
});

it('paginates a long invoice and repeats the table header and page numbers', function () {
    if (! realDocumentDependenciesAvailable()) {
        $this->markTestSkipped('The configured document renderer runtime is unavailable.');
    }

    Storage::fake('tools');

    $items = [];
    for ($index = 1; $index <= 60; $index++) {
        $items[] = [
            'description' => 'Consulting engagement line '.$index,
            'quantityMilli' => 1000,
            'unit' => 'hour',
            'unitPriceMinor' => 10000,
            'discount' => null,
            'taxRateBps' => 0,
        ];
    }

    $this->from('/documents/invoice-generator')->post('/documents/render', [
        'document' => json_encode(realDocumentPayload([
            'items' => $items,
            'documentDiscount' => null,
            'charges' => [],
            'amountPaidMinor' => 0,
        ])),
    ])->assertSessionHasNoErrors();

    $result = session('documentResult');

    expect($result['pageCount'])->toBeGreaterThanOrEqual(2)
        ->and($result['totals']['grandTotalMinor'])->toBe(600000);

    $path = realDocumentOutputPath();
    $inspection = (new PdfInspector(app(PdfProcessor::class)))->inspect($path);

    expect($inspection->pageCount)->toBe($result['pageCount']);

    $mutool = (string) config('pdf.compressor.binary');
    if (Process::run([$mutool, '--version'])->failed() === false) {
        $text = (new PdfTextAnalyzer)->extractPage($path, 2);

        expect($text)->toContain('Page 2 of '.$result['pageCount'])
            ->and($text)->toContain('DESCRIPTION')
            ->and($text)->toContain('Consulting engagement line');
    }
});

it('fails safely when the bundled font cannot render a character', function () {
    if (! realDocumentDependenciesAvailable()) {
        $this->markTestSkipped('The configured document renderer runtime is unavailable.');
    }

    Storage::fake('tools');

    $this->from('/documents/invoice-generator')->post('/documents/render', [
        'document' => json_encode(realDocumentPayload([
            'customer' => [
                'name' => '客户名称',
                'company' => null,
                'addressLines' => [],
                'email' => null,
                'phone' => null,
                'website' => null,
                'taxId' => null,
            ],
        ])),
    ])->assertRedirect('/documents/invoice-generator')
        ->assertSessionHasErrors(['document' => 'Some characters in this document are not supported by the PDF font.']);

    expect(Storage::disk('tools')->allFiles())->toBeEmpty();
});

it('renders a real receipt with tax, a fixed discount and change returned', function () {
    if (! realDocumentDependenciesAvailable()) {
        $this->markTestSkipped('The configured document renderer runtime is unavailable.');
    }

    Storage::fake('tools');

    $payload = [
        'version' => 1,
        'type' => 'receipt',
        'currency' => 'GHS',
        'template' => 'retail',
        'paperSize' => 'letter',
        'pricesIncludeTax' => false,
        'business' => [
            'name' => 'Benchly Labs', 'company' => 'Benchly Labs Limited',
            'addressLines' => ['12 Marina Road'], 'email' => null, 'phone' => null, 'website' => null, 'taxId' => null,
        ],
        'customer' => [
            'name' => 'Kofi Mensah', 'company' => null, 'addressLines' => [],
            'email' => null, 'phone' => null, 'website' => null, 'taxId' => null,
        ],
        'meta' => [
            'number' => 'RCT-2026-0099', 'issueDate' => '2026-12-10',
            'paymentDate' => '2026-12-10', 'reference' => 'TX-7788',
        ],
        'items' => [
            ['description' => 'Consultation', 'quantityMilli' => 2000, 'unit' => 'hour', 'unitPriceMinor' => 2500, 'discount' => null, 'taxRateBps' => 1250],
            ['description' => 'Materials', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 4000, 'discount' => null, 'taxRateBps' => 0],
        ],
        'documentDiscount' => ['type' => 'fixed', 'amountMinor' => 500],
        'charges' => [],
        'payment' => ['method' => 'Mobile money', 'reference' => null],
        'notes' => null,
        'thankYou' => 'See you again.',
        'refundPolicy' => 'Refunds within 14 days.',
        'amountPaidMinor' => 10000,
    ];

    $this->from('/documents/receipt-generator')->post('/documents/render', [
        'document' => json_encode($payload),
    ])->assertSessionHasNoErrors();

    $result = session('documentResult');

    expect($result)->toMatchArray(['success' => true, 'filename' => 'receipt-rct-2026-0099.pdf', 'pageCount' => 1, 'itemCount' => 2])
        ->and($result['totals']['grandTotalMinor'])->toBe(9090)
        ->and($result['totals']['taxTotalMinor'])->toBe(590)
        ->and($result['totals']['changeMinor'])->toBe(910)
        ->and($result['totals']['display']['grandTotal'])->toBe('₵90.90');

    $path = realDocumentOutputPath();
    $inspection = (new PdfInspector(app(PdfProcessor::class)))->inspect($path);

    expect($inspection->valid)->toBeTrue()->and($inspection->pageCount)->toBe(1);

    $mutool = (string) config('pdf.compressor.binary');
    if (Process::run([$mutool, '--version'])->failed() === false) {
        $text = (new PdfTextAnalyzer)->extractPage($path, 1);

        expect($text)->toContain('RECEIPT')
            ->and($text)->toContain('RCT-2026-0099')
            ->and($text)->toContain('Change returned')
            ->and($text)->toContain('Mobile money')
            ->and($text)->toContain('Refunds within 14 days.')
            ->and($text)->not->toContain('Page 1 of');
    }
});

it('renders a real quotation with scope, terms and an acceptance section', function () {
    if (! realDocumentDependenciesAvailable()) {
        $this->markTestSkipped('The configured document renderer runtime is unavailable.');
    }

    Storage::fake('tools');

    $payload = [
        'version' => 1,
        'type' => 'quotation',
        'currency' => 'EUR',
        'template' => 'modern',
        'paperSize' => 'letter',
        'pricesIncludeTax' => false,
        'business' => [
            'name' => 'Benchly Labs', 'company' => 'Benchly Labs Limited',
            'addressLines' => ['12 Marina Road'], 'email' => null, 'phone' => null, 'website' => null, 'taxId' => null,
        ],
        'customer' => [
            'name' => 'Ada Lovelace', 'company' => 'Analytical Ltd', 'addressLines' => ['9 Engine Road'],
            'email' => null, 'phone' => null, 'website' => null, 'taxId' => null,
        ],
        'meta' => [
            'number' => 'QUO-2026-0101', 'issueDate' => '2026-12-10',
            'validUntil' => '2027-01-09', 'reference' => null, 'projectName' => 'Website redesign',
        ],
        'items' => [
            ['description' => 'Design and build', 'quantityMilli' => 1000, 'unit' => null, 'unitPriceMinor' => 250000, 'discount' => null, 'taxRateBps' => 2000],
        ],
        'documentDiscount' => null,
        'charges' => [['label' => 'Travel', 'amountMinor' => 15000]],
        'payment' => ['terms' => '50% on acceptance.'],
        'notes' => null,
        'terms' => 'Prices exclude third-party licences.',
        'scope' => 'Design and build the marketing site.',
        'deliveryTerms' => 'Six weeks from acceptance.',
        'validityConditions' => 'Valid for 30 days.',
        'acceptance' => [
            'statement' => 'I accept this quotation.',
            'signatureLabel' => 'Authorised signature',
            'showDate' => true,
        ],
    ];

    $this->from('/documents/quotation-generator')->post('/documents/render', [
        'document' => json_encode($payload),
    ])->assertSessionHasNoErrors();

    $result = session('documentResult');

    expect($result)->toMatchArray(['success' => true, 'filename' => 'quotation-quo-2026-0101.pdf', 'pageCount' => 1, 'itemCount' => 1])
        ->and($result['totals']['grandTotalMinor'])->toBe(315000)
        ->and($result['totals']['taxTotalMinor'])->toBe(50000)
        ->and($result['totals']['display']['grandTotal'])->toBe('€3,150.00');

    $path = realDocumentOutputPath();
    $inspection = (new PdfInspector(app(PdfProcessor::class)))->inspect($path);

    expect($inspection->valid)->toBeTrue()->and($inspection->pageCount)->toBe(1);

    $mutool = (string) config('pdf.compressor.binary');
    if (Process::run([$mutool, '--version'])->failed() === false) {
        $text = (new PdfTextAnalyzer)->extractPage($path, 1);

        expect($text)->toContain('QUOTATION')
            ->and($text)->toContain('Prepared for')
            ->and($text)->toContain('Scope of work')
            ->and($text)->toContain('Delivery terms')
            ->and($text)->toContain('Acceptance')
            ->and($text)->toContain('I accept this quotation.')
            ->and($text)->toContain('3,150.00')
            ->and($text)->toContain('Page 1 of 1');
    }
});
