<?php

use App\Actions\Tools\Pdf\ConvertPdfToWord;
use App\Contracts\Pdf\PdfOcrProcessor;
use App\Contracts\Pdf\PdfToWordConverter;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\DocxValidator;
use App\Services\Pdf\PdfInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function wordUpload(string $name): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, file_get_contents(base_path('tests/Fixtures/'.$name)));
}

function wordOperation(string $fixture, int $pages, string $documentType): array
{
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = wordUpload($fixture);
    $manager->storeInput($operation, $upload, 1);
    $status = $documentType === 'native' ? 'searchable' : $documentType;
    $state = $manager->markPdfToWordInspected($operation, $fixture, $upload->getSize(), $pages, [
        'status' => $status,
        'pages_needing_ocr' => $documentType === 'native' ? 0 : $pages,
        'text_pages' => $documentType === 'native' ? $pages : 0,
        'total_characters' => $documentType === 'native' ? 100 : 0,
    ]);

    return [$manager, $operation, $state['capability']];
}

it('renders the operational PDF to Word page', function () {
    $this->get('/pdf/to-word')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/to-word')
        ->where('tool.name', 'Convert to Word')
        ->where('limits.maxPages', 25)
        ->where('seo.title', 'PDF to Word Online | Benchly Labs'));
});

it('classifies native scanned and mixed PDFs during inspection', function (string $fixture, string $type, int $pages) {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, $pages));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/pdf/to-word')->post('/pdf/to-word/inspect', ['file' => wordUpload($fixture)])->assertSessionHasNoErrors();

    expect(session('pdfToWordInspection')['documentType'])->toBe($type)
        ->and(session('pdfToWordInspection')['ocrRequired'])->toBe($type !== 'native');
})->with([
    ['pdf-to-word-native.pdf', 'native', 2],
    ['ocr-image-only.pdf', 'image_only', 2],
    ['ocr-mixed.pdf', 'mixed', 2],
]);

it('rejects encrypted PDFs with the unlock guidance', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, true, null));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/pdf/to-word')->post('/pdf/to-word/inspect', ['file' => wordUpload('pdf-to-word-native.pdf')])
        ->assertRedirect('/pdf/to-word')
        ->assertSessionHasErrors(['file' => 'This PDF is password protected. Unlock it before converting it to Word.']);
});

it('rejects arbitrary converter and OCR controls', function () {
    $this->from('/pdf/to-word')->post('/pdf/to-word/process', [
        'operation' => '11111111-1111-4111-8111-111111111111',
        'capability' => str_repeat('a', 64),
        'language' => 'fra',
        'python' => 'evil',
        'xml' => '<w:document/>',
    ])->assertSessionHasErrors(['language']);
});

it('creates a real editable DOCX from a native PDF', function () {
    [$manager, $operation, $capability] = wordOperation('pdf-to-word-native.pdf', 2, 'native');
    $result = (new ConvertPdfToWord(
        $manager,
        app(PdfProcessor::class),
        app(PdfOcrProcessor::class),
        app(PdfToWordConverter::class),
        new DocxValidator,
    ))->handle($operation->id, $capability, null);

    expect($result['success'])->toBeTrue()
        ->and($result['documentType'])->toBe('native')
        ->and($result['paragraphCount'])->toBeGreaterThan(5)
        ->and($result['tableCount'])->toBeGreaterThanOrEqual(1)
        ->and($result['imageCount'])->toBeGreaterThanOrEqual(1)
        ->and($result['editableCharacters'])->toBeGreaterThan(100);

    $response = $this->get($result['downloadUrl']);
    $response->assertDownload('converted.docx')
        ->assertHeader('content-type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');

    $metadata = $manager->metadata($operation);
    $path = Storage::disk('tools')->path($operation->outputPath($metadata['outputs']['result-1']['path']));
    $zip = new ZipArchive;
    expect($zip->open($path))->toBeTrue();
    $document = (string) $zip->getFromName('word/document.xml');
    $zip->close();
    expect($document)->toContain('Quarterly Operations Report')->toContain('<w:tbl>');
});

it('uses OCR internally for a scanned PDF', function () {
    [$manager, $operation, $capability] = wordOperation('ocr-image-only.pdf', 2, 'image_only');
    $result = (new ConvertPdfToWord(
        $manager,
        app(PdfProcessor::class),
        app(PdfOcrProcessor::class),
        app(PdfToWordConverter::class),
        new DocxValidator,
    ))->handle($operation->id, $capability, 'eng');

    expect($result['success'])->toBeTrue()
        ->and($result['documentType'])->toBe('image_only')
        ->and($result['editableCharacters'])->toBeGreaterThan(30)
        ->and(Storage::disk('tools')->exists($operation->outputPath('word-source-searchable.pdf')))->toBeFalse();
});

it('combines native extraction and page-aware OCR for a mixed PDF', function () {
    [$manager, $operation, $capability] = wordOperation('ocr-mixed.pdf', 2, 'mixed');
    $result = (new ConvertPdfToWord(
        $manager,
        app(PdfProcessor::class),
        app(PdfOcrProcessor::class),
        app(PdfToWordConverter::class),
        new DocxValidator,
    ))->handle($operation->id, $capability, 'eng');

    expect($result['success'])->toBeTrue()
        ->and($result['documentType'])->toBe('mixed')
        ->and($result['pageCount'])->toBe(2)
        ->and($result['editableCharacters'])->toBeGreaterThan(30);
});

it('requires a valid operation capability', function () {
    Storage::fake('tools');
    [$manager, $operation] = wordOperation('pdf-to-word-native.pdf', 2, 'native');
    expect(fn () => $manager->authorizeProcessing($operation->id, str_repeat('x', 64)))->toThrow(Exception::class);
});
