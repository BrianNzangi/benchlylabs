<?php

namespace App\Services\Documents;

use JsonSerializable;

final readonly class DocumentExportResult implements JsonSerializable
{
    /** @param array<string, mixed> $totals */
    public function __construct(
        public bool $success,
        public string $downloadUrl,
        public string $filename,
        public int $fileSize,
        public int $pageCount,
        public int $itemCount,
        public int $durationMilliseconds,
        public string $expiresAt,
        public array $totals,
    ) {}

    /** @return array<string, mixed> */
    public function jsonSerialize(): array
    {
        return [
            'success' => $this->success,
            'downloadUrl' => $this->downloadUrl,
            'filename' => $this->filename,
            'fileSize' => $this->fileSize,
            'pageCount' => $this->pageCount,
            'itemCount' => $this->itemCount,
            'durationMilliseconds' => $this->durationMilliseconds,
            'expiresAt' => $this->expiresAt,
            'totals' => $this->totals,
        ];
    }
}
