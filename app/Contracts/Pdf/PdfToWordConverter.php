<?php

namespace App\Contracts\Pdf;

use App\Services\Pdf\PdfToWordResult;

interface PdfToWordConverter
{
    public function convert(string $input, string $output, string $documentType): PdfToWordResult;

    public function version(): string;
}
