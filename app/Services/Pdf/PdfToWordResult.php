<?php

namespace App\Services\Pdf;

final readonly class PdfToWordResult
{
    public function __construct(
        public int $durationMilliseconds,
        public int $paragraphCount,
        public int $tableCount,
        public int $imageCount,
        public int $characterCount,
    ) {}
}
