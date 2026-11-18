<?php

namespace App\Contracts\Pdf;

use App\Services\Pdf\PdfDocumentComposeResult;

interface PdfDocumentComposer
{
    /** @param list<string> $imagePaths */
    public function compose(string $documentPath, array $imagePaths, string $outputPath): PdfDocumentComposeResult;

    public function version(): string;
}
