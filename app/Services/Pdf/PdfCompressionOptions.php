<?php

namespace App\Services\Pdf;

final readonly class PdfCompressionOptions
{
    public function __construct(
        public string $level,
        public int $dpi,
        public int $jpegQuality,
    ) {}
}
