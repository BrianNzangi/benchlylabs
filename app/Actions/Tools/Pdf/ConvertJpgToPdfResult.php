<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class ConvertJpgToPdfResult implements JsonSerializable
{
    public function __construct(
        public bool $success,
        public string $downloadUrl,
        public string $filename,
        public int $fileSize,
        public int $pageCount,
        public string $expiresAt,
    ) {}

    public function jsonSerialize(): array
    {
        return [
            'success' => $this->success,
            'downloadUrl' => $this->downloadUrl,
            'filename' => $this->filename,
            'fileSize' => $this->fileSize,
            'pageCount' => $this->pageCount,
            'expiresAt' => $this->expiresAt,
        ];
    }
}
