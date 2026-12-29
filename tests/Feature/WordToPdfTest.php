<?php

use App\Actions\Tools\Pdf\ConvertWordToPdf;
use App\Services\Pdf\DocxInspector;
use App\Services\Pdf\Exceptions\PdfProcessingException;
use App\Services\Pdf\LibreOfficeWordToPdfConverter;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Contracts\Process\ProcessResult;
use Illuminate\Http\UploadedFile;
use Illuminate\Process\PendingProcess;
use Illuminate\Process\Pool;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function docxUpload(string $name = 'word-to-pdf-complex.docx'): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, file_get_contents(base_path('tests/Fixtures/word-to-pdf-complex.docx')));
}

function wordToPdfBinary(): string
{
    $binary = (string) config('documents.word_to_pdf.binary');
    $windowsBinary = 'C:\\Program Files\\LibreOffice\\program\\soffice.exe';

    if (PHP_OS_FAMILY === 'Windows' && ! is_file($binary) && is_file($windowsBinary)) {
        return $windowsBinary;
    }

    return $binary;
}

it('renders the operational Word to PDF page', function () {
    $this->get('/workspace/from-word')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/from-word')
        ->where('limits.maxFiles', 5)
        ->where('limits.maxFileSizeBytes', 20 * 1024 * 1024)
        ->where('limits.maxOperationSizeBytes', 50 * 1024 * 1024)
        ->where('seo.title', 'Free Word to PDF Converter Online | Benchly Labs'));
});

it('inspects a real DOCX without inventing a page count', function () {
    Storage::fake('tools');

    $this->from('/workspace/from-word')->post('/pdf/from-word/inspect', ['files' => [docxUpload()]])
        ->assertRedirect('/workspace/from-word')->assertSessionHasNoErrors();

    expect(session('wordToPdfInspection'))
        ->toHaveKeys(['operation', 'capability', 'files', 'filename', 'fileSize', 'characterCount', 'mediaCount', 'expiresAt'])
        ->not->toHaveKey('pageCount')
        ->and(session('wordToPdfInspection.files'))->toHaveCount(1);
});

it('inspects multiple DOCX files together and enforces the file count limit', function () {
    Storage::fake('tools');

    $this->from('/workspace/from-word')->post('/pdf/from-word/inspect', ['files' => [docxUpload(), docxUpload('second.docx')]])
        ->assertRedirect('/workspace/from-word')->assertSessionHasNoErrors();
    expect(session('wordToPdfInspection.files'))->toHaveCount(2);

    $this->from('/workspace/from-word')->post('/pdf/from-word/inspect', ['files' => array_fill(0, 6, docxUpload())])
        ->assertSessionHasErrors('files');
});

it('rejects unsupported Word formats and fake DOCX files', function (string $name) {
    $file = UploadedFile::fake()->createWithContent($name, 'not an Open XML package');

    $this->from('/workspace/from-word')->post('/pdf/from-word/inspect', ['files' => [$file]])
        ->assertRedirect('/workspace/from-word')->assertSessionHasErrors('files.0');
})->with(['legacy.doc', 'macro.docm', 'fake.docx']);

it('requires an unexpired processing capability', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();

    expect(fn () => $manager->authorizeProcessing($operation->id, str_repeat('x', 64)))
        ->toThrow(Exception::class);
});

it('converts and securely downloads a real searchable PDF', function () {
    config(['documents.word_to_pdf.binary' => wordToPdfBinary()]);
    $manager = app(ToolOperationManager::class);
    $operation = $manager->create();
    $upload = docxUpload();
    $path = $manager->storeDocumentInput($operation, $upload, 1);
    $inspection = app(DocxInspector::class)->inspect($path);
    $state = $manager->markWordToPdfInspected($operation, $upload->getClientOriginalName(), (int) $upload->getSize(), $inspection->toArray());

    $result = app(ConvertWordToPdf::class)->handle($operation->id, $state['capability']);

    expect($result['success'])->toBeTrue()
        ->and($result['pageCount'])->toBeGreaterThanOrEqual(3)
        ->and($result['fileSize'])->toBeGreaterThan(1000);
    $this->get($result['downloadUrl'])
        ->assertDownload('word-to-pdf-complex.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');
});

