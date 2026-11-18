<?php

namespace App\Actions\Tools\Pdf;

use App\Services\Pdf\DocxInspection;
use App\Services\Tools\ToolOperationManager;
use Illuminate\Http\UploadedFile;
use Throwable;

final readonly class InspectWordForPdf
{
    public function __construct(private ToolOperationManager $operations) {}

    public function handle(UploadedFile $file, DocxInspection $inspection): array
    {
        $operation = $this->operations->create('word-to-pdf');
        try {
            $this->operations->storeDocumentInput($operation, $file, 1);
            $state = $this->operations->markWordToPdfInspected($operation, basename($file->getClientOriginalName()), (int) $file->getSize(), $inspection->toArray());

            return [
                'operation' => $operation->id,
                'capability' => $state['capability'],
                'filename' => basename($file->getClientOriginalName()),
                'fileSize' => (int) $file->getSize(),
                'characterCount' => $inspection->characterCount,
                'mediaCount' => $inspection->mediaCount,
                'hasTables' => $inspection->hasTables,
                'hasImages' => $inspection->hasImages,
                'hasHeadersOrFooters' => $inspection->hasHeadersOrFooters,
                'expiresAt' => $state['expires_at'],
            ];
        } catch (Throwable $exception) {
            $this->operations->fail($operation);
            throw $exception;
        }
    }
}
