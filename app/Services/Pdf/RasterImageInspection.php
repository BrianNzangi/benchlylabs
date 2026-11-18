<?php

namespace App\Services\Pdf;

final readonly class RasterImageInspection
{
    public function __construct(
        public string $extension,
        public string $mimeType,
        public int $width,
        public int $height,
        public int $size,
        public int $channels,
    ) {}

    public function pixels(): int
    {
        return $this->width * $this->height;
    }
}
