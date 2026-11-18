<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Contracts\PdfProcessor;
use App\Services\Pdf\Exceptions\InvalidPdfException;

final readonly class PdfInspector
{
    public function __construct(private PdfProcessor $processor) {}

    public function inspect(string $path): PdfInspection
    {
        if (! is_file($path) || filesize($path) === 0) {
            throw new InvalidPdfException;
        }

        $handle = fopen($path, 'rb');
        $signature = $handle === false ? false : fread($handle, 5);
        if (is_resource($handle)) {
            fclose($handle);
        }

        $mime = (new \finfo(FILEINFO_MIME_TYPE))->file($path);
        if ($signature !== '%PDF-' || $mime !== 'application/pdf') {
            throw new InvalidPdfException;
        }

        return $this->processor->inspect($path);
    }
}
