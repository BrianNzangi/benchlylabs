<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

it('renders delete pages with configured limits', function () {
    $this->get('/workspace/delete-pages')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/delete-pages')
        ->where('limits.maxFileSizeBytes', 50 * 1024 * 1024));
});

it('inspects one PDF and applies the delete-pages rate limiter', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 5));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/delete-pages')->post('/pdf/delete-pages/inspect', ['file' => UploadedFile::fake()->createWithContent('report.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')))])
        ->assertRedirect('/workspace/delete-pages')->assertSessionHas('deletePagesInspection');
    foreach (['pdf.delete-pages.inspect', 'pdf.delete-pages.process'] as $name) {
        $route = collect(app('router')->getRoutes())->first(fn ($route) => $route->getName() === $name);
        expect($route->gatherMiddleware())->toContain('throttle:tools');
    }
});
