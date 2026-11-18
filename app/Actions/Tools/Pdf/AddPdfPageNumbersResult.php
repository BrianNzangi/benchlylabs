<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class AddPdfPageNumbersResult implements JsonSerializable
{
    public function __construct(
        public bool $success,
        public string $downloadUrl,
        public string $filename,
        public int $fileSize,
        public int $pageCount,
        public int $numberedPageCount,
        public string $position,
        public string $format,
        public int $startingNumber,
        public int $fontSize,
        public int $durationMilliseconds,
        public string $expiresAt,
    ) {}

    public function jsonSerialize(): array
    {
        return get_object_vars($this);
    }
}
