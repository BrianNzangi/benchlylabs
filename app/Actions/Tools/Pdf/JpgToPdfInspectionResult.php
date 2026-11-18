<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class JpgToPdfInspectionResult implements JsonSerializable
{
    /** @param list<array{id: string, name: string, fileSize: int, width: int, height: int, orientation: int}> $images */
    public function __construct(
        public string $operation,
        public string $capability,
        public array $images,
        public int $totalSize,
        public string $expiresAt,
    ) {}

    public function jsonSerialize(): array
    {
        return [
            'operation' => $this->operation,
            'capability' => $this->capability,
            'images' => $this->images,
            'totalSize' => $this->totalSize,
            'expiresAt' => $this->expiresAt,
        ];
    }
}
