<?php

namespace App\Contracts\Documents;

use App\Services\Documents\DocumentRenderResult;
use App\Support\Documents\DocumentRenderModel;

interface DocumentRenderer
{
    /**
     * Render a resolved document model to a native PDF.
     *
     * The work directory is private, operation-scoped temporary storage. The
     * renderer may write intermediate files there and must not write anywhere
     * else.
     */
    public function render(
        DocumentRenderModel $model,
        ?string $logoPath,
        string $workDirectory,
        string $outputPath,
    ): DocumentRenderResult;

    public function version(): string;
}
