<?php

namespace App\Services\Pdf;

use JsonSerializable;

final readonly class CreatePdfResult implements JsonSerializable
{
    public function __construct(
        public bool $success,
        public string $downloadUrl,
        public string $filename,
        public int $fileSize,
        public int $pageCount,
        public int $elementCount,
        public int $imageCount,
        public int $durationMilliseconds,
        public string $expiresAt,
    ) {}

    /** @return array{success: bool, downloadUrl: string, filename: string, fileSize: int, pageCount: int, elementCount: int, imageCount: int, durationMilliseconds: int, expiresAt: string} */
    public function jsonSerialize(): array
    {
        return [
            'success' => $this->success,
            'downloadUrl' => $this->downloadUrl,
            'filename' => $this->filename,
            'fileSize' => $this->fileSize,
            'pageCount' => $this->pageCount,
            'elementCount' => $this->elementCount,
            'imageCount' => $this->imageCount,
            'durationMilliseconds' => $this->durationMilliseconds,
            'expiresAt' => $this->expiresAt,
        ];
    }
}
