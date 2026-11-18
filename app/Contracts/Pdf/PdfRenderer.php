<?php

namespace App\Contracts\Pdf;

interface PdfRenderer
{
    /**
     * @param  list<int>  $pages
     * @return array<int, string> Map of source page number to rendered JPEG path.
     */
    public function render(string $input, string $outputDirectory, array $pages, int $dpi, int $quality): array;
}
