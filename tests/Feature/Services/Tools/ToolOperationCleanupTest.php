<?php

use App\Services\Tools\ToolOperationCleanup;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Support\Facades\Storage;

it('deletes expired operations while preserving recent and active operations', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $expired = $manager->create();
    $recent = $manager->create();
    $active = $manager->create();
    $manager->complete($expired);
    $manager->complete($recent);

    $expiredMetadata = $manager->metadata($expired);
    $expiredMetadata['expires_at'] = now()->subMinute()->toIso8601String();
    Storage::disk('tools')->put($expired->metadataPath(), json_encode($expiredMetadata, JSON_THROW_ON_ERROR));

    $deleted = (new ToolOperationCleanup)->handle();

    expect($deleted)->toBe(1);
    Storage::disk('tools')->assertMissing($expired->rootPath());
    Storage::disk('tools')->assertExists($recent->rootPath());
    Storage::disk('tools')->assertExists($active->rootPath());
});

it('ignores malformed and non-operation directories and succeeds when empty', function () {
    Storage::fake('tools');
    Storage::disk('tools')->makeDirectory('not-a-uuid');

    expect((new ToolOperationCleanup)->handle())->toBe(0);
    Storage::disk('tools')->assertExists('not-a-uuid');
    $this->artisan('tools:cleanup')->expectsOutput('Removed 0 expired tool operation(s).')->assertSuccessful();
});
