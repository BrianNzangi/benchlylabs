<?php

use App\Rules\ValidPdf;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use App\Services\Pdf\PdfInspector;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Validator;

use function Pest\Laravel\mock;

it('accepts a structurally valid uploaded PDF', function () {
    $processor = mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 1));
    $file = UploadedFile::fake()->createWithContent('document.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')));

    $validator = Validator::make(['file' => $file], ['file' => [new ValidPdf(new PdfInspector($processor))]]);

    expect($validator->passes())->toBeTrue();
});

it('rejects a plain-text upload renamed as PDF', function () {
    $processor = mock(PdfProcessor::class);
    $processor->shouldNotReceive('inspect');
    $file = UploadedFile::fake()->createWithContent('document.pdf', 'plain text');

    $validator = Validator::make(['file' => $file], ['file' => [new ValidPdf(new PdfInspector($processor))]]);

    expect($validator->fails())->toBeTrue()
        ->and($validator->errors()->first('file'))->toBe('This file does not appear to be a valid PDF.');
});

it('rejects an incomplete upload safely', function () {
    $processor = mock(PdfProcessor::class);
    $processor->shouldNotReceive('inspect');
    $file = new UploadedFile(base_path('tests/Fixtures/valid.pdf'), 'document.pdf', 'application/pdf', UPLOAD_ERR_PARTIAL, true);

    $validator = Validator::make(['file' => $file], ['file' => [new ValidPdf(new PdfInspector($processor))]]);

    expect($validator->fails())->toBeTrue()
        ->and($validator->errors()->first('file'))->toBe('The file must be a successfully uploaded PDF.');
});
