<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class ConvertPdfToJpgResult implements JsonSerializable
{
    public function __construct(
        public bool $success,
        public string $downloadUrl,
        public string $filename,
        public int $fileSize,
        public int $imageCount,
        public string $outputType,
        public string $expiresAt,
    ) {}

    public function jsonSerialize(): array
    {
        return [
            'success' => $this->success,
            'downloadUrl' => $this->downloadUrl,
            'filename' => $this->filename,
            'fileSize' => $this->fileSize,
            'imageCount' => $this->imageCount,
            'outputType' => $this->outputType,
            'expiresAt' => $this->expiresAt,
        ];
    }
}
