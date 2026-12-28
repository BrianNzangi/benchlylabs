<?php

use App\Actions\Tools\Pdf\OcrPdf;
use App\Contracts\Pdf\PdfOcrProcessor;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function ocrUpload(string $name): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, file_get_contents(base_path('tests/Fixtures/'.$name)));
}
function ocrOperation(string $fixture, int $pages, string $status): array
{
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = ocrUpload($fixture);
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markOcrInspected($operation, $fixture, $upload->getSize(), $pages, ['status' => $status, 'pages_needing_ocr' => $status === 'searchable' ? 0 : $pages, 'text_pages' => $status === 'searchable' ? $pages : 0, 'total_characters' => 0]);

    return [$manager, $operation, $state['capability']];
}
it('renders the operational OCR page', function () {
    $this->get('/pdf/ocr')->assertOk()->assertInertia(fn (Assert $page) => $page->component('tools/pdf/ocr')->where('limits.maxPages', 25)->where('seo.title', 'OCR PDF Online | Benchly Labs'));
});
it('classifies image-only and searchable PDFs during inspection', function (string $fixture, string $status) {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, in_array($fixture, ['ocr-image-only.pdf', 'ocr-mixed.pdf'], true) ? 2 : 1));
    app()->instance(PdfProcessor::class, $processor);
    $this->from('/pdf/ocr')->post('/pdf/ocr/inspect', ['file' => ocrUpload($fixture)])->assertSessionHasNoErrors();
    expect(session('ocrPdfInspection')['textStatus'])->toBe($status);
})->with([
    ['ocr-image-only.pdf', 'image_only'],
    ['ocr-mixed.pdf', 'mixed'],
    ['compress-text-heavy.pdf', 'searchable'],
]);
it('rejects encrypted PDFs before creating an OCR operation', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, true, null));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/pdf/ocr')
        ->post('/pdf/ocr/inspect', ['file' => ocrUpload('ocr-image-only.pdf')])
        ->assertRedirect('/pdf/ocr')
        ->assertSessionHasErrors(['file' => 'This PDF is password protected. Unlock it before running OCR.']);
});
it('rejects arbitrary OCR languages and engine controls', function () {
    $this->from('/pdf/ocr')->post('/pdf/ocr/process', ['operation' => '11111111-1111-4111-8111-111111111111', 'capability' => str_repeat('a', 64), 'language' => 'fra', 'dpi' => 1, 'psm' => 1, 'binary' => 'evil'])->assertSessionHasErrors(['language']);
});
it('creates a real searchable PDF with representative recognized text', function () {
    [$manager,$operation,$capability] = ocrOperation('ocr-image-only.pdf', 2, 'image_only');
    $result = (new OcrPdf($manager, app(PdfProcessor::class), app(PdfOcrProcessor::class), new PdfTextAnalyzer))->handle($operation->id, $capability, 'eng');
    expect($result['success'])->toBeTrue()->and($result['pageCount'])->toBe(2)->and($result['recognizedCharacters'])->toBeGreaterThan(30);
    $this->get($result['downloadUrl'])->assertDownload('ocr-image-only.pdf')->assertHeader('content-type', 'application/pdf')->assertHeader('cache-control', 'no-store, private')->assertHeader('x-content-type-options', 'nosniff');
});
it('refuses unnecessary OCR and requires an operation capability', function () {
    Storage::fake('tools');
    [$manager,$operation,$capability] = ocrOperation('compress-text-heavy.pdf', 1, 'searchable');
    expect(fn () => (new OcrPdf($manager, Mockery::mock(PdfProcessor::class), Mockery::mock(PdfOcrProcessor::class), new PdfTextAnalyzer))->handle($operation->id, $capability, 'eng'))->toThrow(Exception::class, 'already contains searchable text');
    expect(fn () => $manager->authorizeProcessing($operation->id, str_repeat('x', 64)))->toThrow(Exception::class);
});
