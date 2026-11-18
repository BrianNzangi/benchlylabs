<?php

namespace App\Services\Tools;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

final class ToolOperationCleanup
{
    public function handle(): int
    {
        $disk = Storage::disk('tools');
        $deleted = 0;

        foreach ($disk->directories() as $directory) {
            $id = basename(str_replace('\\', '/', $directory));
            if (! Str::isUuid($id)) {
                continue;
            }

            $operation = new ToolOperation($id);
            if ($disk->exists($operation->processingMarkerPath())) {
                continue;
            }

            $metadata = $disk->json($operation->metadataPath());
            if (! is_array($metadata) || ! isset($metadata['expires_at'])) {
                continue;
            }

            try {
                $expired = Carbon::parse($metadata['expires_at'])->isPast();
            } catch (Throwable) {
                continue;
            }

            if ($expired && $disk->deleteDirectory($operation->rootPath())) {
                $deleted++;
            }
        }

        return $deleted;
    }
}
