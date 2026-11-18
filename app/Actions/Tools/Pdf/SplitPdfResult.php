<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class SplitPdfResult implements JsonSerializable
{
    /** @param list<array{id: string, filename: string, fileSize: int, pageCount: int, downloadUrl: string}> $files */
    public function __construct(public bool $success, public array $files, public ?string $downloadAllUrl, public int $totalSize, public string $expiresAt) {}

    public function jsonSerialize(): array
    {
        return ['success' => $this->success, 'files' => $this->files, 'downloadAllUrl' => $this->downloadAllUrl, 'totalSize' => $this->totalSize, 'expiresAt' => $this->expiresAt];
    }
}
