<?php

use App\Actions\Tools\Pdf\ConvertPdfToWord;
use App\Contracts\Pdf\DocxToDocConverter;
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
    $this->get('/workspace/to-word')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/to-word')
        ->where('tool.name', 'Convert to Word')
        ->where('limits.maxFiles', 5)
        ->where('limits.maxPages', 25)
        ->where('limits.maxTotalPages', 50)
        ->where('limits.maxOcrPages', 10)
        ->where('limits.maxFileSizeBytes', 20 * 1024 * 1024)
        ->where('limits.maxOperationSizeBytes', 50 * 1024 * 1024)
        ->where('seo.title', 'Free PDF to Word Converter Online | Benchly Labs'));
});

it('classifies native scanned and mixed PDFs during inspection', function (string $fixture, string $type, int $pages) {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, $pages));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/to-word')->post('/pdf/to-word/inspect', ['files' => [wordUpload($fixture)]])->assertSessionHasNoErrors();

    expect(session('pdfToWordInspection.files.0.documentType'))->toBe($type)
        ->and(session('pdfToWordInspection.files.0.ocrRequired'))->toBe($type !== 'native')
        ->and(session('pdfToWordInspection.documentType'))->toBe($type)
        ->and(session('pdfToWordInspection.ocrRequired'))->toBe($type !== 'native');
})->with([
    ['pdf-to-word-native.pdf', 'native', 2],
    ['ocr-image-only.pdf', 'image_only', 2],
    ['ocr-mixed.pdf', 'mixed', 2],
]);

it('inspects multiple PDFs together and enforces the free batch limit', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->times(8)->andReturn(new PdfInspection(true, false, 2));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/to-word')->post('/pdf/to-word/inspect', [
        'files' => [wordUpload('pdf-to-word-native.pdf'), wordUpload('pdf-to-word-native.pdf')],
    ])->assertSessionHasNoErrors();
    expect(session('pdfToWordInspection.files'))->toHaveCount(2)
        ->and(session('pdfToWordInspection.pageCount'))->toBe(4);

    $this->from('/workspace/to-word')->post('/pdf/to-word/inspect', [
        'files' => array_fill(0, 6, wordUpload('pdf-to-word-native.pdf')),
    ])->assertSessionHasErrors('files');
});

it('caps OCR pages and file sizes for free conversions', function () {
    Storage::fake('tools');
    config(['pdf.to_word.max_ocr_pages' => 1, 'pdf.to_word.max_file_size_mb' => 1]);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->twice()->andReturn(new PdfInspection(true, false, 2));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/to-word')->post('/pdf/to-word/inspect', [
        'files' => [wordUpload('ocr-image-only.pdf')],
    ])->assertSessionHasErrors(['files' => 'Scanned pages with OCR are limited to 1 page per conversion.']);

    $oversized = UploadedFile::fake()->createWithContent('huge.pdf', file_get_contents(base_path('tests/Fixtures/pdf-to-word-native.pdf')).str_repeat(' ', 2 * 1024 * 1024));
    $this->from('/workspace/to-word')->post('/pdf/to-word/inspect', [
        'files' => [$oversized],
    ])->assertSessionHasErrors('files.0');
});

it('rejects encrypted PDFs with the unlock guidance', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, true, null));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/to-word')->post('/pdf/to-word/inspect', ['files' => [wordUpload('pdf-to-word-native.pdf')]])
        ->assertRedirect('/workspace/to-word')
        ->assertSessionHasErrors(['files' => 'This PDF is password protected. Unlock it before converting it to Word.']);
});

it('rejects arbitrary converter and OCR controls', function () {
    $this->from('/workspace/to-word')->post('/pdf/to-word/process', [
        'operation' => '11111111-1111-4111-8111-111111111111',
        'capability' => str_repeat('a', 64),
        'language' => 'fra',
        'python' => 'evil',
        'xml' => '<w:document/>',
    ])->assertSessionHasErrors(['language']);

    $this->from('/workspace/to-word')->post('/pdf/to-word/process', [
        'operation' => '11111111-1111-4111-8111-111111111111',
        'capability' => str_repeat('a', 64),
        'output_format' => 'pdf',
        'output_name' => str_repeat('a', 101),
    ])->assertSessionHasErrors(['output_format', 'output_name']);
});

