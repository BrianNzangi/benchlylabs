<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use Illuminate\Http\UploadedFile;

function mergePdfUpload(string $name = 'document.pdf', int $padding = 0): UploadedFile
{
    return UploadedFile::fake()->createWithContent($name, file_get_contents(base_path('tests/Fixtures/valid.pdf')).str_repeat(' ', $padding));
}

it('requires between two and twenty PDF files', function () {
    $this->post('/pdf/merge', ['files' => [mergePdfUpload()]])
        ->assertSessionHasErrors('files');

    $this->post('/pdf/merge', ['files' => array_fill(0, 21, mergePdfUpload())])
        ->assertSessionHasErrors('files');
});

it('limits the optional output file name', function () {
    $this->post('/pdf/merge', [
        'output_name' => str_repeat('a', 101),
        'files' => [mergePdfUpload(), mergePdfUpload()],
    ])->assertSessionHasErrors('output_name');
});

it('rejects non PDFs and oversized aggregate uploads', function () {
    $this->post('/pdf/merge', ['files' => [
        UploadedFile::fake()->createWithContent('notes.txt', 'not a pdf'),
        mergePdfUpload(),
    ]])->assertSessionHasErrors('files.0');

    config(['tools.max_operation_size_mb' => 1]);
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->twice()->andReturn(new PdfInspection(true, false, 1));
    app()->instance(PdfProcessor::class, $processor);

    $this->post('/pdf/merge', ['files' => [
        mergePdfUpload('one.pdf', 600_000),
        mergePdfUpload('two.pdf', 600_000),
    ]])->assertSessionHasErrors('files');
});

it('rejects encrypted PDFs before creating an operation', function () {
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->twice()->andReturn(
        new PdfInspection(true, true, null),
        new PdfInspection(true, false, 2),
    );
    app()->instance(PdfProcessor::class, $processor);

    $this->post('/pdf/merge', ['files' => [mergePdfUpload('locked.pdf'), mergePdfUpload('open.pdf')]])
        ->assertSessionHasErrors('files.0');
});
