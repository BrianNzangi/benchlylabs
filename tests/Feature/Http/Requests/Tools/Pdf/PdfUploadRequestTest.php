<?php

use App\Http\Requests\Tools\Pdf\PdfUploadRequest;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Validator;

use function Pest\Laravel\mock;

it('accepts valid PDFs within centralized limits', function () {
    $processor = mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 1));
    app()->instance(PdfProcessor::class, $processor);
    $request = new PdfUploadRequest;
    $file = UploadedFile::fake()->createWithContent('document.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));

    $validator = Validator::make(['files' => [$file]], $request->rules());

    expect($validator->passes())->toBeTrue();
});

it('rejects too many files using the platform file-count limit', function () {
    config(['tools.max_files_per_operation' => 2]);
    $processor = mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->times(3)->andReturn(new PdfInspection(true, false, 1));
    app()->instance(PdfProcessor::class, $processor);
    $request = new PdfUploadRequest;
    $content = file_get_contents(base_path('tests/Fixtures/valid.pdf'));
    $files = [
        UploadedFile::fake()->createWithContent('one.pdf', $content),
        UploadedFile::fake()->createWithContent('two.pdf', $content),
        UploadedFile::fake()->createWithContent('three.pdf', $content),
    ];

    $validator = Validator::make(['files' => $files], $request->rules());

    expect($validator->fails())->toBeTrue()
        ->and($validator->errors()->has('files'))->toBeTrue();
});

it('rejects files above the centralized per-file size limit', function () {
    config(['tools.max_upload_size_mb' => 1]);
    $processor = mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 1));
    app()->instance(PdfProcessor::class, $processor);
    $request = new PdfUploadRequest;
    $file = UploadedFile::fake()->createWithContent('large.pdf', '%PDF-1.4'.str_repeat('x', 1024 * 1024 + 1));

    $validator = Validator::make(['files' => [$file]], $request->rules());

    expect($validator->fails())->toBeTrue()
        ->and($validator->errors()->has('files.0'))->toBeTrue();
});
