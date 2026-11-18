<?php

namespace App\Services\Pdf;

final readonly class JpegInspection
{
    public function __construct(
        public int $width,
        public int $height,
        public int $orientation,
        public int $channels,
        public int $size,
    ) {}

    public function intendedWidth(): int
    {
        return $this->swapsDimensions() ? $this->height : $this->width;
    }

    public function intendedHeight(): int
    {
        return $this->swapsDimensions() ? $this->width : $this->height;
    }

    public function swapsDimensions(): bool
    {
        return in_array($this->orientation, [5, 6, 7, 8], true);
    }
}
