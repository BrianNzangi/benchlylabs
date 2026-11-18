<?php

namespace App\Services\Pdf;

final readonly class PdfCompressionResult
{
    public function __construct(
        public int $durationMilliseconds,
        public string $compressor,
    ) {}
}
