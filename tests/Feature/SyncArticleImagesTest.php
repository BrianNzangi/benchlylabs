<?php

use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;

it('copies local article images to the s3 disk', function () {
    Storage::fake('s3');

    $source = storage_path('framework/testing/article-images');
    File::deleteDirectory($source);
    File::ensureDirectoryExists($source.'/covers');
    File::put($source.'/covers/what-is-a-pdf.svg', '<svg xmlns="http://www.w3.org/2000/svg"></svg>');

    $this->artisan('articles:images:sync', ['--disk' => 's3', '--source' => $source])
        ->assertExitCode(0);

    Storage::disk('s3')->assertExists('covers/what-is-a-pdf.svg');
    expect(Storage::disk('s3')->get('covers/what-is-a-pdf.svg'))->toContain('<svg');

    File::deleteDirectory($source);
});

it('supports a dry run without writing files', function () {
    Storage::fake('s3');

    $source = storage_path('framework/testing/article-images-dry-run');
    File::deleteDirectory($source);
    File::ensureDirectoryExists($source.'/covers');
    File::put($source.'/covers/example.png', 'not-a-real-png');

    $this->artisan('articles:images:sync', ['--disk' => 's3', '--source' => $source, '--dry-run' => true])
        ->expectsOutputToContain('Would upload covers/example.png')
        ->assertExitCode(0);

    Storage::disk('s3')->assertMissing('covers/example.png');

    File::deleteDirectory($source);
});

it('fails when the source directory does not exist', function () {
    Storage::fake('s3');

    $this->artisan('articles:images:sync', ['--disk' => 's3', '--source' => storage_path('framework/testing/missing-images')])
        ->assertExitCode(1);
});
