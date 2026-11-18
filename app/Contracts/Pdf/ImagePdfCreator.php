<?php

namespace App\Contracts\Pdf;

use App\Services\Pdf\JpegInspection;

interface ImagePdfCreator
{
    /**
     * @param  list<array{path: string, inspection: JpegInspection}>  $images
     */
    public function create(array $images, string $outputPath, string $pageSize, string $orientation): void;
}
