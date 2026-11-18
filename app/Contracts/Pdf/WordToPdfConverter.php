<?php

namespace App\Contracts\Pdf;

interface WordToPdfConverter
{
    public function convert(string $input, string $output, string $profileDirectory): int;

    public function version(): string;
}
