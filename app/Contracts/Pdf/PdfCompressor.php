<?php

namespace App\Contracts\Pdf;

use App\Services\Pdf\PdfCompressionOptions;
use App\Services\Pdf\PdfCompressionResult;

interface PdfCompressor
{
    public function compress(string $input, string $output, PdfCompressionOptions $options): PdfCompressionResult;

    public function version(): string;
}
