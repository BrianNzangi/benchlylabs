<?php

use App\Services\Tools\ToolOperation;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

it('creates isolated private operation directories with opaque identifiers', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;

    $first = $manager->create();
    $second = $manager->create();

    expect(Str::isUuid($first->id))->toBeTrue()
        ->and($second->id)->not->toBe($first->id);
    Storage::disk('tools')->assertExists($first->metadataPath());
    Storage::disk('tools')->assertExists($first->processingMarkerPath());
    expect(Storage::disk('tools')->directories($first->rootPath()))
        ->toHaveCount(3)
        ->toContain($first->rootPath().'/input', $first->rootPath().'/output', $first->rootPath().'/work');
});

it('stores uploads under controlled names instead of original filenames', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();
    $file = UploadedFile::fake()->createWithContent('../../unsafe.pdf', '%PDF-1.4 content');

    $manager->storeInput($operation, $file, 1);

    Storage::disk('tools')->assertExists($operation->inputPath(1));
    expect($operation->inputPath(1))->toEndWith('input-001.pdf')
        ->not->toContain('unsafe');
});

it('rejects invalid identifiers and traversal output names', function () {
    expect(fn () => new ToolOperation('../outside'))->toThrow(InvalidArgumentException::class);

    $operation = new ToolOperation((string) Str::uuid());

    expect(fn () => $operation->outputPath('../outside.pdf'))->toThrow(InvalidArgumentException::class)
        ->and(fn () => $operation->outputPath('..\\outside.pdf'))->toThrow(InvalidArgumentException::class);
});

it('stores only a download token hash and sanitizes the download name', function () {
    Storage::fake('tools');
    $manager = new ToolOperationManager;
    $operation = $manager->create();

    $token = $manager->complete($operation, "unsafe\r\n/name.pdf");
    $metadata = $manager->metadata($operation);

    expect($token)->toHaveLength(64)
        ->and($metadata)->not->toHaveKey('download_token')
        ->and($metadata['download_token_hash'])->toBe(hash('sha256', $token))
        ->and($metadata['download_name'])->toBe('unsafename.pdf');
    Storage::disk('tools')->assertMissing($operation->processingMarkerPath());
});
