<?php

use App\Actions\Tools\Pdf\ConvertPdfToJpg;
use App\Contracts\Pdf\PdfRenderer;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function createJpeg(string $path, int $width = 8, int $height = 6): void
{
    $image = imagecreatetruecolor($width, $height);
    imagefill($image, 0, 0, imagecolorallocate($image, 255, 255, 255));
    imagejpeg($image, $path, 85);
    imagedestroy($image);
}

function inspectedPdfOperation(int $pageCount): array
{
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = UploadedFile::fake()->createWithContent('source.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));
    $manager->storeInput($operation, $upload, 1);
    $state = $manager->markInspected($operation, 'source.pdf', $upload->getSize(), $pageCount);

    return [$manager, $operation, $state['capability']];
}

it('renders the operational PDF to JPG page with configured limits', function () {
    $this->get('/workspace/to-jpg')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/to-jpg')
        ->where('limits.maxRenderPages', 50)
        ->where('limits.maxFileSizeBytes', 50 * 1024 * 1024));
});

it('inspects an unencrypted PDF and rejects an encrypted PDF with safe guidance', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 3));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/to-jpg')->post('/pdf/to-jpg/inspect', [
        'file' => UploadedFile::fake()->createWithContent('report.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf'))),
    ])->assertRedirect('/workspace/to-jpg')->assertSessionHas('pdfToJpgInspection', fn (array $value): bool => $value['pageCount'] === 3 && strlen($value['capability']) === 64);

    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, true, null));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/to-jpg')->post('/pdf/to-jpg/inspect', [
        'file' => UploadedFile::fake()->createWithContent('locked.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf'))),
    ])->assertRedirect('/workspace/to-jpg')->assertSessionHasErrors(['file' => 'This PDF is password protected. Unlock it before converting it to JPG.']);
});

it('converts all pages to a validated flat ZIP with original page names', function () {
    Storage::fake('tools');
    [$manager, $operation, $capability] = inspectedPdfOperation(3);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 3));
    $renderer = Mockery::mock(PdfRenderer::class);
    $renderer->shouldReceive('render')->once()->withArgs(function (string $source, string $directory, array $pages, int $dpi, int $quality): bool {
        expect($pages)->toBe([1, 2, 3])->and($dpi)->toBe(150)->and($quality)->toBe(85);
        mkdir($directory, 0700, true);
        foreach ($pages as $page) {
            createJpeg($directory.DIRECTORY_SEPARATOR."rendered-{$page}.jpg");
        }

        return true;
    })->andReturnUsing(fn (string $source, string $directory, array $pages): array => array_combine($pages, array_map(fn (int $page): string => $directory.DIRECTORY_SEPARATOR."rendered-{$page}.jpg", $pages)));

    $result = (new ConvertPdfToJpg($manager, $processor, $renderer))->handle($operation->id, $capability, 'all', null, 'standard');

    expect($result->filename)->toBe('source.zip')->and($result->imageCount)->toBe(3)->and($result->outputType)->toBe('zip');
    $zip = new ZipArchive;
    expect($zip->open(Storage::disk('tools')->path($operation->outputPath('result.zip'))))->toBeTrue()
        ->and($zip->numFiles)->toBe(3)
        ->and([$zip->getNameIndex(0), $zip->getNameIndex(1), $zip->getNameIndex(2)])->toBe(['page-001.jpg', 'page-002.jpg', 'page-003.jpg']);
    $zip->close();
});

it('normalizes selected pages and returns a direct JPG for one source page', function () {
    Storage::fake('tools');
    [$manager, $operation, $capability] = inspectedPdfOperation(5);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 5));
    $renderer = Mockery::mock(PdfRenderer::class);
    $renderer->shouldReceive('render')->once()->withArgs(function (string $source, string $directory, array $pages, int $dpi, int $quality): bool {
        expect($pages)->toBe([3])->and($dpi)->toBe(200)->and($quality)->toBe(90);
        mkdir($directory, 0700, true);
        createJpeg($directory.DIRECTORY_SEPARATOR.'page.jpg');

        return true;
    })->andReturnUsing(fn (string $source, string $directory): array => [3 => $directory.DIRECTORY_SEPARATOR.'page.jpg']);

    $result = (new ConvertPdfToJpg($manager, $processor, $renderer))->handle($operation->id, $capability, 'selected', '3,3', 'high', 'Selected Page');

    expect($result->filename)->toBe('selected-page.jpg')->and($result->outputType)->toBe('jpg')->and($result->imageCount)->toBe(1);
    $this->get($result->downloadUrl)->assertDownload('selected-page.jpg')->assertHeader('content-type', 'image/jpeg')->assertHeader('x-content-type-options', 'nosniff');
    Storage::disk('tools')->assertMissing($operation->outputPath('result.zip'));
});

it('rejects invalid selections and render limits before consuming the capability', function (string $selection) {
    Storage::fake('tools');
    [$manager, $operation, $capability] = inspectedPdfOperation(60);
    $processor = Mockery::mock(PdfProcessor::class);
    $renderer = Mockery::mock(PdfRenderer::class);
    $renderer->shouldNotReceive('render');
    config(['pdf.renderer.max_pages' => 50]);

    expect(fn () => (new ConvertPdfToJpg($manager, $processor, $renderer))->handle($operation->id, $capability, 'selected', $selection, 'standard'))->toThrow(Exception::class);
    expect($manager->metadata($operation)['status'])->toBe('inspected');
})->with([
    'zero' => '0',
    'negative' => '-1',
    'reversed' => '5-2',
    'out of bounds' => '61',
    'argument injection' => '1 --jpegopt quality=1',
    'filesystem input' => '..\\page',
    'over limit' => '1-51',
]);

it('removes partial output and issues no download when a renderer result is missing', function () {
    Storage::fake('tools');
    [$manager, $operation, $capability] = inspectedPdfOperation(3);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 3));
    $renderer = Mockery::mock(PdfRenderer::class);
    $renderer->shouldReceive('render')->once()->andReturnUsing(function (string $source, string $directory): array {
        mkdir($directory, 0700, true);
        createJpeg($directory.DIRECTORY_SEPARATOR.'one.jpg');
        createJpeg($directory.DIRECTORY_SEPARATOR.'two.jpg');

        return [1 => $directory.DIRECTORY_SEPARATOR.'one.jpg', 2 => $directory.DIRECTORY_SEPARATOR.'two.jpg'];
    });

    expect(fn () => (new ConvertPdfToJpg($manager, $processor, $renderer))->handle($operation->id, $capability, 'all', null, 'standard'))->toThrow(Exception::class);
    Storage::disk('tools')->assertMissing($operation->rootPath());
});

it('rejects custom rendering parameters and unsupported quality values', function () {
    $payload = ['operation' => '11111111-1111-4111-8111-111111111111', 'capability' => str_repeat('a', 64), 'page_mode' => 'all', 'quality' => 'ultra', 'dpi' => 9999];

    $this->from('/workspace/to-jpg')->post('/pdf/to-jpg/process', $payload)
        ->assertRedirect('/workspace/to-jpg')
        ->assertSessionHasErrors(['quality', 'dpi']);
});

it('applies separate operation and rendering rate limiters', function () {
    $routes = collect(app('router')->getRoutes());

    expect($routes->first(fn ($route) => $route->getName() === 'pdf.to-jpg.inspect')->gatherMiddleware())->toContain('throttle:tools')
        ->and($routes->first(fn ($route) => $route->getName() === 'pdf.to-jpg.process')->gatherMiddleware())->toContain('throttle:pdf-render');
});
