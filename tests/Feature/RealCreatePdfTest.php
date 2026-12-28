<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspector;
use App\Services\Pdf\PdfTextAnalyzer;
use App\Services\Pdf\PopplerPdfRenderer;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

function realCreatePdfPng(): string
{
    $image = imagecreatetruecolor(240, 120);
    imagefill($image, 0, 0, imagecolorallocate($image, 37, 99, 235));
    ob_start();
    imagepng($image);
    $contents = ob_get_clean();
    imagedestroy($image);

    return $contents;
}

it('embeds a downloaded Google font in a real generated PDF', function () {
    $python = (string) config('pdf.create.python');
    if ($python === '' || ! is_file($python)) {
        $this->markTestSkipped('The configured PDF creation Python runtime is unavailable.');
    }
    $qpdf = (string) config('pdf.qpdf.binary');
    if (Process::run([$qpdf, '--version'])->failed()) {
        $this->markTestSkipped('The configured qpdf binary is unavailable.');
    }

    Storage::fake('tools');

    $document = [
        'name' => 'Embedded font test',
        'pageSize' => 'a4',
        'orientation' => 'portrait',
        'pages' => [['elements' => [
            ['type' => 'text', 'x' => 60, 'y' => 60, 'width' => 460, 'height' => 60, 'text' => "\u{0141}\u{00F3}d\u{017A} caf\u{00E9}", 'fontFamily' => 'inter', 'fontSize' => 24, 'bold' => true, 'italic' => true, 'color' => '#111827', 'align' => 'left', 'lineHeight' => 1.3, 'opacity' => 1],
        ]]],
    ];

    $this->from('/workspace/create')->post('/pdf/create', ['document' => json_encode($document)])
        ->assertRedirect('/workspace/create')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('createPdfResult');

    $result = session('createPdfResult');
    expect($result)->toMatchArray(['success' => true, 'filename' => 'embedded-font-test.pdf', 'pageCount' => 1]);

    $files = Storage::disk('tools')->allFiles();
    $output = collect($files)->first(fn (string $path): bool => str_ends_with($path, 'output/result.pdf'));
    expect($output)->not->toBeNull();
    $path = Storage::disk('tools')->path((string) $output);
    expect((int) filesize($path))->toBeGreaterThan(100000);

    $mutool = (string) config('pdf.compressor.binary');
    if (Process::run([$mutool, '--version'])->failed() === false) {
        $textLayer = (new PdfTextAnalyzer)->extractPage($path, 1);
        expect($textLayer)->toContain("\u{0141}\u{00F3}d\u{017A}");
    }
});

