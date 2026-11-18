<?php

namespace App\Actions\Tools\Pdf;

use JsonSerializable;

final readonly class RotatePdfResult implements JsonSerializable
{
    public function __construct(public bool $success, public string $downloadUrl, public string $filename, public int $fileSize, public int $pageCount, public string $rotation, public string $scope, public int $rotatedPageCount, public string $expiresAt) {}

    public function jsonSerialize(): array
    {
        return ['success' => $this->success, 'downloadUrl' => $this->downloadUrl, 'filename' => $this->filename, 'fileSize' => $this->fileSize, 'pageCount' => $this->pageCount, 'rotation' => $this->rotation, 'scope' => $this->scope, 'rotatedPageCount' => $this->rotatedPageCount, 'expiresAt' => $this->expiresAt];
    }
}
