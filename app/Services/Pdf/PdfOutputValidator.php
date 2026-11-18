<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Exceptions\InvalidPdfException;
use App\Services\Tools\ToolOperation;
use Illuminate\Support\Facades\Storage;

final readonly class PdfOutputValidator
{
    public function __construct(private PdfInspector $inspector) {}

    public function validate(ToolOperation $operation, string $outputName = 'result.pdf'): PdfInspection
    {
        if (! preg_match('/\A[a-zA-Z0-9][a-zA-Z0-9._-]*\.pdf\z/', $outputName)) {
            throw new InvalidPdfException;
        }

        $relativePath = $operation->outputPath($outputName);
        $disk = Storage::disk('tools');

        if (! $disk->exists($relativePath) || $disk->size($relativePath) < 1) {
            throw new InvalidPdfException;
        }

        return $this->inspector->inspect($disk->path($relativePath));
    }
}
