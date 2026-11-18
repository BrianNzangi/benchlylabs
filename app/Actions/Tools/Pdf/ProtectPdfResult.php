<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class ProtectPdfResult implements JsonSerializable
{
    public function __construct(public bool $success, public string $downloadUrl, public string $filename, public int $fileSize, public int $pageCount, public string $expiresAt) {}

    public function jsonSerialize(): array
    {
        return get_object_vars($this);
    }
}
