<?php

namespace App\Contracts\Pdf;

interface PdfOcrProcessor
{
    public function process(string $input, string $output, string $language, ?string $pages = null, bool $deskew = false, bool $rotatePages = false): int;

    public function version(): string;
}
