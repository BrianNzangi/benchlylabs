<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\Finder\SplFileInfo;
use Throwable;

class SyncArticleImages extends Command
{
    protected $signature = 'articles:images:sync
        {--disk=s3 : Destination filesystem disk}
        {--source= : Local source directory (defaults to public/uploads/articles)}
        {--force : Overwrite objects that already exist}
        {--dry-run : List what would be uploaded without writing}';

    protected $description = 'Copy local article cover images to an S3/R2 disk, preserving their relative paths.';

    public function handle(): int
    {
        $source = (string) ($this->option('source') ?: public_path('uploads/articles'));

        if (! is_dir($source)) {
            $this->error("Source directory does not exist: {$source}");

            return self::FAILURE;
        }

        $disk = (string) $this->option('disk');

        try {
            $filesystem = Storage::disk($disk);
        } catch (Throwable $exception) {
            $this->error("Unable to use disk [{$disk}]: {$exception->getMessage()}");

            return self::FAILURE;
        }

        $dryRun = (bool) $this->option('dry-run');
        $force = (bool) $this->option('force');
        $uploaded = 0;
        $skipped = 0;
        $failed = 0;

        /** @var SplFileInfo $file */
        foreach (File::allFiles($source) as $file) {
            if (str_starts_with($file->getFilename(), '.')) {
                continue;
            }

            $relativePath = str_replace('\\', '/', $file->getRelativePathname());

            if (! $force && ! $dryRun && $filesystem->exists($relativePath)) {
                $skipped++;
                $this->line("Skipped existing {$relativePath}");

                continue;
            }

            if ($dryRun) {
                $this->line("Would upload {$relativePath}");
                $uploaded++;

                continue;
            }

            try {
                $mimeType = File::mimeType($file->getPathname()) ?: 'application/octet-stream';

                $filesystem->put($relativePath, File::get($file->getPathname()), [
                    'ContentType' => $mimeType,
                ]);

                $uploaded++;
                $this->line("Uploaded {$relativePath}");
            } catch (Throwable $exception) {
                $failed++;
                $this->error("Failed {$relativePath}: {$exception->getMessage()}");
            }
        }

        $this->newLine();
        $this->info(sprintf(
            '%s %d image(s), skipped %d, failed %d on disk [%s].',
            $dryRun ? 'Would upload' : 'Uploaded',
            $uploaded,
            $skipped,
            $failed,
            $disk,
        ));

        return $failed === 0 ? self::SUCCESS : self::FAILURE;
    }
}
