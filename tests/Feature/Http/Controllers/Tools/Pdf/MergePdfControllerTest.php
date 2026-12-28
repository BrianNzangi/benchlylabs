<?php

use App\Actions\Tools\Pdf\MergePdf;
use App\Actions\Tools\Pdf\MergePdfResult;
use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\PdfInspection;

it('returns merge result metadata through Inertia flash data', function () {
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->twice()->andReturn(new PdfInspection(true, false, 1));
    app()->instance(PdfProcessor::class, $processor);
    $action = Mockery::mock(MergePdf::class);
    $action->shouldReceive('handle')->once()->andReturn(new MergePdfResult(
        true,
        '/tools/download/id/token',
        'merged.pdf',
        1234,
        2,
        now()->addHour()->toIso8601String(),
    ));
    app()->instance(MergePdf::class, $action);

    $this->from('/workspace/merge')->post('/pdf/merge', ['files' => [mergePdfUpload('one.pdf'), mergePdfUpload('two.pdf')]])
        ->assertRedirect('/workspace/merge')
        ->assertSessionHas('mergeResult', fn (array $result): bool => $result['filename'] === 'merged.pdf');
});

it('passes the requested output name to the merge action and returns it', function () {
    $processor = Mockery::mock(PdfProcessor::class);
    $processor->shouldReceive('inspect')->twice()->andReturn(new PdfInspection(true, false, 1));
    app()->instance(PdfProcessor::class, $processor);
    $action = Mockery::mock(MergePdf::class);
    $action->shouldReceive('handle')->once()->withArgs(fn ($files, $inspections, $outputName): bool => $outputName === 'Annual Report')->andReturn(new MergePdfResult(
        true,
        '/tools/download/id/token',
        'annual-report.pdf',
        1234,
        2,
        now()->addHour()->toIso8601String(),
    ));
    app()->instance(MergePdf::class, $action);

    $this->from('/workspace/merge')->post('/pdf/merge', [
        'output_name' => 'Annual Report',
        'files' => [mergePdfUpload('one.pdf'), mergePdfUpload('two.pdf')],
    ])
        ->assertRedirect('/workspace/merge')
        ->assertSessionHas('mergeResult', fn (array $result): bool => $result['filename'] === 'annual-report.pdf');
});

it('applies the tools rate limiter to merge processing', function () {
    $route = collect(app('router')->getRoutes())->first(fn ($route) => $route->getName() === 'pdf.merge.store');

    expect($route->gatherMiddleware())->toContain('throttle:tools');
});
