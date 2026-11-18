<?php

namespace App\Contracts\Pdf;

interface PdfOcrProcessor
{
    public function process(string $input, string $output, string $language): int;

    public function version(): string;
}