it('creates a real multi-page PDF with text shapes annotations and an image', function () {
    $python = (string) config('pdf.create.python');
    if ($python === '' || ! is_file($python)) {
        $this->markTestSkipped('The configured PDF creation Python runtime is unavailable.');
    }

    $qpdf = (string) config('pdf.qpdf.binary');
    if (Process::run([$qpdf, '--version'])->failed()) {
        $this->markTestSkipped('The configured qpdf binary is unavailable.');
    }

    Storage::fake('tools');

    $text = [
        'type' => 'text', 'x' => 60, 'y' => 60, 'width' => 460, 'height' => 50,
        'text' => 'CREATE PDF REAL TEST', 'fontFamily' => 'helvetica', 'fontSize' => 22,
        'bold' => true, 'italic' => false, 'color' => '#111827', 'align' => 'left',
        'lineHeight' => 1.3, 'opacity' => 1,
    ];

    $document = [
        'name' => 'Real create PDF',
        'pageSize' => 'a4',
        'orientation' => 'portrait',
        'pages' => [
            ['elements' => [
                $text,
                ['type' => 'text', 'x' => 60, 'y' => 110, 'width' => 460, 'height' => 40, 'text' => 'Accented café – naïve', 'fontFamily' => 'helvetica', 'fontSize' => 14, 'bold' => false, 'italic' => false, 'color' => '#2563eb', 'align' => 'left', 'lineHeight' => 1.3, 'opacity' => 1],
                ['type' => 'rectangle', 'x' => 60, 'y' => 160, 'width' => 180, 'height' => 80, 'opacity' => 1, 'fill' => '#2563eb', 'stroke' => '#111827', 'strokeWidth' => 2],
                ['type' => 'ellipse', 'x' => 260, 'y' => 160, 'width' => 120, 'height' => 80, 'opacity' => 0.6, 'fill' => '#f59e0b', 'stroke' => 'none', 'strokeWidth' => 2],
                ['type' => 'line', 'x' => 60, 'y' => 270, 'width' => 320, 'height' => 50, 'opacity' => 1, 'stroke' => '#dc2626', 'strokeWidth' => 3],
                ['type' => 'check', 'x' => 400, 'y' => 260, 'width' => 44, 'height' => 44, 'opacity' => 1, 'stroke' => '#16a34a', 'strokeWidth' => 2],
                ['type' => 'highlight', 'x' => 60, 'y' => 340, 'width' => 220, 'height' => 24, 'opacity' => 0.35, 'fill' => '#fde047'],
                ['type' => 'blackout', 'x' => 300, 'y' => 340, 'width' => 160, 'height' => 24, 'opacity' => 1, 'fill' => '#000000'],
                ['type' => 'image', 'x' => 60, 'y' => 400, 'width' => 240, 'height' => 120, 'opacity' => 1, 'image' => 0],
                ['type' => 'date', 'x' => 60, 'y' => 560, 'width' => 180, 'height' => 28, 'text' => '17/11/2026', 'fontFamily' => 'helvetica', 'fontSize' => 14, 'bold' => false, 'italic' => false, 'color' => '#6b7280', 'align' => 'left', 'lineHeight' => 1.3, 'opacity' => 1],
            ]],
            ['elements' => [
                ['type' => 'text', 'x' => 60, 'y' => 60, 'width' => 460, 'height' => 60, 'text' => 'Second page', 'fontFamily' => 'helvetica', 'fontSize' => 28, 'bold' => false, 'italic' => true, 'color' => '#111827', 'align' => 'center', 'lineHeight' => 1.3, 'opacity' => 1],
            ]],
        ],
    ];

    $response = $this->from('/workspace/create')->post('/pdf/create', [
        'document' => json_encode($document),
        'images' => [UploadedFile::fake()->createWithContent('image.png', realCreatePdfPng())],
    ]);

    $response->assertRedirect('/workspace/create')->assertSessionHasNoErrors()->assertSessionHas('createPdfResult');
    $result = session('createPdfResult');

    expect($result)->toMatchArray(['success' => true, 'filename' => 'real-create-pdf.pdf', 'pageCount' => 2, 'elementCount' => 11, 'imageCount' => 1]);

    $files = Storage::disk('tools')->allFiles();
    $output = collect($files)->first(fn (string $path): bool => str_ends_with($path, 'output/result.pdf'));
    expect($output)->not->toBeNull();

    $path = Storage::disk('tools')->path((string) $output);
    $inspection = (new PdfInspector(app(PdfProcessor::class)))->inspect($path);

    expect($inspection->valid)->toBeTrue()
        ->and($inspection->encrypted)->toBeFalse()
        ->and($inspection->pageCount)->toBe(2);

    $mutool = (string) config('pdf.compressor.binary');
    if (Process::run([$mutool, '--version'])->failed() === false) {
        $textLayer = (new PdfTextAnalyzer)->extractPage($path, 1);
        expect($textLayer)->toContain('CREATE PDF REAL TEST')
            ->and($textLayer)->toContain('Accented café');
    }

    $poppler = (string) config('pdf.renderer.binary');
    if (Process::run([$poppler, '-v'])->failed() === false) {
        $renderDirectory = storage_path('framework/testing/create-pdf-render-'.uniqid());
        $rendered = (new PopplerPdfRenderer)->render($path, $renderDirectory, [1], 72, 90);
        $dimensions = getimagesize($rendered[1]);
        expect([$dimensions[0], $dimensions[1]])->toBe([596, 842]);
        File::deleteDirectory($renderDirectory);
    }
});
