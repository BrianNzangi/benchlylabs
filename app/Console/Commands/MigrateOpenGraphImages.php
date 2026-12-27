<?php

namespace App\Console\Commands;

use App\Models\OpenGraphSetting;
use App\Services\Seo\OpenGraphSettings;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Storage;
use Throwable;

final class MigrateOpenGraphImages extends Command
{
    protected $signature = 'media:migrate-open-graph
        {--from=open_graph : Source filesystem disk}
        {--delete-source : Delete source files after a successful copy}';

    protected $description = 'Copy existing Open Graph images to the configured Open Graph disk (for example R2)';

    public function handle(OpenGraphSettings $settings): int
    {
        $sourceDisk = (string) $this->option('from');
        $targetDisk = (string) config('seo.open_graph.disk', 'open_graph');

        if ($sourceDisk === $targetDisk) {
            $this->error("The source and target disks are both [{$sourceDisk}]. Set OG_IMAGE_DISK to the target disk first.");

            return self::FAILURE;
        }

        $source = Storage::disk($sourceDisk);
        $target = Storage::disk($targetDisk);
        $settings->forget();

        $paths = OpenGraphSetting::query()
            ->whereNotNull('image_path')
            ->pluck('image_path')
            ->filter()
            ->unique()
            ->values();

        if ($paths->isEmpty()) {
            $this->info('No Open Graph images are recorded in the database.');

            return self::SUCCESS;
        }

        $copied = 0;
        $skipped = 0;
        $failed = 0;

        foreach ($paths as $path) {
            try {
                if ($target->exists($path)) {
                    $skipped++;
                    $this->line("Already on {$targetDisk}: {$path}");

                    continue;
                }

                if (! $source->exists($path)) {
                    $failed++;
                    $this->warn("Missing on {$sourceDisk}: {$path}");

                    continue;
                }

                $content = $source->get($path);

                if (! is_string($content) || ! $target->put($path, $content) || ! $target->exists($path)) {
                    $failed++;
                    $this->warn("Could not copy: {$path}");

                    continue;
                }

                if ($this->option('delete-source')) {
                    $source->delete($path);
                }

                $copied++;
                $this->line("Copied to {$targetDisk}: {$path}");
            } catch (Throwable $exception) {
                $failed++;
                $this->warn("Failed {$path}: {$exception->getMessage()}");
            }
        }

        $this->newLine();
        $this->info("Copied {$copied}, already present {$skipped}, failed {$failed}.");

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }
}
