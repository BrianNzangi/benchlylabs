<?php

use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Storage;

it('downloads a completed result with a valid capability token', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    Storage::disk('tools')->put($operation->outputPath(), '%PDF-1.4 result');
    $token = $manager->complete($operation, 'merged document.pdf');

    $response = $this->get(route('tools.download', [$operation->id, $token]));

    $response->assertDownload('merged-document.pdf')
        ->assertHeader('content-type', 'application/pdf')
        ->assertHeader('cache-control', 'no-store, private')
        ->assertHeader('x-content-type-options', 'nosniff');
});

it('returns 404 for invalid, missing and expired download capabilities', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    Storage::disk('tools')->put($operation->outputPath(), '%PDF-1.4 result');
    $token = $manager->complete($operation);

    $this->get(route('tools.download', [$operation->id, str_repeat('x', 64)]))->assertNotFound();
    $this->get(route('tools.download', ['11111111-1111-4111-8111-111111111111', $token]))->assertNotFound();

    $metadata = $manager->metadata($operation);
    $metadata['expires_at'] = now()->subMinute()->toIso8601String();
    Storage::disk('tools')->put($operation->metadataPath(), json_encode($metadata, JSON_THROW_ON_ERROR));
    $this->get(route('tools.download', [$operation->id, $token]))->assertNotFound();
});

it('applies the named download rate limiter', function () {
    $route = collect(app('router')->getRoutes())->first(fn ($route) => $route->getName() === 'tools.download');

    expect($route->gatherMiddleware())->toContain('throttle:tool-download');
});