it('converts multiple DOCX files with a custom output name into a ZIP', function () {
    config(['documents.word_to_pdf.binary' => wordToPdfBinary()]);
    $manager = app(ToolOperationManager::class);
    $operation = $manager->create();
    $inspector = app(DocxInspector::class);
    $stored = [];
    foreach (['first.docx', 'second.docx'] as $index => $name) {
        $upload = docxUpload($name);
        $path = $manager->storeDocumentInput($operation, $upload, $index + 1);
        $inspection = $inspector->inspect($path);
        $stored[] = [
            'id' => 'file-'.($index + 1),
            'position' => $index + 1,
            'name' => $name,
            'size' => (int) $upload->getSize(),
            'characterCount' => $inspection->characterCount,
            'mediaCount' => $inspection->mediaCount,
            'hasTables' => $inspection->hasTables,
            'hasImages' => $inspection->hasImages,
            'hasHeadersOrFooters' => $inspection->hasHeadersOrFooters,
        ];
    }
    $state = $manager->markWordToPdfInspected($operation, 'first.docx', array_sum(array_column($stored, 'size')), $inspector->inspect(Storage::disk('tools')->path($operation->documentInputPath(1)))->toArray(), $stored);

    $result = app(ConvertWordToPdf::class)->handle($operation->id, $state['capability'], 'Annual Report');

    expect($result['files'])->toHaveCount(2)
        ->and(array_column($result['files'], 'filename'))->toBe(['annual-report-1.pdf', 'annual-report-2.pdf'])
        ->and($result['downloadAllUrl'])->not->toBeNull();
    $zip = new ZipArchive;
    expect($zip->open(Storage::disk('tools')->path($operation->outputPath('annual-report.zip'))))->toBeTrue()
        ->and([$zip->getNameIndex(0), $zip->getNameIndex(1)])->toBe(['annual-report-1.pdf', 'annual-report-2.pdf']);
    $zip->close();
});

it('converts concurrently with isolated LibreOffice profiles', function () {
    $root = storage_path('framework/testing/word-to-pdf-concurrent-'.uniqid());
    $binary = wordToPdfBinary();
    $source = base_path('tests/Fixtures/word-to-pdf-complex.docx');
    foreach (['first', 'second'] as $name) {
        File::ensureDirectoryExists($root.DIRECTORY_SEPARATOR.$name.DIRECTORY_SEPARATOR.'output');
        File::ensureDirectoryExists($root.DIRECTORY_SEPARATOR.$name.DIRECTORY_SEPARATOR.'profile');
    }

    try {
        $results = Process::concurrently(function (Pool $pool) use ($binary, $root, $source): void {
            foreach (['first', 'second'] as $name) {
                $profile = str_replace('\\', '/', $root.DIRECTORY_SEPARATOR.$name.DIRECTORY_SEPARATOR.'profile');
                $pool->as($name)->command([
                    $binary, '-env:UserInstallation=file:///'.ltrim($profile, '/'), '--headless', '--nologo', '--nodefault',
                    '--nolockcheck', '--nofirststartwizard', '--convert-to', 'pdf:writer_pdf_Export',
                    '--outdir', $root.DIRECTORY_SEPARATOR.$name.DIRECTORY_SEPARATOR.'output', $source,
                ]);
            }
        });

        expect($results['first']->successful())->toBeTrue()
            ->and($results['second']->successful())->toBeTrue()
            ->and(File::size($root.'/first/output/word-to-pdf-complex.pdf'))->toBeGreaterThan(1000)
            ->and(File::size($root.'/second/output/word-to-pdf-complex.pdf'))->toBeGreaterThan(1000);
    } finally {
        File::deleteDirectory($root);
    }
});

it('uses structured bounded arguments and cleans failed conversions', function () {
    config(['documents.word_to_pdf.binary' => 'soffice-test', 'documents.word_to_pdf.timeout_seconds' => 37]);
    Process::fake(['*' => Process::result(errorOutput: 'controlled failure', exitCode: 1)]);
    $root = storage_path('framework/testing/word-to-pdf-failure-'.uniqid());
    File::ensureDirectoryExists($root);
    $input = $root.'/source.docx';
    $output = $root.'/candidate.pdf';
    $profile = $root.'/profile';
    File::put($input, 'fixture');

    try {
        expect(fn () => (new LibreOfficeWordToPdfConverter)->convert($input, $output, $profile))
            ->toThrow(PdfProcessingException::class);
        expect(File::exists($output))->toBeFalse()
            ->and(File::exists($profile))->toBeFalse();
        Process::assertRan(fn (PendingProcess $process, ProcessResult $result): bool => $process->timeout === 37
            && $process->command[0] === 'soffice-test'
            && in_array('pdf:writer_pdf_Export', $process->command, true)
            && collect($process->command)->contains(fn (string $argument): bool => str_starts_with($argument, '-env:UserInstallation=file:///')));
    } finally {
        File::deleteDirectory($root);
    }
});
