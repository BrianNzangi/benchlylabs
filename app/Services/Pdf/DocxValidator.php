<?php

namespace App\Services\Pdf;

use App\Services\Pdf\Exceptions\PdfProcessingException;

final class DocxValidator
{
    public function __construct(private readonly DocxInspector $inspector = new DocxInspector) {}

    /** @return array{characters:int,entries:int,uncompressed_bytes:int} */
    public function validate(string $path): array
    {
        try {
            $inspection = $this->inspector->inspect($path);
        } catch (PdfProcessingException $exception) {
            throw new PdfProcessingException('The Word conversion result is not a safe, valid DOCX package.', previous: $exception);
        }

        return ['characters' => $inspection->characterCount, 'entries' => $inspection->entryCount, 'uncompressed_bytes' => $inspection->expandedBytes];
    }
}
