<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class SplitInspectionResult implements JsonSerializable
{
    public function __construct(public string $operation, public string $capability, public string $filename, public int $fileSize, public int $pageCount, public string $expiresAt) {}

    public function jsonSerialize(): array
    {
        return ['operation' => $this->operation, 'capability' => $this->capability, 'filename' => $this->filename, 'fileSize' => $this->fileSize, 'pageCount' => $this->pageCount, 'expiresAt' => $this->expiresAt];
    }
}
