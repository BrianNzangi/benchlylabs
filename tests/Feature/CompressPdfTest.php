<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function compressionUpload(string $fixture): UploadedFile
{
    return UploadedFile::fake()->createWithContent($fixture, file_get_contents(base_path('tests/Fixtures/'.$fixture)));
}

function inspectCompressionOperation($test, string $fixture): array
{
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $upload = compressionUpload($fixture);
    $manager->storeInput($operation, $upload, 1);
    $pageCount = $fixture === 'compress-image-heavy.pdf' ? 3 : 1;
    $state = $manager->markInspected($operation, $fixture, $upload->getSize(), $pageCount);

    return ['operation' => $operation->id, 'capability' => $state['capability'], 'pageCount' => $pageCount];
}

it('renders the operational compression page with server limits', function () {
    $this->get('/workspace/compress')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/compress')
        ->where('seo.title', 'Free Compress PDF Online | Reduce File Size | Benchly Labs')
        ->where('limits.maxPages', 100));
});

it('inspects a valid PDF into private operation storage', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 1));
    app()->instance(PdfProcessor::class, $processor);
    $this->from('/workspace/compress')->post('/pdf/compress/inspect', ['file' => compressionUpload('compress-text-heavy.pdf')])->assertSessionHasNoErrors();
    $inspection = session('compressPdfInspection');
    expect($inspection['pageCount'])->toBe(1)->and(strlen($inspection['capability']))->toBe(64);
    Storage::disk('tools')->assertExists($inspection['operation'].'/input/input-001.pdf');
});

it('rejects an encrypted input with unlock guidance', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, true, null));
    app()->instance(PdfProcessor::class, $processor);
    $this->from('/workspace/compress')->post('/pdf/compress/inspect', ['file' => compressionUpload('compress-text-heavy.pdf')])
        ->assertRedirect('/workspace/compress')->assertSessionHasErrors(['file' => 'This PDF is password protected. Unlock it before compressing it.']);
});

it('rejects invalid PDF content', function () {
    $this->from('/workspace/compress')->post('/pdf/compress/inspect', ['file' => UploadedFile::fake()->createWithContent('invalid.pdf', 'not pdf')])
        ->assertRedirect('/workspace/compress')->assertSessionHasErrors(['file']);
});

it('accepts only product compression levels and ignores no raw engine controls', function () {
    $payload = ['operation' => '11111111-1111-4111-8111-111111111111', 'capability' => str_repeat('a', 64), 'compression_level' => 'ebook', 'dpi' => 1, 'jpeg_quality' => 1, 'binary' => 'evil'];
    $this->from('/workspace/compress')->post('/pdf/compress/process', $payload)
        ->assertRedirect('/workspace/compress')->assertSessionHasErrors(['compression_level']);
});

it('compresses a real image-heavy PDF and serves a private smaller download', function () {
    $inspection = inspectCompressionOperation($this, 'compress-image-heavy.pdf');
    $this->from('/workspace/compress')->post('/pdf/compress/process', ['operation' => $inspection['operation'], 'capability' => $inspection['capability'], 'compression_level' => 'balanced'])
        ->assertRedirect('/workspace/compress')->assertSessionHasNoErrors()->assertSessionHas('compressPdfResult');
    $result = session('compressPdfResult');
    expect($result['success'])->toBeTrue()->and($result['compressedSize'])->toBeLessThan($result['originalSize'])->and($result['pageCount'])->toBe(3);
    $this->get($result['downloadUrl'])->assertDownload('compress-image-heavy.pdf')->assertHeader('content-type', 'application/pdf')->assertHeader('cache-control', 'no-store, private')->assertHeader('x-content-type-options', 'nosniff');
});

it('returns bounded stronger retries without reuploading an already optimized PDF', function () {
    config(['pdf.compressor.min_savings_bytes' => 1_000_000, 'pdf.compressor.min_savings_percent' => 50]);
    $inspection = inspectCompressionOperation($this, 'compress-already-optimized.pdf');
    $payload = ['operation' => $inspection['operation'], 'capability' => $inspection['capability'], 'compression_level' => 'balanced'];
    $this->from('/workspace/compress')->post('/pdf/compress/process', $payload)->assertSessionHasNoErrors();
    $balanced = session('compressPdfResult');
    expect($balanced)->toMatchArray(['success' => false, 'noReduction' => true, 'retryLevel' => 'strong', 'downloadUrl' => null]);

    $payload['capability'] = $balanced['capability'];
    $payload['compression_level'] = 'strong';
    $this->from('/workspace/compress')->post('/pdf/compress/process', $payload)->assertSessionHasNoErrors();
    $strong = session('compressPdfResult');
    expect($strong['retryLevel'])->toBe('maximum')->and($strong['downloadUrl'])->toBeNull();

    $payload['capability'] = $strong['capability'];
    $payload['compression_level'] = 'maximum';
    $this->from('/workspace/compress')->post('/pdf/compress/process', $payload)->assertSessionHasNoErrors();
    expect(session('compressPdfResult'))->toMatchArray(['success' => false, 'noReduction' => true, 'retryLevel' => null, 'downloadUrl' => null]);
});

it('requires the operation-bound capability and uses a dedicated throttle', function () {
    Storage::fake('tools');
    $inspection = inspectCompressionOperation($this, 'compress-text-heavy.pdf');
    $this->from('/workspace/compress')->post('/pdf/compress/process', ['operation' => $inspection['operation'], 'capability' => str_repeat('x', 64), 'compression_level' => 'balanced'])
        ->assertSessionHasErrors(['compression_level']);
    $route = collect(app('router')->getRoutes())->first(fn ($route) => $route->getName() === 'pdf.compress.process');
    expect($route->gatherMiddleware())->toContain('throttle:pdf-compress');
});