it('uses a custom output file name for converted documents', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('report.pdf', file_get_contents(base_path('tests/Fixtures/pdf-to-word-native.pdf')));
    $manager->storeInput($operation, $upload, 1);
    $files = [['id' => 'file-1', 'position' => 1, 'name' => 'report.pdf', 'size' => $upload->getSize(), 'pageCount' => 2, 'documentType' => 'native', 'ocrRequired' => false, 'pagesNeedingOcr' => 0]];
    $state = $manager->markPdfToWordInspected($operation, 'report.pdf', $upload->getSize(), 2, ['status' => 'searchable', 'pages_needing_ocr' => 0, 'text_pages' => 2, 'total_characters' => 100], $files);

    $result = app(ConvertPdfToWord::class)->handle($operation->id, $state['capability'], null, 'docx', 'Annual Report');

    expect($result['filename'])->toBe('annual-report.docx')
        ->and($result['files'][0]['filename'])->toBe('annual-report.docx');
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
    $response->assertDownload('pdf-to-word-native.docx')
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

it('converts multiple PDFs into named Word files with a ZIP download', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $uploadA = UploadedFile::fake()->createWithContent('quarterly report.pdf', file_get_contents(base_path('tests/Fixtures/pdf-to-word-native.pdf')));
    $uploadB = UploadedFile::fake()->createWithContent('quarterly report.pdf', file_get_contents(base_path('tests/Fixtures/pdf-to-word-native.pdf')));
    $manager->storeInput($operation, $uploadA, 1);
    $manager->storeInput($operation, $uploadB, 2);
    $files = [
        ['id' => 'file-1', 'position' => 1, 'name' => 'quarterly report.pdf', 'size' => $uploadA->getSize(), 'pageCount' => 2, 'documentType' => 'native', 'ocrRequired' => false, 'pagesNeedingOcr' => 0],
        ['id' => 'file-2', 'position' => 2, 'name' => 'quarterly report.pdf', 'size' => $uploadB->getSize(), 'pageCount' => 2, 'documentType' => 'native', 'ocrRequired' => false, 'pagesNeedingOcr' => 0],
    ];
    $state = $manager->markPdfToWordInspected($operation, 'quarterly report.pdf', $uploadA->getSize() + $uploadB->getSize(), 4, ['status' => 'searchable', 'pages_needing_ocr' => 0, 'text_pages' => 4, 'total_characters' => 200], $files);

    $result = app(ConvertPdfToWord::class)->handle($operation->id, $state['capability'], null);

    expect($result['files'])->toHaveCount(2)
        ->and(array_column($result['files'], 'filename'))->toBe(['quarterly-report-1.docx', 'quarterly-report-2.docx'])
        ->and($result['downloadUrl'])->toBeNull()
        ->and($result['downloadAllUrl'])->not->toBeNull()
        ->and($result['pageCount'])->toBe(4);
    $zip = new ZipArchive;
    expect($zip->open(Storage::disk('tools')->path($operation->outputPath('quarterly-report.zip'))))->toBeTrue()
        ->and([$zip->getNameIndex(0), $zip->getNameIndex(1)])->toBe(['quarterly-report-1.docx', 'quarterly-report-2.docx']);
    $zip->close();
});

it('converts to legacy .doc format through the configured converter', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('report.pdf', file_get_contents(base_path('tests/Fixtures/pdf-to-word-native.pdf')));
    $manager->storeInput($operation, $upload, 1);
    $files = [['id' => 'file-1', 'position' => 1, 'name' => 'report.pdf', 'size' => $upload->getSize(), 'pageCount' => 2, 'documentType' => 'native', 'ocrRequired' => false, 'pagesNeedingOcr' => 0]];
    $state = $manager->markPdfToWordInspected($operation, 'report.pdf', $upload->getSize(), 2, ['status' => 'searchable', 'pages_needing_ocr' => 0, 'text_pages' => 2, 'total_characters' => 100], $files);
    $docConverter = Mockery::mock(DocxToDocConverter::class);
    $docConverter->shouldReceive('convert')->once()->withArgs(function (string $input, string $output, string $profile): bool {
        expect(is_file($input))->toBeTrue()
            ->and(dirname($output))->toBe(dirname($input));
        file_put_contents($output, "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1".str_repeat('doc', 40));

        return true;
    });
    app()->instance(DocxToDocConverter::class, $docConverter);

    $result = app(ConvertPdfToWord::class)->handle($operation->id, $state['capability'], null, 'doc');

    expect($result['outputFormat'])->toBe('doc')
        ->and($result['filename'])->toBe('report.doc')
        ->and($result['files'][0]['filename'])->toBe('report.doc')
        ->and($result['downloadUrl'])->not->toBeNull();
    $this->get($result['downloadUrl'])->assertDownload('report.doc')
        ->assertHeader('content-type', 'application/msword');
});

it('requires a valid operation capability', function () {
    Storage::fake('tools');
    [$manager, $operation] = wordOperation('pdf-to-word-native.pdf', 2, 'native');
    expect(fn () => $manager->authorizeProcessing($operation->id, str_repeat('x', 64)))->toThrow(Exception::class);
});
