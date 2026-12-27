<?php

namespace App\Contracts\Pdf;

interface DocxToDocConverter
{
    public function convert(string $input, string $output, string $profileDirectory): void;

    public function version(): string;
}
