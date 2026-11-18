<?php

namespace App\Contracts\Pdf;

use App\Services\Pdf\PdfPageNumberResult;

interface PdfPageNumberer
{
    /** @param list<int> $pages */
    public function apply(string $input, string $output, array $pages, int $startingNumber, string $format, string $position, int $fontSize): PdfPageNumberResult;

    public function version(): string;
}
