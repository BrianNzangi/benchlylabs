<?php

namespace App\Services\Pdf;

final readonly class PdfWatermarkResult
{
    /** @param list<array<string, int|float|string>> $placements */
    public function __construct(
        public int $durationMilliseconds,
        public int $pageCount,
        public int $watermarkedPageCount,
        public array $placements,
    ) {}
}
