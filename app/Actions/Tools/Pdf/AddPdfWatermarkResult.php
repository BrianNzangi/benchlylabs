<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class AddPdfWatermarkResult implements JsonSerializable
{
    public function __construct(
        public bool $success,
        public string $downloadUrl,
        public string $filename,
        public int $fileSize,
        public int $pageCount,
        public int $watermarkedPageCount,
        public string $position,
        public int $rotation,
        public int $fontSize,
        public float $opacity,
        public int $durationMilliseconds,
        public string $expiresAt,
    ) {}

    public function jsonSerialize(): array
    {
        return get_object_vars($this);
    }
}
