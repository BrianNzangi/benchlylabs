<?php

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the rotate page with the configured upload limit', function () {
    $this->get('/workspace/rotate')->assertOk()->assertInertia(fn (Assert $page) => $page
        ->component('tools/pdf/rotate')
        ->where('limits.maxFileSizeBytes', 50 * 1024 * 1024));
});

it('inspects one PDF and returns the rotate capability', function () {
    Storage::fake('tools');
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->once()->andReturn(new PdfInspection(true, false, 8));
    app()->instance(PdfProcessor::class, $processor);

    $this->from('/workspace/rotate')->post('/pdf/rotate/inspect', ['file' => UploadedFile::fake()->createWithContent('report.pdf', file_get_contents(base_path('tests/Fixtures/valid.pdf')))])
        ->assertRedirect('/workspace/rotate')
        ->assertSessionHas('rotateInspection', fn (array $value): bool => $value['filename'] === 'report.pdf' && $value['pageCount'] === 8 && strlen($value['capability']) === 64);
});

it('applies the tools rate limiter to rotate endpoints', function () {
    $routes = collect(app('router')->getRoutes());
    foreach (['pdf.rotate.inspect', 'pdf.rotate.process'] as $name) {
        expect($routes->first(fn ($route) => $route->getName() === $name)->gatherMiddleware())->toContain('throttle:tools');
    }
});
