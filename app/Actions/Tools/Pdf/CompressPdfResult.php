<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class CompressPdfResult implements JsonSerializable
{
    public function __construct(
        public bool $success,
        public bool $noReduction,
        public ?string $downloadUrl,
        public ?string $capability,
        public ?string $retryLevel,
        public int $originalSize,
        public ?int $compressedSize,
        public int $bytesSaved,
        public float $percentSaved,
        public int $pageCount,
        public string $compressionLevel,
        public int $durationMilliseconds,
        public string $expiresAt,
        public ?string $filename = null,
    ) {}

    public function jsonSerialize(): array
    {
        return get_object_vars($this);
    }
}
