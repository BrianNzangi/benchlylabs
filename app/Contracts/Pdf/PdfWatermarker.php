<?php

namespace App\Contracts\Pdf;

use App\Services\Pdf\PdfWatermarkResult;

interface PdfWatermarker
{
    /** @param list<int> $pages */
    public function apply(string $input, string $output, array $pages, string $text, string $position, int $rotation, int $fontSize, float $opacity): PdfWatermarkResult;

    public function version(): string;
}
