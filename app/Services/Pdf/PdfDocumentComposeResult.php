<?php

namespace App\Services\Pdf;

final readonly class PdfDocumentComposeResult
{
    public function __construct(
        public int $durationMilliseconds,
        public int $pageCount,
        public int $elementCount,
        public int $imageCount,
    ) {}
}
