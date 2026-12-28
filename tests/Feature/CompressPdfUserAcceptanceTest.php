<?php

use App\Models\AnalyticsEvent;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;

uses(LazilyRefreshDatabase::class);

afterEach(function () {
    File::deleteDirectory(storage_path('framework/testing/compress-uat'));
});

function compressUserAcceptanceUpload(string $fixture): UploadedFile
{
    $directory = storage_path('framework/testing/compress-uat');
    File::ensureDirectoryExists($directory);
    $path = $directory.'/'.uniqid('upload-', true).'.pdf';
    File::copy(base_path('tests/Fixtures/'.$fixture), $path);

    return new UploadedFile($path, $fixture, 'application/pdf', null, true);
}

function compressUserAcceptanceContent(string $name, string $content): UploadedFile
{
    $directory = storage_path('framework/testing/compress-uat');
    File::ensureDirectoryExists($directory);
    $path = $directory.'/'.uniqid('upload-', true).'.pdf';
    File::put($path, $content);

    return new UploadedFile($path, $name, 'application/pdf', null, true);
}

it('accepts a valid PDF that qpdf can only read with warnings', function () {
    Storage::fake('tools');

    $this->from('/workspace/compress')
        ->post('/pdf/compress/inspect', ['file' => compressUserAcceptanceUpload('valid.pdf')])
        ->assertRedirect('/workspace/compress')
        ->assertSessionHasNoErrors();

    $inspection = session('compressPdfInspection');

    expect($inspection)->not->toBeNull()
        ->and($inspection['pageCount'])->toBe(1)
        ->and($inspection['capability'])->toHaveLength(64);
    Storage::disk('tools')->assertExists($inspection['operation'].'/input/input-001.pdf');
});

it('completes inspection, compression, download and success analytics for a real PDF', function () {
    Storage::fake('tools');

    $this->from('/workspace/compress')
        ->post('/pdf/compress/inspect', ['file' => compressUserAcceptanceUpload('compress-image-heavy.pdf')])
        ->assertRedirect('/workspace/compress')
        ->assertSessionHasNoErrors();

    $inspection = session('compressPdfInspection');
    expect($inspection['pageCount'])->toBe(3);

    $this->from('/workspace/compress')
        ->post('/pdf/compress/process', [
            'operation' => $inspection['operation'],
            'capability' => $inspection['capability'],
            'compression_level' => 'balanced',
        ])
        ->assertRedirect('/workspace/compress')
        ->assertSessionHasNoErrors()
        ->assertSessionHas('compressPdfResult');

    $result = session('compressPdfResult');
    expect($result['success'])->toBeTrue()
        ->and($result['compressedSize'])->toBeLessThan($result['originalSize'])
        ->and($result['pageCount'])->toBe(3);

    $this->get($result['downloadUrl'])
        ->assertDownload('compress-image-heavy.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private');

    $event = AnalyticsEvent::query()->where('tool_key', 'compress-pdf')->latest('id')->first();

    expect($event)->not->toBeNull()
        ->and($event->outcome)->toBe('succeeded')
        ->and($event->completed_at)->not->toBeNull()
        ->and($event->duration_ms)->toBeGreaterThanOrEqual(0);
});

it('rejects a PDF above the page limit before creating an operation', function () {
    config(['pdf.compressor.max_pages' => 100]);
    Storage::fake('tools');

    $this->from('/workspace/compress')
        ->post('/pdf/compress/inspect', ['file' => compressUserAcceptanceUpload('compress-over-limit.pdf')])
        ->assertRedirect('/workspace/compress')
        ->assertSessionHasErrors(['file' => 'This PDF has too many pages to compress. The limit is 100 pages.']);

    expect(session('compressPdfInspection'))->toBeNull()
        ->and(Storage::disk('tools')->allDirectories())->toBe([]);
});

it('rejects content that only spoofs a PDF header', function () {
    Storage::fake('tools');

    $this->from('/workspace/compress')
        ->post('/pdf/compress/inspect', ['file' => compressUserAcceptanceContent('spoofed.pdf', "%PDF-1.4\nnot a real PDF\n")])
        ->assertRedirect('/workspace/compress')
        ->assertSessionHasErrors(['file' => 'This file does not appear to be a valid PDF.']);
});

it('rejects an encrypted PDF with unlock guidance', function () {
    Storage::fake('tools');
    $directory = storage_path('framework/testing');
    File::ensureDirectoryExists($directory);
    $path = $directory.'/compress-uat-encrypted-'.uniqid().'.pdf';

    try {
        $process = Process::run([
            (string) config('pdf.qpdf.binary'),
            '--encrypt',
            '--user-password=secret',
            '--owner-password=secret',
            '--bits=256',
            '--',
            base_path('tests/Fixtures/compress-text-heavy.pdf'),
            $path,
        ]);
        expect($process->successful())->toBeTrue();

        $this->from('/workspace/compress')
            ->post('/pdf/compress/inspect', ['file' => new UploadedFile($path, 'encrypted.pdf', 'application/pdf', null, true)])
            ->assertRedirect('/workspace/compress')
            ->assertSessionHasErrors(['file' => 'This PDF is password protected. Unlock it before compressing it.']);
    } finally {
        File::delete($path);
    }
});
